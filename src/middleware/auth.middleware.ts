import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

import RESPONSES_MSGS from "../utils/responses";

export interface AuthRequest extends Request {
	user?: any;
}

export const authMiddleware = (
	req: AuthRequest,
	res: Response,
	next: NextFunction,
) => {
	const token = req.headers.authorization?.split(" ")[1];

	if (!token) {
		return RESPONSES_MSGS.unauthorized(res, "Unauthorized");
	}

	try {
		const decoded = jwt.verify(token, process.env.JWT_SECRET!);
		req.user = decoded;
		next();
	} catch {
		return RESPONSES_MSGS.unauthorized(res, "Invalid token");
	}
};
