import { Router } from "express";
import { AuthController } from "./auth.controller";
import { validate } from "../../middleware/validate.middleware";
import { registerSchema, verifyOtpSchema, loginSchema } from "./auth.validator";
import { authMiddleware } from "../../middleware/auth.middleware";

const router = Router();

/* PUBLIC */
router.post("/register", validate(registerSchema), AuthController.register);
router.post("/verify", validate(verifyOtpSchema), AuthController.verifyOtp);
router.post("/login", validate(loginSchema), AuthController.login);
router.post("/refresh", AuthController.refresh);
router.get("/check-email", AuthController.checkEmail);

/* PROTECTED */
router.post("/logout", authMiddleware, AuthController.logout);

export default router;
