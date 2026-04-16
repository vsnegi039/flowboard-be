import bcrypt from "bcryptjs";
import mongoose from "mongoose";

import { UserModel, UserRole } from "../modules/user/user.model";
import { TaskModel } from "../modules/task/task.model";

export const seedData = async () => {
    try {
		console.log("🌱 Seeding data...");

		const existing = await UserModel.findOne({
			email: "manager@example.com",
		});

		if (existing) {
			console.log("⚠️ Data already seeded. Skipping...");
			return;
		}

		// ✅ Create users with different passwords
		const manager = await UserModel.create({
			name: "Manager",
			email: "manager@example.com",
			password: await bcrypt.hash("manager123", 10),
			role: UserRole.MANAGER,
			isVerified: true,
		});

		const teamLead1 = await UserModel.create({
			name: "Team Lead 1",
			email: "teamlead1@example.com",
			password: await bcrypt.hash("teamlead1123", 10),
			role: UserRole.TEAM_LEAD,
			manager: manager._id,
			isVerified: true,
		});

		const teamLead2 = await UserModel.create({
			name: "Team Lead 2",
			email: "teamlead2@example.com",
			password: await bcrypt.hash("teamlead456", 10),
			role: UserRole.TEAM_LEAD,
			manager: manager._id,
			isVerified: true,
		});

		const employees = await UserModel.insertMany([
			{
				name: "Employee 1",
				email: "employee1@example.com",
				password: await bcrypt.hash("employee123", 10),
				role: UserRole.EMPLOYEE,
				manager: teamLead1._id,
				isVerified: true,
			},
			{
				name: "Employee 2",
				email: "employee2@example.com",
				password: await bcrypt.hash("employee456", 10),
				role: UserRole.EMPLOYEE,
				manager: teamLead1._id,
				isVerified: true,
			},
			{
				name: "Employee 3",
				email: "employee3@example.com",
				password: await bcrypt.hash("employee789", 10),
				role: UserRole.EMPLOYEE,
				manager: teamLead2._id,
				isVerified: true,
			},
			{
				name: "Employee 4",
				email: "employee4@example.com",
				password: await bcrypt.hash("employee000", 10),
				role: UserRole.EMPLOYEE,
				manager: teamLead2._id,
				isVerified: true,
			},
		]);

		console.log("✅ Users created");

		// Helper
		const allUsers = [manager, teamLead1, teamLead2, ...employees];

		const columns = ["backlog", "todo", "inprogress", "review", "done"];
		const priorities = ["high", "medium", "low"];

		// ✅ Create tasks
		const tasks: any[] = [];

		let orderMap: Record<string, number> = {
			backlog: 0,
			todo: 0,
			inprogress: 0,
			review: 0,
			done: 0,
		};

		for (let i = 0; i < 12; i++) {
			const user = allUsers[i % allUsers.length];
			const column = columns[i % columns.length];

			tasks.push({
				title: `Task ${i + 1}`,
				description: `Sample task ${i + 1} for ${user.name}`,
				columnId: column,
				priority: priorities[i % priorities.length],
				createdBy: manager._id,
				assignedTo: user._id,
				tags: ["Feature", "Bug", "UI"].slice(0, (i % 3) + 1),
				files: [],
				order: orderMap[column]++,
			});
		}

		await TaskModel.insertMany(tasks);

		console.log("✅ Tasks created");
		console.log("🎉 Seeding completed successfully!");
	} catch (error) {
		console.error("❌ Seeding failed:", error);
	}
};
