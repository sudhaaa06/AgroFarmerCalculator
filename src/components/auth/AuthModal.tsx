import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  MessageSquareCode,
  Phone,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { cleanMobileDigits } from '../../utils/authStorage';
import { BrandLogo } from '../ui/BrandLogo';

type LoginSubMode = 'password' | 'otp' | 'reset';
type AuthChannel = 'mobile' | 'gmail';

export const AuthModal: React.FC = () => {
  const {
    isFirebaseActive,
    firebaseProjectId,
    authModalOpen,
    authModalMode,
    setAuthModalMode,
    closeAuthModal,
    googleAccounts,
    requestOtp,
    verifyOtpAndSignUp,
    loginWithMobilePassword,
    verifyOtpAndLogin,
    verifyOtpAndResetPassword,
    signInWithGoogle,
    signUpWithEmailPassword,
    loginWithEmailPassword,
    sendEmailPasswordReset,
  } = useAuth();

  const [authChannel, setAuthChannel] = useState<AuthChannel>('mobile');
  const [loginSubMode, setLoginSubMode] = useState<LoginSubMode>('password');
  const [googlePickerOpen, setGooglePickerOpen] = useState(false);
  const [googleName, setGoogleName] = useState('');
  const [googleEmail, setGoogleEmail] = useState('');

  // Mobile / Gmail + Password + OTP fields
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [phone, setPhone] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // OTP state
  const [otpSent, setOtpSent] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [demoOtpBanner, setDemoOtpBanner] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(0);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!authModalOpen) {
      setErrorMsg(null);
      setInfoMsg(null);
      setOtpSent(false);
      setOtpInput('');
      setDemoOtpBanner(null);
      setGooglePickerOpen(false);
      setCountdown(0);
    }
  }, [authModalOpen]);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = window.setInterval(() => {
      setCountdown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [countdown]);

  if (!authModalOpen) return null;

  const resetFormErrors = () => {
    setErrorMsg(null);
    setInfoMsg(null);
  };

  const switchMainTab = (mode: 'login' | 'signup') => {
    setAuthModalMode(mode);
    setLoginSubMode('password');
    setOtpSent(false);
    setOtpInput('');
    setDemoOtpBanner(null);
    setErrorMsg(null);
    setInfoMsg(null);
    setGooglePickerOpen(false);
  };

  const handleSendOtp = async (purpose: 'signup' | 'login' | 'reset') => {
    setErrorMsg(null);
    if (purpose === 'signup') {
      if (name.trim().length < 2) {
        setErrorMsg('Please enter your full name.');
        return;
      }
      if (password.length < 6) {
        setErrorMsg('Password must be at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('Passwords do not match.');
        return;
      }
    }

    setSubmitting(true);
    const res = await requestOtp(phone, purpose, 'fc-recaptcha-container');
    setSubmitting(false);
    if (!res.ok) {
      setErrorMsg(res.message ?? 'Could not send OTP.');
      return;
    }

    setOtpSent(true);
    setOtpInput('');
    setDemoOtpBanner(res.otpCode ?? null);
    setCountdown(120);
  };

  const handleSignUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!otpSent) {
      handleSendOtp('signup');
      return;
    }
    setSubmitting(true);
    const res = await verifyOtpAndSignUp({
      name,
      phone,
      password,
      location,
      otp: otpInput,
    });
    setSubmitting(false);
    if (!res.ok) {
      setErrorMsg(res.message ?? 'Verification failed.');
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (loginSubMode === 'password') {
      setSubmitting(true);
      const res = await loginWithMobilePassword(phone, password);
      setSubmitting(false);
      if (!res.ok) setErrorMsg(res.message ?? 'Login failed.');
      return;
    }

    if (loginSubMode === 'otp') {
      if (!otpSent) {
        await handleSendOtp('login');
        return;
      }
      setSubmitting(true);
      const res = await verifyOtpAndLogin(phone, otpInput);
      setSubmitting(false);
      if (!res.ok) setErrorMsg(res.message ?? 'OTP verification failed.');
      return;
    }

    // Reset password via OTP
    if (!otpSent) {
      await handleSendOtp('reset');
      return;
    }
    setSubmitting(true);
    const res = await verifyOtpAndResetPassword(phone, otpInput, password);
    setSubmitting(false);
    if (!res.ok) setErrorMsg(res.message ?? 'Could not reset password.');
  };

  const handleGoogleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    const res = await signInWithGoogle({ name: googleName, email: googleEmail });
    setSubmitting(false);
    if (!res.ok) {
      setErrorMsg(res.message ?? 'Google sign-in failed.');
    }
  };

  const handleDirectGoogleButton = async () => {
    resetFormErrors();
    if (isFirebaseActive) {
      setSubmitting(true);
      const res = await signInWithGoogle();
      setSubmitting(false);
      if (!res.ok) {
        if (res.fallbackToPicker) {
          setGooglePickerOpen(true);
          setInfoMsg(res.message ?? null);
        } else {
          setErrorMsg(res.message ?? 'Google sign-in failed.');
        }
      }
      return;
    }
    setGooglePickerOpen(true);
  };

  const handleGmailAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    resetFormErrors();

    if (authModalMode === 'signup') {
      if (password !== confirmPassword) {
        setErrorMsg('Passwords do not match.');
        return;
      }
      setSubmitting(true);
      const res = await signUpWithEmailPassword({
        name,
        email: emailInput,
        password,
        location,
      });
      setSubmitting(false);
      if (!res.ok) setErrorMsg(res.message ?? 'Gmail sign-up failed.');
      return;
    }

    if (loginSubMode === 'reset') {
      setSubmitting(true);
      const res = await sendEmailPasswordReset(emailInput);
      setSubmitting(false);
      if (!res.ok) {
        setErrorMsg(res.message ?? 'Reset failed.');
      } else {
        setInfoMsg(res.message ?? 'Password reset link sent.');
      }
      return;
    }

    setSubmitting(true);
    const res = await loginWithEmailPassword(emailInput, password);
    setSubmitting(false);
    if (!res.ok) setErrorMsg(res.message ?? 'Gmail login failed.');
  };

  return (
    <div className="no-print fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-200 dark:border-gray-800 w-full max-w-md shadow-2xl overflow-hidden my-auto">
        {/* Top Brand Strip */}
        <div className="bg-gradient-to-r from-[#15803D] to-[#14532D] px-5 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <BrandLogo sizeClass="w-10 h-10" />
            <div>
              <h2 className="font-display font-bold text-base leading-tight">
                {authModalMode === 'login'
                  ? 'Farmer Account Login'
                  : 'Create Farmer Account'}
              </h2>
              <p className="text-xs text-emerald-100">
                {isFirebaseActive
                  ? `Firebase Connected (${firebaseProjectId})`
                  : 'Google or Mobile + OTP + Password'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeAuthModal}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close login modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Login vs Sign Up Switcher */}
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-gray-100 dark:bg-gray-800">
            <button
              type="button"
              onClick={() => switchMainTab('login')}
              className={`py-2 rounded-lg text-sm font-bold transition-all ${
                authModalMode === 'login'
                  ? 'bg-white dark:bg-gray-900 text-[#15803D] dark:text-emerald-400 shadow-xs'
                  : 'text-gray-600 dark:text-gray-300'
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => switchMainTab('signup')}
              className={`py-2 rounded-lg text-sm font-bold transition-all ${
                authModalMode === 'signup'
                  ? 'bg-white dark:bg-gray-900 text-[#15803D] dark:text-emerald-400 shadow-xs'
                  : 'text-gray-600 dark:text-gray-300'
              }`}
            >
              Sign Up
            </button>
          </div>

          {/* Google Sign-In Section */}
          {googlePickerOpen ? (
            <div className="space-y-4">
              <button
                type="button"
                onClick={() => {
                  setGooglePickerOpen(false);
                  resetFormErrors();
                }}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-600 dark:text-gray-300 hover:text-[#15803D]"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to all login options</span>
              </button>

              <div className="rounded-2xl border border-gray-200 dark:border-gray-700 p-4 space-y-3 bg-gray-50/70 dark:bg-gray-800/50">
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                    />
                  </svg>
                  <h3 className="text-sm font-bold text-gray-900 dark:text-white">
                    Continue with Google Account
                  </h3>
                </div>

                {googleAccounts.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                      Saved Google Accounts on this device:
                    </p>
                    {googleAccounts.map((acc) => (
                      <button
                        key={acc.id}
                        type="button"
                        onClick={() =>
                          signInWithGoogle({
                            name: acc.name,
                            email: acc.email ?? '',
                          })
                        }
                        className="w-full flex items-center gap-3 p-2.5 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 hover:border-[#15803D] text-left"
                      >
                        <div className="w-8 h-8 rounded-full bg-[#15803D] text-white font-bold text-xs flex items-center justify-center shrink-0">
                          {acc.name.slice(0, 2).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-gray-900 dark:text-white truncate">
                            {acc.name}
                          </p>
                          <p className="text-xs text-gray-500 truncate">
                            {acc.email}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {infoMsg && (
                  <p className="rounded-xl bg-[#DCFCE7]/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 px-3 py-2 text-xs font-medium text-[#14532D] dark:text-emerald-300">
                    {infoMsg}
                  </p>
                )}

                <form onSubmit={handleGoogleSubmit} className="space-y-3 pt-1">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                      Google Email Address
                    </label>
                    <input
                      type="email"
                      value={googleEmail}
                      onChange={(e) => setGoogleEmail(e.target.value)}
                      placeholder="e.g., murugan.farm@gmail.com"
                      required
                      className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-3.5 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-[#15803D]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                      Your Name
                    </label>
                    <input
                      type="text"
                      value={googleName}
                      onChange={(e) => setGoogleName(e.target.value)}
                      placeholder="e.g., Murugan"
                      required
                      className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-3.5 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-[#15803D]"
                    />
                  </div>

                  {errorMsg && (
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-red-600 dark:text-red-400">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errorMsg}</span>
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-sm font-bold transition-colors"
                  >
                    Continue with Google
                  </button>
                </form>
              </div>
            </div>
          ) : (
            <>
              {/* Continue with Google Button */}
              <button
                type="button"
                disabled={submitting}
                onClick={handleDirectGoogleButton}
                className="w-full flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-60 text-sm font-bold text-gray-800 dark:text-white shadow-xs transition-colors"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
                <span>
                  {authModalMode === 'login'
                    ? 'Login with Google'
                    : 'Sign Up with Google'}
                </span>
              </button>

              <div className="relative flex items-center justify-center">
                <div className="border-t border-gray-200 dark:border-gray-800 w-full" />
                <span className="px-3 text-[11px] font-bold uppercase tracking-wider text-gray-400 bg-white dark:bg-gray-900 shrink-0">
                  Or Continue With
                </span>
                <div className="border-t border-gray-200 dark:border-gray-800 w-full" />
              </div>

              {/* Channel Switcher: Mobile Number vs Gmail / Email */}
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-gray-100 dark:bg-gray-800">
                <button
                  type="button"
                  onClick={() => {
                    setAuthChannel('mobile');
                    setLoginSubMode('password');
                    resetFormErrors();
                  }}
                  className={`inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    authChannel === 'mobile'
                      ? 'bg-white dark:bg-gray-900 text-[#15803D] dark:text-emerald-400 shadow-xs'
                      : 'text-gray-600 dark:text-gray-300'
                  }`}
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Mobile + OTP</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthChannel('gmail');
                    setLoginSubMode('password');
                    resetFormErrors();
                  }}
                  className={`inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    authChannel === 'gmail'
                      ? 'bg-white dark:bg-gray-900 text-[#15803D] dark:text-emerald-400 shadow-xs'
                      : 'text-gray-600 dark:text-gray-300'
                  }`}
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Gmail + Password</span>
                </button>
              </div>

              {authChannel === 'gmail' ? (
                <form onSubmit={handleGmailAuthSubmit} className="space-y-3">
                  {authModalMode === 'login' && (
                    <div className="flex items-center gap-2 text-xs font-semibold">
                      <button
                        type="button"
                        onClick={() => {
                          setLoginSubMode('password');
                          resetFormErrors();
                        }}
                        className={`px-2.5 py-1 rounded-lg ${
                          loginSubMode === 'password'
                            ? 'bg-[#DCFCE7] text-[#14532D] dark:bg-emerald-950 dark:text-emerald-300'
                            : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800'
                        }`}
                      >
                        Gmail Login
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setLoginSubMode('reset');
                          resetFormErrors();
                        }}
                        className={`px-2.5 py-1 rounded-lg ${
                          loginSubMode === 'reset'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                            : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800'
                        }`}
                      >
                        Forgot Password
                      </button>
                    </div>
                  )}

                  {authModalMode === 'signup' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Your name"
                          required
                          className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-[#15803D]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                          Village / District
                        </label>
                        <input
                          type="text"
                          value={location}
                          onChange={(e) => setLocation(e.target.value)}
                          placeholder="e.g., Thanjavur"
                          className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-[#15803D]"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                      Gmail / Email Address *
                    </label>
                    <div className="relative flex items-center rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3">
                      <Mail className="w-4 h-4 text-gray-400 shrink-0" />
                      <input
                        type="email"
                        value={emailInput}
                        onChange={(e) => setEmailInput(e.target.value)}
                        placeholder="e.g., murugan@gmail.com"
                        required
                        className="w-full bg-transparent py-2.5 pl-2 text-sm text-gray-900 dark:text-white focus:outline-none"
                      />
                    </div>
                  </div>

                  {(authModalMode === 'signup' || loginSubMode === 'password') && (
                    <div className={authModalMode === 'signup' ? 'grid grid-cols-1 sm:grid-cols-2 gap-3' : ''}>
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                          Password *
                        </label>
                        <div className="relative flex items-center rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3">
                          <Lock className="w-4 h-4 text-gray-400 shrink-0" />
                          <input
                            type={showPassword ? 'text' : 'password'}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Min 6 chars"
                            required
                            className="w-full bg-transparent py-2.5 pl-2 pr-7 text-sm text-gray-900 dark:text-white focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((p) => !p)}
                            className="text-gray-400 hover:text-gray-600"
                            aria-label="Toggle password visibility"
                          >
                            {showPassword ? (
                              <EyeOff className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>

                      {authModalMode === 'signup' && (
                        <div>
                          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                            Confirm Password *
                          </label>
                          <input
                            type={showPassword ? 'text' : 'password'}
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Re-enter password"
                            required
                            className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-[#15803D]"
                          />
                        </div>
                      )}
                    </div>
                  )}

                  {infoMsg && (
                    <p className="rounded-xl bg-[#DCFCE7]/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 px-3 py-2 text-xs font-medium text-[#14532D] dark:text-emerald-300">
                      {infoMsg}
                    </p>
                  )}

                  {errorMsg && (
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-red-600 dark:text-red-400">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errorMsg}</span>
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-2.5 rounded-xl bg-[#15803D] hover:bg-[#14532D] disabled:opacity-60 text-white text-sm font-bold transition-colors flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>
                      {submitting
                        ? 'Please wait...'
                        : authModalMode === 'signup'
                          ? 'Create Gmail Account'
                          : loginSubMode === 'reset'
                            ? 'Send Password Reset Email'
                            : 'Login with Gmail'}
                    </span>
                  </button>
                </form>
              ) : authModalMode === 'signup' ? (
                <form onSubmit={handleSignUpSubmit} className="space-y-3">
                  {!otpSent ? (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                            Full Name *
                          </label>
                          <div className="relative flex items-center rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3">
                            <User className="w-4 h-4 text-gray-400 shrink-0" />
                            <input
                              type="text"
                              value={name}
                              onChange={(e) => setName(e.target.value)}
                              placeholder="Your name"
                              required
                              className="w-full bg-transparent py-2.5 pl-2 text-sm text-gray-900 dark:text-white focus:outline-none"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                            Village / District
                          </label>
                          <input
                            type="text"
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            placeholder="e.g., Thanjavur"
                            className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-[#15803D]"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                          Mobile Number (10 Digits) *
                        </label>
                        <div className="flex items-center rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-hidden">
                          <span className="px-3 py-2.5 bg-gray-50 dark:bg-gray-700/60 text-xs font-bold text-gray-700 dark:text-gray-200 border-r border-gray-200 dark:border-gray-700">
                            🇮🇳 +91
                          </span>
                          <input
                            type="tel"
                            inputMode="numeric"
                            maxLength={10}
                            value={phone}
                            onChange={(e) => setPhone(cleanMobileDigits(e.target.value))}
                            placeholder="9876543210"
                            required
                            className="w-full bg-transparent px-3 py-2.5 text-sm font-semibold text-gray-900 dark:text-white focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                            Create Password *
                          </label>
                          <div className="relative flex items-center rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3">
                            <Lock className="w-4 h-4 text-gray-400 shrink-0" />
                            <input
                              type={showPassword ? 'text' : 'password'}
                              value={password}
                              onChange={(e) => setPassword(e.target.value)}
                              placeholder="Min 6 chars"
                              required
                              className="w-full bg-transparent py-2.5 pl-2 pr-7 text-sm text-gray-900 dark:text-white focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword((p) => !p)}
                              className="text-gray-400 hover:text-gray-600"
                              aria-label="Toggle password visibility"
                            >
                              {showPassword ? (
                                <EyeOff className="w-4 h-4" />
                              ) : (
                                <Eye className="w-4 h-4" />
                              )}
                            </button>
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                            Confirm Password *
                          </label>
                          <input
                            type={showPassword ? 'text' : 'password'}
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Re-enter password"
                            required
                            className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-[#15803D]"
                          />
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="space-y-3">
                      <div className="rounded-xl bg-[#DCFCE7]/70 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 p-3 text-xs space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[#14532D] dark:text-emerald-300 flex items-center gap-1.5">
                            <MessageSquareCode className="w-4 h-4" />
                            OTP Verification (+91 {phone})
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setOtpSent(false);
                              setDemoOtpBanner(null);
                              setErrorMsg(null);
                            }}
                            className="text-[#15803D] font-bold hover:underline"
                          >
                            Edit
                          </button>
                        </div>
                        {demoOtpBanner && (
                          <p className="text-gray-700 dark:text-gray-200">
                            Verification Code (Demo SMS):{' '}
                            <strong className="text-base tracking-widest text-[#14532D] dark:text-emerald-300">
                              {demoOtpBanner}
                            </strong>
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                          Enter 6-Digit OTP *
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          value={otpInput}
                          onChange={(e) =>
                            setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))
                          }
                          placeholder="••••••"
                          required
                          className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-3 text-center text-xl font-extrabold tracking-[0.4em] text-gray-900 dark:text-white focus:outline-none focus:border-[#15803D]"
                        />
                      </div>

                      <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-500">
                          {countdown > 0
                            ? `Expires in ${countdown}s`
                            : 'OTP expired?'}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleSendOtp('signup')}
                          className="font-bold text-[#15803D] dark:text-emerald-400 hover:underline"
                        >
                          Resend OTP
                        </button>
                      </div>
                    </div>
                  )}

                  {errorMsg && (
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-red-600 dark:text-red-400">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errorMsg}</span>
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-2.5 rounded-xl bg-[#15803D] hover:bg-[#14532D] disabled:opacity-60 text-white text-sm font-bold transition-colors flex items-center justify-center gap-2"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>
                      {otpSent
                        ? submitting
                          ? 'Creating Account...'
                          : 'Verify OTP & Create Account'
                        : 'Send OTP to Verify Mobile'}
                    </span>
                  </button>
                </form>
              ) : (
                /* LOGIN FORM (Password | OTP | Forgot Password Reset) */
                <form onSubmit={handleLoginSubmit} className="space-y-3">
                  <div className="flex items-center gap-1.5 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => {
                        setLoginSubMode('password');
                        setOtpSent(false);
                        setErrorMsg(null);
                      }}
                      className={`px-2.5 py-1 rounded-lg ${
                        loginSubMode === 'password'
                          ? 'bg-[#DCFCE7] text-[#14532D] dark:bg-emerald-950 dark:text-emerald-300'
                          : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800'
                      }`}
                    >
                      Password Login
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setLoginSubMode('otp');
                        setOtpSent(false);
                        setDemoOtpBanner(null);
                        setErrorMsg(null);
                      }}
                      className={`px-2.5 py-1 rounded-lg ${
                        loginSubMode === 'otp'
                          ? 'bg-[#DCFCE7] text-[#14532D] dark:bg-emerald-950 dark:text-emerald-300'
                          : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800'
                      }`}
                    >
                      Verify with OTP
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setLoginSubMode('reset');
                        setOtpSent(false);
                        setDemoOtpBanner(null);
                        setErrorMsg(null);
                      }}
                      className={`px-2.5 py-1 rounded-lg ${
                        loginSubMode === 'reset'
                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                          : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800'
                      }`}
                    >
                      Reset Password
                    </button>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                      Registered Mobile Number *
                    </label>
                    <div className="flex items-center rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-hidden">
                      <span className="px-3 py-2.5 bg-gray-50 dark:bg-gray-700/60 text-xs font-bold text-gray-700 dark:text-gray-200 border-r border-gray-200 dark:border-gray-700">
                        🇮🇳 +91
                      </span>
                      <input
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        value={phone}
                        onChange={(e) => setPhone(cleanMobileDigits(e.target.value))}
                        placeholder="9876543210"
                        required
                        className="w-full bg-transparent px-3 py-2.5 text-sm font-semibold text-gray-900 dark:text-white focus:outline-none"
                      />
                    </div>
                  </div>

                  {loginSubMode === 'password' && (
                    <div>
                      <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                        Password *
                      </label>
                      <div className="relative flex items-center rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3">
                        <KeyRound className="w-4 h-4 text-gray-400 shrink-0" />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Enter your password"
                          required
                          className="w-full bg-transparent py-2.5 pl-2 pr-7 text-sm text-gray-900 dark:text-white focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((p) => !p)}
                          className="text-gray-400 hover:text-gray-600"
                          aria-label="Toggle password visibility"
                        >
                          {showPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  )}

                  {(loginSubMode === 'otp' || loginSubMode === 'reset') && otpSent && (
                    <div className="space-y-3">
                      {demoOtpBanner && (
                        <div className="rounded-xl bg-[#DCFCE7]/70 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 p-3 text-xs">
                          <span className="font-semibold text-[#14532D] dark:text-emerald-300">
                            Verification Code (Demo SMS):{' '}
                          </span>
                          <strong className="text-base tracking-widest text-[#14532D] dark:text-emerald-300">
                            {demoOtpBanner}
                          </strong>
                        </div>
                      )}

                      <div>
                        <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                          Enter 6-Digit OTP *
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          value={otpInput}
                          onChange={(e) =>
                            setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))
                          }
                          placeholder="••••••"
                          required
                          className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-2.5 text-center text-lg font-extrabold tracking-[0.4em] text-gray-900 dark:text-white focus:outline-none focus:border-[#15803D]"
                        />
                      </div>

                      {loginSubMode === 'reset' && (
                        <div>
                          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                            New Password (Min 6 chars) *
                          </label>
                          <input
                            type={showPassword ? 'text' : 'password'}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter new password"
                            required
                            className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3.5 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-[#15803D]"
                          />
                        </div>
                      )}

                      <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-500">
                          {countdown > 0 ? `Expires in ${countdown}s` : 'OTP expired?'}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            handleSendOtp(
                              loginSubMode === 'reset' ? 'reset' : 'login'
                            )
                          }
                          className="font-bold text-[#15803D] dark:text-emerald-400 hover:underline"
                        >
                          Resend OTP
                        </button>
                      </div>
                    </div>
                  )}

                  {errorMsg && (
                    <p className="flex items-center gap-1.5 text-xs font-semibold text-red-600 dark:text-red-400">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{errorMsg}</span>
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-2.5 rounded-xl bg-[#15803D] hover:bg-[#14532D] disabled:opacity-60 text-white text-sm font-bold transition-colors flex items-center justify-center gap-2"
                  >
                    {loginSubMode === 'password' ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>{submitting ? 'Logging in...' : 'Login'}</span>
                      </>
                    ) : otpSent ? (
                      <>
                        <ShieldCheck className="w-4 h-4" />
                        <span>
                          {loginSubMode === 'reset'
                            ? 'Verify OTP & Update Password'
                            : 'Verify OTP & Login'}
                        </span>
                      </>
                    ) : (
                      <>
                        <Phone className="w-4 h-4" />
                        <span>Send OTP</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </>
          )}
          <div id="fc-recaptcha-container" />
        </div>
      </div>
    </div>
  );
};
