import { UserModel, UserRole } from "./user.model";
import mongoose from "mongoose";
import bcrypt from "bcrypt";

const validateObjectId = (id: string, label = "id") => {
	if (!mongoose.Types.ObjectId.isValid(id)) {
		throw new Error(`Invalid ${label}`);
	}
};

export class UserService {
	private static async getManagerScopeIds(managerId: string) {
		const teamLeads = await UserModel.find({
			manager: managerId,
			role: UserRole.TEAM_LEAD,
		}).select("_id");

		const employees = await UserModel.find({
			role: UserRole.EMPLOYEE,
			manager: { $in: [managerId, ...teamLeads.map(l => l._id)] },
		}).select("_id");

		return [
			String(managerId),
			...teamLeads.map(l => String(l._id)),
			...employees.map(e => String(e._id)),
		];
	}

	private static async getDirectManagerRole(managerId?: string) {
		if (!managerId) return null;
		validateObjectId(managerId, "manager id");

		const manager =
			await UserModel.findById(managerId).select("_id role manager");
		if (!manager) throw new Error("Manager not found");

		return manager;
	}

	static async getAllUsers(currentUser: any) {
		if (currentUser.role === UserRole.MANAGER) {
			const scopeIds = await this.getManagerScopeIds(currentUser.id);
			return UserModel.find({ _id: { $in: scopeIds } }).select(
				"-password",
			);
		}

		if (currentUser.role === UserRole.TEAM_LEAD) {
			const scopeIds = await this.getManagerScopeIds(currentUser.id);
			return UserModel.find({ _id: { $in: scopeIds } }).select(
				"-password",
			);
		}

		return UserModel.find({ _id: currentUser.id }).select("-password");
	}

	static async getUserById(id: string) {
		validateObjectId(id, "user id");
		return UserModel.findById(id).select("-password");
	}

	static async getScopedUserById(id: string, currentUser: any) {
		const user = await this.getUserById(id);
		if (!user) throw new Error("User not found");

		if (currentUser.role === UserRole.MANAGER) {
			const scopeIds = await this.getManagerScopeIds(currentUser.id);
			if (scopeIds.includes(String(user._id))) return user;
			throw new Error("Access denied");
		}

		if (currentUser.role === UserRole.TEAM_LEAD) {
			const isSelf = String(user._id) === String(currentUser.id);
			const isTeam = String(user.manager) === String(currentUser.id);
			if (isSelf || isTeam) return user;
			throw new Error("Access denied");
		}

		if (String(user._id) !== String(currentUser.id)) {
			throw new Error("Access denied");
		}

		return user;
	}

	static async createUserByManager(actor: any, data: any) {
		if (![UserRole.MANAGER, UserRole.TEAM_LEAD].includes(actor.role)) {
			throw new Error("Access denied");
		}

		const existing = await UserModel.findOne({ email: data.email });
		if (existing) throw new Error("User already exists");

		const role = data.role as UserRole;
		const managerId = data.managerId || undefined;

		const manager = await this.getDirectManagerRole(managerId);

		if (role === UserRole.TEAM_LEAD) {
			if (!manager || manager.role !== UserRole.MANAGER) {
				throw new Error("Team lead must be assigned to a manager");
			}
		}

		if (role === UserRole.EMPLOYEE && manager) {
			if (
				![UserRole.MANAGER, UserRole.TEAM_LEAD].includes(manager.role)
			) {
				throw new Error("Invalid manager for employee");
			}
		}

		const hashedPassword = await bcrypt.hash(data.password, 10);

		const user = await UserModel.create({
			name: data.name,
			email: data.email,
			password: hashedPassword,
			role,
			manager: managerId,
			isVerified: true,
		});

		return UserModel.findById(user._id).select("-password");
	}

	static async getAssignableSupervisors(actor: any, targetUserId?: string) {
		if (actor.role === UserRole.MANAGER) {
			const teamLeads = await UserModel.find({
				role: UserRole.TEAM_LEAD,
				manager: actor.id,
			}).select("_id name email role manager");

			return { managers: [], teamLeads };
		}

		if (actor.role === UserRole.EMPLOYEE) throw new Error("Access denied");
		if (!targetUserId) throw new Error("targetUserId required");

		const target =
			await UserModel.findById(targetUserId).select("_id role manager");
		if (!target || target.role !== UserRole.EMPLOYEE) {
			throw new Error("Target must be employee");
		}

		if (String(target.manager) !== String(actor.id)) {
			throw new Error("Out of scope");
		}

		const actorLead = await UserModel.findById(actor.id).select(
			"_id manager",
		);

		const siblingLeads = await UserModel.find({
			role: UserRole.TEAM_LEAD,
			manager: actorLead?.manager,
		}).select("_id name email role manager");

		const managers = await UserModel.find({
			role: UserRole.MANAGER,
			_id: actorLead?.manager,
		}).select("_id name email role manager");

		return { managers, teamLeads: siblingLeads };
	}

	static async getTeamTree(actor: any) {
		if (actor.role === UserRole.MANAGER) {
			const teamLeads = await UserModel.find({
				role: UserRole.TEAM_LEAD,
			}).select("-password");
			const employees = await UserModel.find({
				role: UserRole.EMPLOYEE,
			}).select("-password");
			return { teamLeads, employees };
		}

		if (actor.role === UserRole.EMPLOYEE) {
			const me = await UserModel.findById(actor.id).select("-password");
			return { manager: null, teamLeads: [], employees: me ? [me] : [] };
		}

		if (actor.role === UserRole.TEAM_LEAD) {
			const lead = await UserModel.findById(actor.id).select("-password");
			const employees = await UserModel.find({
				role: UserRole.EMPLOYEE,
				manager: actor.id,
			}).select("-password");

			return { manager: null, teamLeads: lead ? [lead] : [], employees };
		}

		return { manager: null, teamLeads: [], employees: [] };
	}
}
