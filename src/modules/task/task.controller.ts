import { NextFunction, Response } from "express";

import { TaskService } from "./task.service";
import { AuthRequest } from "../../middleware/auth.middleware";
import RESPONSES_MSGS from "../../utils/responses";

export class TaskController {
	static async create(req: AuthRequest, res: Response, next: NextFunction) {
		try {
			const task = await TaskService.createTask(req.user, req.body);
			RESPONSES_MSGS.success(res, "Task created", task);
		} catch (err) {
			next(err);
		}
	}

	static async getBoard(req: AuthRequest, res: Response, next: NextFunction) {
		try {
			const board = await TaskService.getBoard(req.user);
			RESPONSES_MSGS.success(res, "Board data fetched", board);
		} catch (err) {
			next(err);
		}
	}

	static async update(req: AuthRequest, res: Response, next: NextFunction) {
		try {
			const task = await TaskService.updateTask(
				req.user,
				req.params.id as string,
				req.body,
			);
			RESPONSES_MSGS.success(res, "Task updated", task);
		} catch (err) {
			next(err);
		}
	}

	static async delete(req: AuthRequest, res: Response, next: NextFunction) {
		try {
			await TaskService.deleteTask(req.user, req.params.id as string);
			RESPONSES_MSGS.success(res, "Task deleted", null);
		} catch (err) {
			next(err);
		}
	}

	static async move(req: AuthRequest, res: Response, next: NextFunction) {
		try {
			const { columnId, order } = req.body;
			const task = await TaskService.moveTask(
				req.user,
				req.params.id as string,
				columnId,
				order,
			);
			RESPONSES_MSGS.success(res, "Task moved", task);
		} catch (err) {
			next(err);
		}
	}

	static async reorder(req: AuthRequest, res: Response, next: NextFunction) {
		try {
			const { columnId, orderedTaskIds } = req.body;

			await TaskService.reorderTasks(req.user, columnId, orderedTaskIds);
			RESPONSES_MSGS.success(res, "Task reordered", null);
		} catch (err) {
			next(err);
		}
	}

	static async getOne(req: AuthRequest, res: Response, next: NextFunction) {
		try {
			const task = await TaskService.getTask(req.user, req.params.id as string);
			RESPONSES_MSGS.success(res, "Task fetched", task);
		} catch (err) {
			next(err);
		}
	}
}
