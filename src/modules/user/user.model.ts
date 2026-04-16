// src/modules/user/user.model.ts

import mongoose, { Document, Schema } from "mongoose";

export enum UserRole {
	MANAGER = "manager",
	TEAM_LEAD = "team_lead",
	EMPLOYEE = "employee",
}

export interface IUser extends Document {
	name: string;
	email: string;
	password: string;
	role: UserRole;
	manager?: mongoose.Types.ObjectId;
	isVerified: boolean;
	otp?: string;
	otpExpiry?: Date;
	otpLastSentAt?: Date;
	refreshToken: string;
	otpRequestsCount: number;
}

const userSchema = new Schema<IUser>(
	{
		name: { type: String, required: true },
		email: { type: String, required: true, unique: true },
		password: { type: String, required: true },

		role: {
			type: String,
			enum: Object.values(UserRole),
			default: UserRole.EMPLOYEE,
		},

		manager: {
			type: Schema.Types.ObjectId,
			ref: "User",
		},

		isVerified: { type: Boolean, default: false },

		otp: String,
		otpExpiry: Date,
		otpLastSentAt: Date,
		otpRequestsCount: { type: Number, default: 1 },

		refreshToken: String,
	},
	{ timestamps: true },
);

export const UserModel = mongoose.model<IUser>("User", userSchema);
