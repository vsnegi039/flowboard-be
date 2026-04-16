import { Router } from "express";
import { UserController } from "./user.controller";
import { authMiddleware } from "../../middleware/auth.middleware";
import { authorizationGuard } from "../../middleware/role.middleware";
import { UserRole } from "./user.model";
import { validate } from "../../middleware/validate.middleware";
import { createUserSchema } from "./user.validator";

const router = Router();

router.use(authMiddleware);

router.get("/", UserController.getUsers);
router.get("/team", UserController.getTeam);
router.get("/supervisors", UserController.getSupervisors);
router.get("/:id", UserController.getSingleUser);

router.post(
	"/",
	authorizationGuard([UserRole.MANAGER, UserRole.TEAM_LEAD]),
	validate(createUserSchema),
	UserController.createUser,
);

export default router;
