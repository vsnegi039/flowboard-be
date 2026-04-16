import { z } from "zod";

export const registerSchema = z.object({
	name: z.string().min(2),
	email: z.string().email(),
	password: z.string().min(6),
});

export const verifyOtpSchema = z.object({
	email: z.string().email(),
	otp: z.string().length(6),
});

export const loginSchema = z.object({
	email: z.string().email(),
	password: z.string().min(6),
});

export const refreshTokenSchema = z.object({
	refreshToken: z.string(),
});
