import mongoose, { Document, Schema } from "mongoose";

export interface ITask extends Document {
	title: string;
	description?: string;
	columnId: string;
	priority: "high" | "medium" | "low";

	createdBy: mongoose.Types.ObjectId;
	assignedTo: mongoose.Types.ObjectId;

	files: Array<{
		name: string;
		url: string;
		size: number;
		type: string;
	}>;
	tags: string[];
	order: number;
}

const TaskSchema = new Schema(
	{
		title: { type: String, required: true },
		description: { type: String },

		priority: {
			type: String,
			enum: ["high", "medium", "low"],
		},

		columnId: {
			type: String,
			enum: ["backlog", "todo", "inprogress", "review", "done"],
		},

		tags: { type: [String], default: [] },

		assignedTo: { type: mongoose.Types.ObjectId, ref: "User" },
		createdBy: { type: mongoose.Types.ObjectId, ref: "User" },

		files: [
			{
				name: String,
				url: String,
				size: Number,
				type: String,
			},
		],

		order: { type: Number, default: 0 },
	},
	{ timestamps: true },
);

export const TaskModel = mongoose.model<ITask>("Task", TaskSchema);
