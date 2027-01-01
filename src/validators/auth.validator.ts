import { z } from "zod";

const email = z.string().trim().toLowerCase().max(254).pipe(z.email());

export const signupSchema = z
  .object({
    name: z.string().trim().min(1).max(100),
    email,
    countryCode: z
      .string()
      .trim()
      .regex(/^\+[1-9]\d{0,2}$/, "Must be a country code such as +91"),
    phoneNumber: z
      .string()
      .trim()
      .regex(/^\d{4,14}$/, "Must be 4 to 14 digits, without the country code"),
    companyName: z.string().trim().min(1).max(150),
    password: z
      .string()
      .min(8)
      // bcrypt ignores everything after 72 bytes.
      .refine((value) => Buffer.byteLength(value) <= 72, "Password must be at most 72 bytes"),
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

/** The optional X-Device-Id header. */
export const deviceIdSchema = z.uuid().toLowerCase().optional();

export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
