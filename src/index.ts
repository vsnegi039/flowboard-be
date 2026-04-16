// src/server.ts

import app from "./app";
import { connectDB } from "./config/db";
import { env } from "./config/env";
import { UserModel, UserRole } from "./modules/user/user.model";
import bcrypt from "bcryptjs";
import { TaskModel } from "./modules/task/task.model";

const startServer = async () => {
	await connectDB();

	app.listen(env.PORT, '0.0.0.0',  () => {
		console.log(`🚀 Server running on port ${env.PORT}`);
	});
};

startServer();
