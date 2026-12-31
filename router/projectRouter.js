
import express from "express";

import {
  createProject,
  deleteProject,
  getFeaturedProjects,
  getProject,
  getProjectById,
  updateProject,
} from "../controller/projectController.js";

import upload from "../middleware/upload.js";
import adminAuth from "../middleware/adminAuth.js";

const projectRouter = express.Router();

// PUBLIC ROUTES
projectRouter.get("/featured", getFeaturedProjects);
projectRouter.get("/", getProject);
projectRouter.get("/:projectId", getProjectById);

// PROTECTED ADMIN ROUTES
projectRouter.post(
  "/",
  adminAuth,
  upload.array("images", 5),
  createProject
);

projectRouter.put(
  "/:projectId",
  adminAuth,
  upload.array("newImages", 5),
  updateProject
);

projectRouter.delete(
  "/:projectId",
  adminAuth,
  deleteProject
);

export default projectRouter;
