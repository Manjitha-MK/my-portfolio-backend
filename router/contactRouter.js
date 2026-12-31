
import express from "express";

import {
  createContactMessage,
  getContactMessages,
  markMessageAsRead,
  deleteContactMessage,
} from "../controller/contactController.js";

import adminAuth from "../middleware/adminAuth.js";

const router = express.Router();

// Public route – visitors can submit messages
router.post("/", createContactMessage);

// Admin-only routes
router.get("/messages", adminAuth, getContactMessages);

router.patch("/messages/:id/read", adminAuth, markMessageAsRead);

router.delete("/messages/:id", adminAuth, deleteContactMessage);

export default router;
