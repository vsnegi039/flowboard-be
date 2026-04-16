import { ZodSchema } from "zod";
import { Request, Response, NextFunction } from "express";

import RESPONSES_MSGS from "../utils/responses";

export const validate =
	(schema: ZodSchema) =>
	(req: Request, res: Response, next: NextFunction) => {
		try {
			const parsed = schema.parse(req.body);

			req.body = parsed;

			next();
		} catch (error: any) {
			const errors = error.errors?.map((e: any) => ({
				field: e.path.join("."),
				message: e.message,
			}));
			console.log("errors: ", errors);
			return RESPONSES_MSGS.badRequest(res, "Validation failed");
		}
	};
