import { z } from "zod";
import { UserRole } from "./user.model";

export const createUserSchema = z.object({
	name: z.string().min(2),
	email: z.string().email(),
	password: z.string().min(6),
	role: z.enum([UserRole.MANAGER, UserRole.TEAM_LEAD, UserRole.EMPLOYEE]),
	managerId: z.string().optional(),
});
