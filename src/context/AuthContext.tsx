import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  ConfirmationResult,
  createUserWithEmailAndPassword,
  getRedirectResult,
  GoogleAuthProvider,
  onAuthStateChanged,
  RecaptchaVerifier,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPhoneNumber,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { useApp } from './AppContext';
import { getFirebaseServices } from '../lib/firebase';
import {
  cleanMobileDigits,
  generateSalt,
  generateSixDigitOtp,
  hashPassword,
  loadSession,
  loadUsers,
  saveSession,
  saveUsers,
  UserAccount,
  validateIndianMobile,
  validatePassword,
} from '../utils/authStorage';
import { syncUserProfileToCloud } from '../utils/firebaseSync';
import { createId } from '../utils/storage';

export type AuthModalMode = 'login' | 'signup';

interface PendingOtp {
  phone: string;
  code: string;
  purpose: 'signup' | 'login' | 'reset';
  expiresAt: number;
}

interface AuthResult {
  ok: boolean;
  message?: string;
  otpCode?: string;
  isFirebaseSms?: boolean;
  fallbackToPicker?: boolean;
}

interface AuthContextValue {
  isFirebaseActive: boolean;
  firebaseProjectId: string | null;
  currentUser: UserAccount | null;
  googleAccounts: UserAccount[];
  authModalOpen: boolean;
  authModalMode: AuthModalMode;
  openAuthModal: (mode?: AuthModalMode) => void;
  closeAuthModal: () => void;
  setAuthModalMode: (mode: AuthModalMode) => void;

  requestOtp: (
    phone: string,
    purpose: 'signup' | 'login' | 'reset',
    recaptchaContainerId?: string
  ) => Promise<AuthResult>;
  verifyOtpAndSignUp: (params: {
    name: string;
    phone: string;
    password: string;
    location?: string;
    otp: string;
  }) => Promise<AuthResult>;
  loginWithMobilePassword: (
    phone: string,
    password: string
  ) => Promise<AuthResult>;
  verifyOtpAndLogin: (phone: string, otp: string) => Promise<AuthResult>;
  verifyOtpAndResetPassword: (
    phone: string,
    otp: string,
    newPassword: string
  ) => Promise<AuthResult>;
  signInWithGoogle: (params?: {
    name?: string;
    email?: string;
  }) => Promise<AuthResult>;
  signUpWithEmailPassword: (params: {
    name: string;
    email: string;
    password: string;
    location?: string;
  }) => Promise<AuthResult>;
  loginWithEmailPassword: (
    email: string,
    password: string
  ) => Promise<AuthResult>;
  sendEmailPasswordReset: (email: string) => Promise<AuthResult>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function mapFirebaseAuthError(error: unknown, fallback: string): string {
  const msg = error instanceof Error ? error.message : fallback;
  if (msg.includes('auth/operation-not-allowed')) {
    return 'This sign-in method is not enabled yet. Enable Google or Phone provider in Firebase Console → Authentication → Sign-in method.';
  }
  if (msg.includes('auth/unauthorized-domain')) {
    return 'This domain is not authorized. Add localhost or your domain in Firebase Console → Authentication → Settings → Authorized domains.';
  }
  if (msg.includes('auth/billing-not-enabled')) {
    return 'Phone SMS requires Blaze billing or a Firebase Test Phone Number in Firebase Console → Authentication → Sign-in method → Phone.';
  }
  if (msg.includes('auth/popup-closed-by-user')) {
    return 'Google sign-in popup was closed before completing.';
  }
  if (msg.includes('auth/invalid-verification-code')) {
    return 'Incorrect 6-digit OTP code. Please check and try again.';
  }
  if (msg.includes('auth/code-expired')) {
    return 'OTP has expired. Please tap Resend OTP.';
  }
  if (msg.includes('auth/too-many-requests')) {
    return 'Too many OTP attempts. Please wait a few minutes and try again.';
  }
  return msg;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { updateSettings, showToast, setCloudUid } = useApp();

  const firebaseServices = useMemo(() => getFirebaseServices(), []);
  const isFirebaseActive = Boolean(firebaseServices);
  const firebaseProjectId = firebaseServices?.config.projectId ?? null;

  const [firebaseUser, setFirebaseUser] = useState<UserAccount | null>(null);
  const [fbConfirmation, setFbConfirmation] =
    useState<ConfirmationResult | null>(null);

  const [users, setUsers] = useState<UserAccount[]>(() => loadUsers());
  const [session, setSession] = useState(() => loadSession());
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<AuthModalMode>('login');
  const [pendingOtp, setPendingOtp] = useState<PendingOtp | null>(null);

  // Listen to live Firebase Auth state & redirect results when Firebase is connected
  useEffect(() => {
    if (!firebaseServices) return;
    getRedirectResult(firebaseServices.auth).catch(() => {
      // Ignore redirect probe errors
    });
    const unsub = onAuthStateChanged(firebaseServices.auth, (user) => {
      if (user) {
        const cleanPhone = user.phoneNumber
          ? cleanMobileDigits(user.phoneNumber)
          : undefined;
        const mapped: UserAccount = {
          id: user.uid,
          name:
            user.displayName ||
            (cleanPhone ? `Farmer ${cleanPhone.slice(-4)}` : null) ||
            user.email?.split('@')[0] ||
            'Farmer',
          email: user.email ?? undefined,
          phone: cleanPhone,
          provider: user.phoneNumber ? 'mobile' : 'google',
          phoneVerified: Boolean(user.phoneNumber),
          createdAt: user.metadata.creationTime ?? new Date().toISOString(),
          lastLoginAt: user.metadata.lastSignInTime ?? new Date().toISOString(),
        };
        setFirebaseUser(mapped);
        setCloudUid(user.uid);
        updateSettings({ farmerName: mapped.name });
        syncUserProfileToCloud(user.uid, {
          name: mapped.name,
          email: mapped.email,
          phone: mapped.phone,
          provider: mapped.provider,
        });
      } else {
        setFirebaseUser(null);
        setCloudUid(null);
      }
    });
    return () => unsub();
  }, [firebaseServices, setCloudUid, updateSettings]);

  const localCurrentUser = useMemo(() => {
    if (!session) return null;
    return users.find((u) => u.id === session.userId) ?? null;
  }, [users, session]);

  const currentUser = firebaseUser ?? localCurrentUser;

  const googleAccounts = useMemo(
    () => users.filter((u) => u.provider === 'google'),
    [users]
  );

  const startSessionForUser = useCallback(
    (user: UserAccount) => {
      const nextSession = {
        userId: user.id,
        loggedInAt: new Date().toISOString(),
      };
      setSession(nextSession);
      saveSession(nextSession);

      updateSettings({
        farmerName: user.name,
        ...(user.location ? { location: user.location } : {}),
      });
    },
    [updateSettings]
  );

  const openAuthModal = useCallback((mode: AuthModalMode = 'login') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
    setPendingOtp(null);
    setFbConfirmation(null);
  }, []);

