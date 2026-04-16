import { ITask, TaskModel } from "./task.model";
import { Types } from "mongoose";
import { UserModel, UserRole } from "../user/user.model";

export class TaskService {
	private static async getScopedUserIds(user: any) {
		const currentUserId = String(user.id);

		if (user.role === UserRole.MANAGER) {
			const teamLeads = await UserModel.find({
				manager: user.id,
				role: UserRole.TEAM_LEAD,
			}).select("_id");
			const teamLeadIds = teamLeads.map(lead => lead._id);

			const employees = await UserModel.find({
				manager: { $in: [user.id, ...teamLeadIds] },
				role: UserRole.EMPLOYEE,
			}).select("_id");

			return [
				currentUserId,
				...teamLeadIds.map(id => String(id)),
				...employees.map(employee => String(employee._id)),
			];
		}

		if (user.role === UserRole.TEAM_LEAD) {
			const members = await UserModel.find({
				manager: user.id,
				role: UserRole.EMPLOYEE,
			}).select("_id");
			return [currentUserId, ...members.map(member => String(member._id))];
		}

		return [currentUserId];
	}

	private static async canAssignTo(user: any, assigneeId: string) {
		const scopedUserIds = await TaskService.getScopedUserIds(user);
		return scopedUserIds.includes(String(assigneeId));
	}

	private static async getScopedTaskOrThrow(user: any, taskId: string) {
		const scopedUserIds = await TaskService.getScopedUserIds(user);
		const task = await TaskModel.findOne({
			_id: taskId,
			$or: [
				{ createdBy: { $in: scopedUserIds } },
				{ assignedTo: { $in: scopedUserIds } },
			],
		});
		if (!task) throw new Error("Task not found or access denied");
		return task;
	}

	static async createTask(user: any, data: any) {
		const assigneeId = data.assigneeId || user.id;

		if (user.role === UserRole.EMPLOYEE && String(assigneeId) !== String(user.id)) {
			throw new Error("Employees can assign task only to self");
		}

		const allowedAssignee = await TaskService.canAssignTo(user, assigneeId);
		if (!allowedAssignee) {
			throw new Error("You cannot assign task outside your hierarchy");
		}

		const lastTask = await TaskModel.findOne({
			columnId: data.columnId,
			assignedTo: assigneeId,
		}).sort({
			order: -1,
		});

		return TaskModel.create({
			...data,
			createdBy: user.id,
			assignedTo: assigneeId,
			order: lastTask ? lastTask.order + 1 : 0,
		});
	}

	static async getBoard(user: any) {
		const scopedUserIds = await TaskService.getScopedUserIds(user);
		const tasks: ITask[] = await TaskModel.find({
			$or: [
				{ createdBy: { $in: scopedUserIds } },
				{ assignedTo: { $in: scopedUserIds } },
			],
		}).lean();

		const columns: Record<string, ITask[]> = {
			backlog: [],
			todo: [],
			inprogress: [],
			review: [],
			done: [],
		};

		tasks.forEach(task => {
			if (columns[task.columnId]) columns[task.columnId].push(task);
		});

		return columns;
	}

	static async updateTask(user: any, taskId: string, data: any) {
		const task = await TaskService.getScopedTaskOrThrow(user, taskId);

		if (data.assigneeId) {
			if (
				user.role === UserRole.EMPLOYEE &&
				String(data.assigneeId) !== String(user.id)
			) {
				throw new Error("Employees can assign task only to self");
			}

			const allowedAssignee = await TaskService.canAssignTo(user, data.assigneeId);
			if (!allowedAssignee) {
				throw new Error("You cannot assign task outside your hierarchy");
			}
			task.assignedTo = new Types.ObjectId(data.assigneeId);
		}

		if (data.title !== undefined) task.title = data.title;
		if (data.description !== undefined) task.description = data.description;
		if (data.priority !== undefined) task.priority = data.priority;
		if (data.columnId !== undefined) task.columnId = data.columnId;
		if (data.tags !== undefined) task.tags = data.tags;
		if (data.files !== undefined) task.files = data.files;

		await task.save();
		return task;
	}

	static async deleteTask(user: any, taskId: string) {
		const task = await TaskService.getScopedTaskOrThrow(user, taskId);
		await task.deleteOne();
		return true;
	}

	static async moveTask(user: any, taskId: string, columnId: string, order: number) {
		const task = await TaskService.getScopedTaskOrThrow(user, taskId);

		task.columnId = columnId as any;
		task.order = order;

		await task.save();

		return task;
	}

	static async reorderTasks(user: any, columnId: string, orderedTaskIds: string[]) {
		const scopedUserIds = await TaskService.getScopedUserIds(user);
		const permittedTaskIds = await TaskModel.find({
			_id: { $in: orderedTaskIds },
			$or: [
				{ createdBy: { $in: scopedUserIds } },
				{ assignedTo: { $in: scopedUserIds } },
			],
		}).select("_id");
		const permittedSet = new Set(permittedTaskIds.map(task => String(task._id)));

		const unauthorized = orderedTaskIds.some(id => !permittedSet.has(String(id)));
		if (unauthorized) throw new Error("Cannot reorder tasks outside your scope");

		const bulkOps = orderedTaskIds.map((id, index) => ({
			updateOne: {
				filter: { _id: new Types.ObjectId(id) },
				update: { order: index, columnId },
			},
		}));

		await TaskModel.bulkWrite(bulkOps);

		return true;
	}

	static async getTask(user: any, taskId: string) {
		return TaskService.getScopedTaskOrThrow(user, taskId);
	}
}
