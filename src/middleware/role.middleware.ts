import { Response, NextFunction, RequestHandler } from "express";

import { AuthRequest } from "./auth.middleware";
import RESPONSES_MSGS from "../utils/responses";

export function authorizationGuard(allowedRoles: string[]) {
	const handler = async (
		req: AuthRequest,
		res: Response,
		next: NextFunction,
	) => {
		try {
			const role = req.user?.role;
			if (!role || !allowedRoles.includes(role)) {
				return RESPONSES_MSGS.forbidden(
					res,
					"Access denied. Insufficient permissions.",
				);
			}
			next();
		} catch (err) {
			next(err);
		}
	};
	return handler as RequestHandler;
}
