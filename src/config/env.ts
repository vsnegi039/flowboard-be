import dotenv from "dotenv";

dotenv.config();

const requiredEnvVars = [
	"MONGO_URI",
	"JWT_SECRET",
	"JWT_REFRESH_SECRET",
	"SENDGRID_API_KEY",
	"FROM_EMAIL",
];

requiredEnvVars.forEach(key => {
	if (!process.env[key]) {
		throw new Error(`❌ Missing environment variable: ${key}`);
	}
});

export const env = {
	PORT: Number(process.env.PORT) || 3000,
	MONGO_URI: process.env.MONGO_URI as string,
	JWT_SECRET: process.env.JWT_SECRET as string,
	JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET as string,
	NODE_ENV: process.env.NODE_ENV || "development",
	sendgridApiKey: process.env.SENDGRID_API_KEY || "",
	fromEmail: process.env.FROM_EMAIL || "",
	otpExpiryMinutes: Number(process.env.OTP_EXPIRY_MINUTES) || 2,
};
