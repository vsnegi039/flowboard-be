import { Request, Response, NextFunction } from "express";
import { UserService } from "./user.service";
import RESPONSES_MSGS from "../../utils/responses";

export class UserController {
	static async getUsers(req: any, res: Response, next: NextFunction) {
		try {
			const users = await UserService.getAllUsers(req.user);
			RESPONSES_MSGS.success(res, "Users fetched", users);
		} catch (err) {
			next(err);
		}
	}

	static async getSingleUser(req: any, res: Response, next: NextFunction) {
		try {
			const user = await UserService.getScopedUserById(
				req.params.id,
				req.user,
			);
			RESPONSES_MSGS.success(res, "User fetched", user);
		} catch (err) {
			next(err);
		}
	}

	static async createUser(req: any, res: Response, next: NextFunction) {
		try {
			const user = await UserService.createUserByManager(
				req.user,
				req.body,
			);
			RESPONSES_MSGS.success(res, "User created", user);
		} catch (err) {
			next(err);
		}
	}

	static async getSupervisors(req: any, res: Response, next: NextFunction) {
		try {
			const data = await UserService.getAssignableSupervisors(
				req.user,
				req.query.targetUserId as string,
			);
			RESPONSES_MSGS.success(res, "Supervisors fetched", data);
		} catch (err) {
			next(err);
		}
	}

	static async getTeam(req: any, res: Response, next: NextFunction) {
		try {
			const team = await UserService.getTeamTree(req.user);
			RESPONSES_MSGS.success(res, "Team fetched", team);
		} catch (err) {
			next(err);
		}
	}
}
