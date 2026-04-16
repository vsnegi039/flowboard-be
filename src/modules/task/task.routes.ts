import { Router } from "express";
import { TaskController } from "./task.controller";
import { validate } from "../../middleware/validate.middleware";
import {
	createTaskSchema,
	updateTaskSchema,
	moveTaskSchema,
	reorderSchema,
} from "./task.validator";
import { authMiddleware } from "../../middleware/auth.middleware";

const router = Router();

router.use(authMiddleware);

/* CRUD */
router.post("/", validate(createTaskSchema), TaskController.create);
router.get("/board", TaskController.getBoard);
router.get("/:id", TaskController.getOne);
router.patch("/:id", validate(updateTaskSchema), TaskController.update);
router.delete("/:id", TaskController.delete);

/* Drag & Drop */
router.patch("/:id/move", validate(moveTaskSchema), TaskController.move);
router.patch("/reorder", validate(reorderSchema), TaskController.reorder);

export default router;
