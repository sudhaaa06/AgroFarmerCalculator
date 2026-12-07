import { describe, expect, it } from 'vitest';
import {
  cleanMobileDigits,
  generateSalt,
  generateSixDigitOtp,
  hashPassword,
  maskPhone,
  validateIndianMobile,
  validatePassword,
} from './authStorage';

describe('Authentication utilities (Mobile, OTP, Password)', () => {
  it('validates Indian 10-digit mobile numbers and cleans +91 prefixes', () => {
    expect(validateIndianMobile('9876543210')).toBeNull();
    expect(validateIndianMobile('6123456789')).toBeNull();
    expect(validateIndianMobile('1234567890')).not.toBeNull();
    expect(validateIndianMobile('98765')).not.toBeNull();
    expect(cleanMobileDigits('+91 98765 43210')).toBe('9876543210');
    expect(maskPhone('9876543210')).toBe('+91 98••••3210');
  });

  it('validates passwords and produces salted hashes deterministically', async () => {
    expect(validatePassword('12345')).not.toBeNull();
    expect(validatePassword('farm123')).toBeNull();

    const salt = generateSalt();
    const h1 = await hashPassword('farm123', salt);
    const h2 = await hashPassword('farm123', salt);
    const h3 = await hashPassword('wrongpass', salt);
    expect(h1).toBe(h2);
    expect(h1).not.toBe(h3);
  });

  it('generates valid 6-digit numeric OTPs', () => {
    for (let i = 0; i < 10; i++) {
      const otp = generateSixDigitOtp();
      expect(otp).toMatch(/^\d{6}$/);
    }
  });
});