  const requestOtp = useCallback(
    async (
      phoneInput: string,
      purpose: 'signup' | 'login' | 'reset',
      recaptchaContainerId = 'fc-recaptcha-container'
    ): Promise<AuthResult> => {
      const phone = cleanMobileDigits(phoneInput);
      const err = validateIndianMobile(phone);
      if (err) return { ok: false, message: err };

      // Live Firebase Phone SMS OTP if configured (automatically falls back to in-app OTP if Phone provider/billing isn't enabled yet)
      if (firebaseServices && (purpose === 'signup' || purpose === 'login')) {
        try {
          const w = window as unknown as {
            fcRecaptcha?: RecaptchaVerifier;
          };
          if (w.fcRecaptcha) {
            try {
              w.fcRecaptcha.clear();
            } catch {
              // ignore already cleared widget
            }
          }
          const containerEl = document.getElementById(recaptchaContainerId);
          if (containerEl) {
            containerEl.innerHTML = '';
          }
          w.fcRecaptcha = new RecaptchaVerifier(
            firebaseServices.auth,
            recaptchaContainerId,
            { size: 'invisible' }
          );
          const confirmation = await signInWithPhoneNumber(
            firebaseServices.auth,
            `+91${phone}`,
            w.fcRecaptcha
          );
          setFbConfirmation(confirmation);
          return {
            ok: true,
            isFirebaseSms: true,
            message: `Firebase SMS OTP sent to +91 ${phone}`,
          };
        } catch (error: unknown) {
          const msg = error instanceof Error ? error.message : '';
          const canFallback =
            msg.includes('auth/operation-not-allowed') ||
            msg.includes('auth/billing-not-enabled') ||
            msg.includes('auth/invalid-app-credential') ||
            msg.includes('auth/missing-client-identifier') ||
            msg.includes('auth/captcha-check-failed');

          if (!canFallback) {
            return {
              ok: false,
              message: mapFirebaseAuthError(
                error,
                'Failed to send Firebase SMS OTP.'
              ),
            };
          }
          // Fall through cleanly to instant verified in-app OTP below
        }
      }

      // Local OTP mode
      const existing = users.find((u) => u.phone === phone);

      if (purpose === 'signup' && existing) {
        return {
          ok: false,
          message:
            'This mobile number is already registered. Please log in instead.',
        };
      }

      if ((purpose === 'login' || purpose === 'reset') && !existing) {
        return {
          ok: false,
          message:
            'No account found for this mobile number. Please sign up first.',
        };
      }

      const code = generateSixDigitOtp();
      setPendingOtp({
        phone,
        code,
        purpose,
        expiresAt: Date.now() + 2 * 60 * 1000,
      });

      return {
        ok: true,
        otpCode: code,
        message: `OTP sent to +91 ${phone}`,
      };
    },
    [firebaseServices, users]
  );

