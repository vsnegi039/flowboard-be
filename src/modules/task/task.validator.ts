import { z } from "zod";

export const createTaskSchema = z.object({
	title: z.string().min(3),
	description: z.string().optional(),

	priority: z.enum(["high", "medium", "low"]),
	columnId: z.enum(["backlog", "todo", "inprogress", "review", "done"]),

	tags: z.array(z.string()).optional(),

	assigneeId: z.string().optional(),

	files: z
		.array(
			z.object({
				name: z.string(),
				url: z.string(),
				size: z.number(),
				type: z.string(),
			}),
		)
		.optional(),
});

export const updateTaskSchema = createTaskSchema.partial();

export const moveTaskSchema = z.object({
	columnId: z.enum(["backlog", "todo", "inprogress", "review", "done"]),
	order: z.number(),
});

export const reorderSchema = z.object({
	columnId: z.enum(["backlog", "todo", "inprogress", "review", "done"]),
	orderedTaskIds: z.array(z.string()),
});
