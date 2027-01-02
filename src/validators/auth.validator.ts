import { z } from "zod";

const email = z.string().trim().toLowerCase().max(254).pipe(z.email());

const name = z.string().trim().min(1).max(100);

// Blank is stored as null.
const companyName = z
  .string()
  .trim()
  .max(150)
  .nullable()
  .transform((value) => value || null);

const newPassword = z
  .string()
  .min(8)
  // bcrypt ignores everything after 72 bytes.
  .refine((value) => Buffer.byteLength(value) <= 72, "Password must be at most 72 bytes");

export const signupSchema = z
  .object({
    name,
    email,
    countryCode: z
      .string()
      .trim()
      .regex(/^\+[1-9]\d{0,2}$/, "Must be a country code such as +91"),
    phoneNumber: z
      .string()
      .trim()
      .regex(/^\d{4,14}$/, "Must be 4 to 14 digits, without the country code"),
    companyName: companyName.optional().transform((value) => value ?? null),
    password: newPassword,
  })
  // International numbers have at most 15 digits, country code included.
  .refine((value) => value.countryCode.length - 1 + value.phoneNumber.length <= 15, {
    path: ["phoneNumber"],
    message: "Phone number is too long for this country code",
  });

export const loginSchema = z.object({
  email,
  password: z.string().min(1),
});

/** Fields that are left out stay as they are. */
export const updateUserSchema = z
  .object({ name: name.optional(), companyName: companyName.optional() })
  .refine((value) => value.name !== undefined || value.companyName !== undefined, {
    message: "Provide name or companyName",
  });

export const forgotPasswordSchema = z.object({ email });

const resetToken = z.string().min(1).max(100);

export const checkResetTokenSchema = z.object({ token: resetToken });

export const resetPasswordSchema = z.object({
  token: resetToken,
  password: newPassword,
});

/** The optional X-Device-Id header. */
export const deviceIdSchema = z.uuid().toLowerCase().optional();

export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type CheckResetTokenInput = z.infer<typeof checkResetTokenSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