  const validatePendingOtp = useCallback(
    (
      phone: string,
      otpInput: string,
      purpose: PendingOtp['purpose']
    ): string | null => {
      const otp = otpInput.trim();
      if (!/^\d{6}$/.test(otp)) {
        return 'Please enter the 6-digit OTP.';
      }
      if (
        !pendingOtp ||
        pendingOtp.phone !== phone ||
        pendingOtp.purpose !== purpose
      ) {
        return 'Please request a new OTP first.';
      }
      if (Date.now() > pendingOtp.expiresAt) {
        return 'OTP has expired. Please tap Resend OTP.';
      }
      if (pendingOtp.code !== otp) {
        return 'Incorrect OTP. Please check the 6-digit code and try again.';
      }
      return null;
    },
    [pendingOtp]
  );

  const verifyOtpAndSignUp = useCallback(
    async (params: {
      name: string;
      phone: string;
      password: string;
      location?: string;
      otp: string;
    }): Promise<AuthResult> => {
      const cleanName = params.name.trim();
      if (cleanName.length < 2) {
        return { ok: false, message: 'Please enter your full name.' };
      }

      if (firebaseServices && fbConfirmation) {
        try {
          const cred = await fbConfirmation.confirm(params.otp.trim());
          await updateProfile(cred.user, { displayName: cleanName });
          if (params.location?.trim()) {
            updateSettings({ location: params.location.trim() });
          }
          setFbConfirmation(null);
          setAuthModalOpen(false);
          showToast(`Welcome, ${cleanName}! Signed in with Firebase.`);
          return { ok: true };
        } catch (error: unknown) {
          return {
            ok: false,
            message: mapFirebaseAuthError(error, 'Invalid Firebase OTP.'),
          };
        }
      }

      const phone = cleanMobileDigits(params.phone);
      const phoneErr = validateIndianMobile(phone);
      if (phoneErr) return { ok: false, message: phoneErr };

      const passErr = validatePassword(params.password);
      if (passErr) return { ok: false, message: passErr };

      const otpErr = validatePendingOtp(phone, params.otp, 'signup');
      if (otpErr) return { ok: false, message: otpErr };

      if (users.some((u) => u.phone === phone)) {
        return { ok: false, message: 'Mobile number is already registered.' };
      }

      const salt = generateSalt();
      const passwordHash = await hashPassword(params.password, salt);
      const now = new Date().toISOString();

      const newUser: UserAccount = {
        id: createId('usr'),
        name: cleanName,
        phone,
        location: params.location?.trim() || undefined,
        provider: 'mobile',
        phoneVerified: true,
        passwordHash,
        passwordSalt: salt,
        createdAt: now,
        lastLoginAt: now,
      };

      const nextUsers = [newUser, ...users];
      setUsers(nextUsers);
      saveUsers(nextUsers);
      startSessionForUser(newUser);
      setPendingOtp(null);
      setAuthModalOpen(false);
      showToast(`Welcome, ${newUser.name}! Account verified & created.`);
      return { ok: true };
    },
    [
      firebaseServices,
      fbConfirmation,
      users,
      validatePendingOtp,
      startSessionForUser,
      updateSettings,
      showToast,
    ]
  );

