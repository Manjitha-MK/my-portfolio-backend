
import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import Admin from "../models/Admin.js";

dotenv.config();

const createAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const email = process.env.ADMIN_EMAIL;
        const password = process.env.ADMIN_PASSWORD;

        if (!email || !password) {
            throw new Error("Admin credentials are missing");
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        await Admin.findOneAndUpdate(
            { email: email.toLowerCase().trim() },
            {
                email: email.toLowerCase().trim(),
                password: hashedPassword,
                role: "admin"
            },
            { upsert: true, new: true, runValidators: true }
        );

        console.log("Admin account created successfully");

    } catch (error) {
        console.error("Admin creation failed:", error);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

createAdmin();
