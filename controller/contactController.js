import ContactMessage from "../models/ContactMessage.js";
import nodemailer from "nodemailer";

// Gmail transporter
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// CREATE MESSAGE
export const createContactMessage = async (req, res) => {
  try {
    const { name, email, message } = req.body;

    // Validate required fields
    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof message !== "string"
    ) {
      return res.status(400).json({
        message: "Invalid form data",
      });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanMessage = message.trim();

    if (!cleanName || !cleanEmail || !cleanMessage) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    if (
      cleanName.length > 100 ||
      cleanEmail.length > 254 ||
      cleanMessage.length > 3000
    ) {
      return res.status(400).json({
        message: "Input exceeds the allowed length",
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(cleanEmail)) {
      return res.status(400).json({
        message: "Invalid email address",
      });
    }

    // 1. Save message in MongoDB
    const newMessage = await ContactMessage.create({
      name: cleanName,
      email: cleanEmail,
      message: cleanMessage,
    });

    // 2. Send email notification
    // 2. Send email notification
    let emailSent = false;

    try {
      if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        throw new Error("EMAIL_USER or EMAIL_PASS is missing");
      }

      await transporter.sendMail({
        from: `"Portfolio Contact" <${process.env.EMAIL_USER}>`,
        to: process.env.EMAIL_USER,
        replyTo: cleanEmail,
        subject: `New Portfolio Message from ${cleanName}`,
        text: `
Name: ${cleanName}
Email: ${cleanEmail}

Message:
${cleanMessage}
    `,
      });

      emailSent = true;
      console.log("Contact email sent successfully");
    } catch (emailError) {
      console.error("Email notification failed:", emailError.message);
    }

    // 3. Return success
    return res.status(201).json({
      message: "Your message was received successfully",
      emailSent,
    });
  } catch (error) {
    console.error("Contact message error:", error);

    return res.status(500).json({
      message: "Unable to submit your message",
    });
  }
};

// GET ALL MESSAGES (ADMIN ONLY)
export const getContactMessages = async (req, res) => {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 });

    return res.status(200).json({
      count: messages.length,
      messages,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Failed to fetch messages",
    });
  }
};

// MARK MESSAGE AS READ (ADMIN ONLY)
export const markMessageAsRead = async (req, res) => {
  try {
    const message = await ContactMessage.findByIdAndUpdate(
      req.params.id,
      { isRead: true },
      { new: true, runValidators: true },
    );

    if (!message) {
      return res.status(404).json({
        message: "Message not found",
      });
    }

    return res.status(200).json({
      message: "Message marked as read",
      data: message,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Failed to update message",
    });
  }
};

// DELETE MESSAGE (ADMIN ONLY)
export const deleteContactMessage = async (req, res) => {
  try {
    const message = await ContactMessage.findByIdAndDelete(req.params.id);

    if (!message) {
      return res.status(404).json({
        message: "Message not found",
      });
    }

    return res.status(200).json({
      message: "Message deleted successfully",
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Failed to delete message",
    });
  }
};