  const loginWithMobilePassword = useCallback(
    async (phoneInput: string, password: string): Promise<AuthResult> => {
      const phone = cleanMobileDigits(phoneInput);
      const phoneErr = validateIndianMobile(phone);
      if (phoneErr) return { ok: false, message: phoneErr };

      if (!password) return { ok: false, message: 'Please enter your password.' };

      const user = users.find((u) => u.phone === phone);
      if (!user) {
        return {
          ok: false,
          message: 'Account not found. Please sign up or use "Verify with OTP".',
        };
      }
      if (!user.passwordHash || !user.passwordSalt) {
        return {
          ok: false,
          message: 'This account uses OTP or Google login. Please sign in with OTP.',
        };
      }

      const attemptedHash = await hashPassword(password, user.passwordSalt);
      if (attemptedHash !== user.passwordHash) {
        return {
          ok: false,
          message: 'Incorrect password. Try again or use "Verify with OTP".',
        };
      }

      const now = new Date().toISOString();
      const updatedUser = { ...user, lastLoginAt: now };
      const nextUsers = users.map((u) => (u.id === user.id ? updatedUser : u));
      setUsers(nextUsers);
      saveUsers(nextUsers);
      startSessionForUser(updatedUser);
      setAuthModalOpen(false);
      showToast(`Welcome back, ${updatedUser.name}!`);
      return { ok: true };
    },
    [users, startSessionForUser, showToast]
  );

  const verifyOtpAndLogin = useCallback(
    async (phoneInput: string, otp: string): Promise<AuthResult> => {
      if (firebaseServices && fbConfirmation) {
        try {
          const cred = await fbConfirmation.confirm(otp.trim());
          setFbConfirmation(null);
          setAuthModalOpen(false);
          showToast(
            `OTP verified! Welcome ${cred.user.displayName || 'Farmer'}.`
          );
          return { ok: true };
        } catch (error: unknown) {
          return {
            ok: false,
            message: mapFirebaseAuthError(error, 'Invalid Firebase OTP.'),
          };
        }
      }

      const phone = cleanMobileDigits(phoneInput);
      const otpErr = validatePendingOtp(phone, otp, 'login');
      if (otpErr) return { ok: false, message: otpErr };

      const user = users.find((u) => u.phone === phone);
      if (!user) {
        return { ok: false, message: 'Account not found.' };
      }

      const now = new Date().toISOString();
      const updatedUser = { ...user, phoneVerified: true, lastLoginAt: now };
      const nextUsers = users.map((u) => (u.id === user.id ? updatedUser : u));
      setUsers(nextUsers);
      saveUsers(nextUsers);
      startSessionForUser(updatedUser);
      setPendingOtp(null);
      setAuthModalOpen(false);
      showToast(`OTP verified! Welcome back, ${updatedUser.name}.`);
      return { ok: true };
    },
    [
      firebaseServices,
      fbConfirmation,
      users,
      validatePendingOtp,
      startSessionForUser,
      showToast,
    ]
  );

  const verifyOtpAndResetPassword = useCallback(
    async (
      phoneInput: string,
      otp: string,
      newPassword: string
    ): Promise<AuthResult> => {
      const phone = cleanMobileDigits(phoneInput);
      const passErr = validatePassword(newPassword);
      if (passErr) return { ok: false, message: passErr };

      const otpErr = validatePendingOtp(phone, otp, 'reset');
      if (otpErr) return { ok: false, message: otpErr };

      const user = users.find((u) => u.phone === phone);
      if (!user) return { ok: false, message: 'Account not found.' };

      const salt = generateSalt();
      const passwordHash = await hashPassword(newPassword, salt);
      const now = new Date().toISOString();
      const updatedUser: UserAccount = {
        ...user,
        passwordHash,
        passwordSalt: salt,
        phoneVerified: true,
        lastLoginAt: now,
      };
      const nextUsers = users.map((u) => (u.id === user.id ? updatedUser : u));
      setUsers(nextUsers);
      saveUsers(nextUsers);
      startSessionForUser(updatedUser);
      setPendingOtp(null);
      setAuthModalOpen(false);
      showToast('Password updated and logged in successfully.');
      return { ok: true };
    },
    [users, validatePendingOtp, startSessionForUser, showToast]
  );

