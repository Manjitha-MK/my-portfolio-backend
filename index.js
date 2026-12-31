
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

import projectRouter from "./router/projectRouter.js";
import contactRouter from "./router/contactRouter.js";
import adminRouter from "./router/adminRouter.js";

dotenv.config();

const app = express();

// Middleware
app.use(cors({
  origin: [
    "http://localhost:5173",
    "https://my-portfolio-zeta-neon-80.vercel.app"
  ],
  credentials: true
}));

app.use(express.json());

// Health check
app.get("/", (req, res) => {
  res.status(200).json({
    message: "Portfolio Backend API is running!"
  });
});

// API routes
app.use("/api/projects", projectRouter);
app.use("/api/contact", contactRouter);
app.use("/api/admin", adminRouter);

// Error handling
app.use((err, req, res, next) => {
  console.error("SERVER ERROR:", err);

  res.status(err.status || err.statusCode || 500).json({
    message: err.message || "Something went wrong"
  });
});

// Database connection and server startup
const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("Database Connected");

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Database connection failed:", error);
    process.exit(1);
  });
