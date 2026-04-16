import mongoose from "mongoose";
import { env } from "./env";

import { seedData } from "../seed/example";

export const connectDB = async () => {
	try {
		await mongoose.connect(env.MONGO_URI);
		await seedData();

		console.log("✅ MongoDB connected successfully");
	} catch (error) {
		console.error("❌ MongoDB connection failed", error);
		process.exit(1);
	}
};
