import { Request, Response, NextFunction } from "express";

import RESPONSES_MSGS from "../utils/responses";

export const errorMiddleware = (
	err: Error,
	_req: Request,
	res: Response,
	_next: NextFunction,
) => {
	console.error(err);

	RESPONSES_MSGS.error(res, err.message);
};
