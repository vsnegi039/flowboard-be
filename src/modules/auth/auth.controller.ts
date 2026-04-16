import { NextFunction, Request, Response } from "express";

import { AuthService } from "./auth.service";
import RESPONSES_MSGS from "../../utils/responses";

const refreshCookieOptions = () => ({
	httpOnly: true,
	sameSite: "lax" as const,
	secure: false,
	expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
});

export class AuthController {
	private static setRefreshCookie(
		req: Request,
		res: Response,
		refreshToken: string,
	) {
		res.cookie("refreshToken", refreshToken, refreshCookieOptions());
	}
	static async register(req: Request, res: Response) {
		const result = await AuthService.register(req.body);
		RESPONSES_MSGS.success(res, "User registered", result);
	}

	static async verifyOtp(req: Request, res: Response) {
		const { email, otp } = req.body;

		const result = await AuthService.verifyOtp(email, otp);
		AuthController.setRefreshCookie(req, res, result.refreshToken);
		RESPONSES_MSGS.success(res, "User verified", {
			user: result.user,
			accessToken: result.accessToken,
		});
	}

	static async login(req: Request, res: Response) {
		const { email, password } = req.body;

		const result = await AuthService.login(email, password);
		AuthController.setRefreshCookie(req, res, result.refreshToken);
		RESPONSES_MSGS.success(res, "Logged in", {
			user: result.user,
			accessToken: result.accessToken,
		});
	}

	static async refresh(req: Request, res: Response) {
		const refreshToken = req.cookies?.refreshToken;

		if (!refreshToken) {
			return RESPONSES_MSGS.unauthorized(res, "Refresh token missing");
		}
		const result = await AuthService.refresh(refreshToken);
		AuthController.setRefreshCookie(req, res, result.refreshToken);
		RESPONSES_MSGS.success(res, "Renew access token", {
			accessToken: result.accessToken,
			user: result.user,
		});
	}

	static async logout(req: any, res: Response) {
		await AuthService.logout(req.user.id);
		res.clearCookie("refreshToken", refreshCookieOptions());
		RESPONSES_MSGS.success(res, "Logged out", null);
	}

	static async checkEmail(req: Request, res: Response, next: NextFunction) {
		try {
			const { email } = req.query;

			if (!email || typeof email !== "string") {
				return RESPONSES_MSGS.badRequest(res, "Email is required");
			}

			const result = await AuthService.isEmailAvailable(email);
			RESPONSES_MSGS.success(res, "Email availability", result);
		} catch (err) {
			next(err);
		}
	}
}