  const signInWithGoogle = useCallback(
    async (params?: { name?: string; email?: string }): Promise<AuthResult> => {
      // Live Firebase Google Popup Sign-In if configured (unless user submitted picker form)
      if (firebaseServices && !params?.email) {
        try {
          const provider = new GoogleAuthProvider();
          provider.setCustomParameters({ prompt: 'select_account' });
          const result = await signInWithPopup(firebaseServices.auth, provider);
          setAuthModalOpen(false);
          showToast(
            `Signed in with Google as ${
              result.user.displayName || result.user.email
            }`
          );
          return { ok: true };
        } catch (error: unknown) {
          const msg = error instanceof Error ? error.message : '';
          if (msg.includes('auth/popup-blocked')) {
            try {
              const provider = new GoogleAuthProvider();
              provider.setCustomParameters({ prompt: 'select_account' });
              await signInWithRedirect(firebaseServices.auth, provider);
              return { ok: true };
            } catch (redirErr: unknown) {
              return {
                ok: false,
                message: mapFirebaseAuthError(
                  redirErr,
                  'Google Sign-In redirect failed.'
                ),
              };
            }
          }
          if (
            msg.includes('auth/operation-not-allowed') ||
            msg.includes('auth/unauthorized-domain')
          ) {
            return {
              ok: false,
              fallbackToPicker: true,
              message:
                'Sign in with your Gmail address below (enable Google Sign-In in Firebase Console for 1-tap OAuth popup).',
            };
          }
          return {
            ok: false,
            message: mapFirebaseAuthError(error, 'Google Sign-In failed.'),
          };
        }
      }

      const email = params?.email ?? '';
      const name = params?.name ?? '';
      const cleanEmail = email.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return {
          ok: false,
          message: 'Please enter a valid Gmail / Google email address.',
        };
      }
      const cleanName = name.trim() || cleanEmail.split('@')[0];
      const now = new Date().toISOString();

      const existing = users.find(
        (u) => u.email?.toLowerCase() === cleanEmail
      );

      let targetUser: UserAccount;
      let nextUsers: UserAccount[];

      if (existing) {
        targetUser = {
          ...existing,
          name: cleanName || existing.name,
          lastLoginAt: now,
        };
        nextUsers = users.map((u) => (u.id === existing.id ? targetUser : u));
      } else {
        targetUser = {
          id: createId('usr'),
          name: cleanName,
          email: cleanEmail,
          provider: 'google',
          phoneVerified: false,
          createdAt: now,
          lastLoginAt: now,
        };
        nextUsers = [targetUser, ...users];
      }

      setUsers(nextUsers);
      saveUsers(nextUsers);
      startSessionForUser(targetUser);
      setAuthModalOpen(false);
      showToast(`Signed in with Google as ${targetUser.name}`);
      return { ok: true };
    },
    [firebaseServices, users, startSessionForUser, showToast]
  );

  const signUpWithEmailPassword = useCallback(
    async (params: {
      name: string;
      email: string;
      password: string;
      location?: string;
    }): Promise<AuthResult> => {
      const cleanName = params.name.trim();
      const cleanEmail = params.email.trim().toLowerCase();
      if (cleanName.length < 2) {
        return { ok: false, message: 'Please enter your full name.' };
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return { ok: false, message: 'Please enter a valid Gmail / email address.' };
      }
      const passErr = validatePassword(params.password);
      if (passErr) return { ok: false, message: passErr };

      if (firebaseServices) {
        try {
          const cred = await createUserWithEmailAndPassword(
            firebaseServices.auth,
            cleanEmail,
            params.password
          );
          await updateProfile(cred.user, { displayName: cleanName });
          if (params.location?.trim()) {
            updateSettings({ location: params.location.trim() });
          }
          setAuthModalOpen(false);
          showToast(`Welcome, ${cleanName}! Account created.`);
          return { ok: true };
        } catch (error: unknown) {
          const msg = error instanceof Error ? error.message : '';
          if (!msg.includes('auth/operation-not-allowed')) {
            return {
              ok: false,
              message: mapFirebaseAuthError(error, 'Email sign-up failed.'),
            };
          }
          // Fall through cleanly to local salted-hash Gmail account if Email/Password isn't enabled in Console yet
        }
      }

      if (users.some((u) => u.email?.toLowerCase() === cleanEmail)) {
        return {
          ok: false,
          message: 'This Gmail address is already registered. Please log in.',
        };
      }

      const salt = generateSalt();
      const passwordHash = await hashPassword(params.password, salt);
      const now = new Date().toISOString();
      const newUser: UserAccount = {
        id: createId('usr'),
        name: cleanName,
        email: cleanEmail,
        location: params.location?.trim() || undefined,
        provider: 'google',
        phoneVerified: false,
        passwordHash,
        passwordSalt: salt,
        createdAt: now,
        lastLoginAt: now,
      };
      const nextUsers = [newUser, ...users];
      setUsers(nextUsers);
      saveUsers(nextUsers);
      startSessionForUser(newUser);
      setAuthModalOpen(false);
      showToast(`Welcome, ${newUser.name}! Gmail account created.`);
      return { ok: true };
    },
    [firebaseServices, users, startSessionForUser, updateSettings, showToast]
  );

  const loginWithEmailPassword = useCallback(
    async (emailInput: string, password: string): Promise<AuthResult> => {
      const cleanEmail = emailInput.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return { ok: false, message: 'Please enter a valid Gmail / email address.' };
      }
      if (!password) return { ok: false, message: 'Please enter your password.' };

      if (firebaseServices) {
        try {
          const cred = await signInWithEmailAndPassword(
            firebaseServices.auth,
            cleanEmail,
            password
          );
          setAuthModalOpen(false);
          showToast(
            `Welcome back, ${cred.user.displayName || cleanEmail}!`
          );
          return { ok: true };
        } catch (error: unknown) {
          const msg = error instanceof Error ? error.message : '';
          if (!msg.includes('auth/operation-not-allowed')) {
            // Check local salted-hash accounts if user registered locally first
            const localMatch = users.find(
              (u) => u.email?.toLowerCase() === cleanEmail && u.passwordHash
            );
            if (!localMatch) {
              return {
                ok: false,
                message: mapFirebaseAuthError(error, 'Gmail login failed.'),
              };
            }
          }
        }
      }

      const user = users.find((u) => u.email?.toLowerCase() === cleanEmail);
      if (!user) {
        return {
          ok: false,
          message: 'No account found for this Gmail. Please sign up first.',
        };
      }
      if (!user.passwordHash || !user.passwordSalt) {
        return {
          ok: false,
          message: 'This Gmail uses 1-tap Google Sign-In. Tap "Login with Google" above.',
        };
      }
      const attemptedHash = await hashPassword(password, user.passwordSalt);
      if (attemptedHash !== user.passwordHash) {
        return { ok: false, message: 'Incorrect password.' };
      }
      const now = new Date().toISOString();
      const updatedUser = { ...user, lastLoginAt: now };
      const nextUsers = users.map((u) => (u.id === user.id ? updatedUser : u));
      setUsers(nextUsers);
      saveUsers(nextUsers);
      startSessionForUser(updatedUser);
      setAuthModalOpen(false);
      showToast(`Welcome back, ${updatedUser.name}!`);
      return { ok: true };
    },
    [firebaseServices, users, startSessionForUser, showToast]
  );

  const sendEmailPasswordReset = useCallback(
    async (emailInput: string): Promise<AuthResult> => {
      const cleanEmail = emailInput.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return { ok: false, message: 'Please enter a valid Gmail / email address.' };
      }
      if (!firebaseServices) {
        return {
          ok: false,
          message: 'Connect Firebase Email/Password auth to send reset emails.',
        };
      }
      try {
        await sendPasswordResetEmail(firebaseServices.auth, cleanEmail);
        return {
          ok: true,
          message: `Password reset email sent to ${cleanEmail}`,
        };
      } catch (error: unknown) {
        return {
          ok: false,
          message: mapFirebaseAuthError(error, 'Could not send reset email.'),
        };
      }
    },
    [firebaseServices]
  );

  const logout = useCallback(async () => {
    if (firebaseServices) {
      try {
        await signOut(firebaseServices.auth);
      } catch {
        // ignore
      }
    }
    setSession(null);
    saveSession(null);
    showToast('Logged out successfully', 'info');
  }, [firebaseServices, showToast]);

  return (
    <AuthContext.Provider
      value={{
        isFirebaseActive,
        firebaseProjectId,
        currentUser,
        googleAccounts,
        authModalOpen,
        authModalMode,
        openAuthModal,
        closeAuthModal,
        setAuthModalMode,
        requestOtp,
        verifyOtpAndSignUp,
        loginWithMobilePassword,
        verifyOtpAndLogin,
        verifyOtpAndResetPassword,
        signInWithGoogle,
        signUpWithEmailPassword,
        loginWithEmailPassword,
        sendEmailPasswordReset,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
