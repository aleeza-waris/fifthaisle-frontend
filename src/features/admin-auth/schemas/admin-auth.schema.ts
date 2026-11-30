import { z } from 'zod';

export const adminLoginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(1, 'Enter your password'),
});

export const adminRegisterSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name').max(120),
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(8, 'Use at least 8 characters').max(72),
  confirmPassword: z.string().min(8, 'Confirm your password').max(72),
}).refine((values) => values.password === values.confirmPassword, {
  path: ['confirmPassword'],
  message: 'Passwords do not match',
});

export const adminOtpSchema = z.object({
  otp: z.string().regex(/^\d{6}$/, 'Enter the 6-digit verification code'),
});

export type AdminLoginFormValues = z.infer<typeof adminLoginSchema>;
export type AdminRegisterFormValues = z.infer<typeof adminRegisterSchema>;
export type AdminOtpFormValues = z.infer<typeof adminOtpSchema>;
