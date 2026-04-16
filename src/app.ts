import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import morgan from "morgan";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

import authRoutes from "./modules/auth/auth.routes";
import userRoutes from "./modules/user/user.routes";
import taskRoutes from "./modules/task/task.routes";
import { errorMiddleware } from "./middleware/error.middleware";
import RESPONSES_MSGS from "./utils/responses";

const app = express();

app.set("trust proxy", 1);
app.disable("x-powered-by");

app.use(
	helmet({
		contentSecurityPolicy: false,
	}),
);

app.use(
	cors({
		origin: ["http://localhost:4200", "http://13.235.8.146"],
		credentials: true,
	}),
);

app.use(
	"/api",
	rateLimit({
		windowMs: 15 * 60 * 1000,
		max: 100,
		standardHeaders: true,
		legacyHeaders: false,
		handler: (req, res) => {
			RESPONSES_MSGS.error(
				res,
				"Too many requests, please try again later.",
			);
		},
	}),
);

app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());
app.use(morgan("combined"));

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/tasks", taskRoutes);

app.get("/health", (_, res) => {
	RESPONSES_MSGS.success(res, "Server is running 🚀", null);
});

app.use(errorMiddleware);

export default app;
