import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

import { UserModel, UserRole } from "../user/user.model";
import { SendGridEmail } from "../../utils/email";
import { env } from "../../config/env";

const generateOTP = () =>
	Math.floor(100000 + Math.random() * 900000).toString();

const generateTokens = async (user: any) => {
	const accessToken = jwt.sign(
		{ id: user._id, role: user.role },
		process.env.JWT_SECRET!,
		{ expiresIn: "15m" },
	);

	const refreshToken = jwt.sign(
		{ id: user._id },
		process.env.JWT_REFRESH_SECRET!,
		{ expiresIn: "7d" },
	);

	await UserModel.findByIdAndUpdate(user._id, { $set: { refreshToken } });

	return { accessToken, refreshToken };
};

export class AuthService {
	static async register(data: any) {
		const existing = await UserModel.findOne({ email: data.email });

		if (existing && existing.isVerified) {
			throw new Error("User already exists");
		}

		const now = new Date();

		let otpRequestsCount = existing?.otpRequestsCount ?? 0;
		const lastSent = existing?.otpLastSentAt;

		const OTP_COOLDOWN_MS = env.otpExpiryMinutes * 60 * 1000;

		// if (otpRequestsCount >= 2 && lastSent) {
		// 	const diff = now.getTime() - new Date(lastSent).getTime();

		// 	if (diff < OTP_COOLDOWN_MS) {
		// 		const waitTime = Math.ceil((OTP_COOLDOWN_MS - diff) / 1000);
		// 		throw new Error(
		// 			`Please wait ${waitTime}s before requesting OTP again`,
		// 		);
		// 	}
		// }

		const otp = generateOTP();

		const otpExpiryTime = new Date(
			Date.now() + env.otpExpiryMinutes * 60 * 1000,
		);

		await UserModel.findOneAndUpdate(
			{ email: data.email, isVerified: false },
			{
				name: data.name,
				password: await bcrypt.hash(data.password, 10),
				role: UserRole.MANAGER,
				manager: undefined,
				otp,
				otpExpiry: otpExpiryTime,

				otpRequestsCount: otpRequestsCount + 1,
				otpLastSentAt: now,

				isVerified: false,
			},
			{ upsert: true, new: true },
		);

		const emailService = new SendGridEmail(env.sendgridApiKey);

		// await emailService.sendSimpleMail({
		// 	to: data.email,
		// 	subject: "Your OTP Code",
		// 	html: `
		// 	<h2>Your OTP is: ${otp}</h2>
		// 	<p>This OTP expires in ${env.otpExpiryMinutes} minutes.</p>
		// `,
		// });

		return { message: "OTP sent to email", otp };
	}

	static async verifyOtp(email: string, otp: string) {
		const user = await UserModel.findOne({ email });

		if (!user) throw new Error("User not found");

		if (user.otp !== otp) throw new Error("Invalid OTP");

		if (!user.otpExpiry || user.otpExpiry < new Date()) {
			throw new Error("OTP expired");
		}

		user.isVerified = true;
		user.otp = "";
		user.otpExpiry = new Date();

		const tokens = await generateTokens(user);

		return {
			user: {
				id: user._id,
				name: user.name,
				role: user.role,
			},
			...tokens,
		};
	}

	static async login(email: string, password: string) {
		const user = await UserModel.findOne({ email });

		if (!user) throw new Error("Invalid credentials");

		if (!user.isVerified) throw new Error("User not verified");

		const isMatch = await bcrypt.compare(password, user.password);
		if (!isMatch) throw new Error("Invalid credentials");

		const tokens = await generateTokens(user);

		return {
			user: {
				id: user._id,
				name: user.name,
				role: user.role,
			},
			...tokens,
		};
	}

	static async refresh(refreshToken: string) {
		try {
			const decoded: any = jwt.verify(
				refreshToken,
				process.env.JWT_REFRESH_SECRET!,
			);

			console.log(decoded);

			const user = await UserModel.findById(decoded.id);

			if (!user || user.refreshToken !== refreshToken) {
				throw new Error("Invalid refresh token");
			}

			const tokens = await generateTokens(user);

			return {
				...tokens,
				user: {
					id: user._id,
					name: user.name,
					role: user.role,
				},
			};
		} catch {
			throw new Error("Invalid refresh token");
		}
	}

	static async logout(userId: string) {
		await UserModel.findByIdAndUpdate(userId, {
			refreshToken: null,
		});

		return { success: true };
	}

	static async isEmailAvailable(email: string) {
		const existing = await UserModel.findOne({ email }).select("_id");
		return { available: !existing };
	}
}
