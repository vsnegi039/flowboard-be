// src/app.ts

import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import morgan from "morgan";

import authRoutes from "./modules/auth/auth.routes";
import { errorMiddleware } from "./middleware/error.middleware";
import userRoutes from "./modules/user/user.routes";
import taskRoutes from "./modules/task/task.routes";
import RESPONSES_MSGS from "./utils/responses";
import { TaskModel } from "./modules/task/task.model";

const app = express();

// Middlewares
app.use(cors({ credentials: true, origin: true }));
app.use(express.json());
app.use(cookieParser());
app.use(morgan("dev"));

// Routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/tasks", taskRoutes);

// Health check
app.get("/health", (_, res) => {
	RESPONSES_MSGS.success(res, "Server is running 🚀", null);
});

// Error handler (last)
app.use(errorMiddleware);

export default app;
