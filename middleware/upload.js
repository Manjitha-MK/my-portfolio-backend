
import multer from "multer";
import path from "path";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import { cloudinary } from "../config/cloudinary.js";

// File filter
const fileFilter = (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();

    if (
        ext === ".jpg" ||
        ext === ".jpeg" ||
        ext === ".png" ||
        ext === ".webp"
    ) {
        cb(null, true);
    } else {
        cb(new Error("Only images are allowed"));
    }
};

// Cloudinary storage
const storage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
        folder: "portfolio",
        allowed_formats: ["jpg", "jpeg", "png", "webp"],
    },
});

// Multer configuration
const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
});

export default upload;
