import multer from "multer";
import cloudinary from "../config/cloudinary.js";

const multerUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB per file
  fileFilter: (req, file, cb) => {
    const ok = ["image/jpeg", "image/png", "image/webp"].includes(file.mimetype);
    cb(ok ? null : new Error("Only jpg, png, webp images allowed"), ok);
  },
});

const uploadBuffer = (buffer) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "portfolio-projects" },
      (error, result) => (error ? reject(error) : resolve(result))
    );
    stream.end(buffer);
  });

// Uploads every file to Cloudinary and sets file.path / file.filename.
// Handles both upload.array (req.files is an array)
// and upload.fields (req.files is an object of arrays).
const sendToCloudinary = async (req, res, next) => {
  try {
    const files = Array.isArray(req.files)
      ? req.files
      : Object.values(req.files || {}).flat();

    for (const file of files) {
      const result = await uploadBuffer(file.buffer);
      file.path = result.secure_url;
      file.filename = result.public_id;
    }
    next();
  } catch (error) {
    next(new Error(error?.message || String(error)));
  }
};

const upload = {
  array: (field, max) => [multerUpload.array(field, max), sendToCloudinary],
  fields: (fieldsConfig) => [multerUpload.fields(fieldsConfig), sendToCloudinary],
  single: (field) => [multerUpload.single(field), sendToCloudinary],
};

export default upload;