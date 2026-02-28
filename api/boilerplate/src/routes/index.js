const express = require("express");
const multer = require("multer");
const router = express.Router();

const qrController = require("../controllers/qrcode");
const { validateQrInput } = require("../middleware/validateQrInput");

// Multer for logo file uploads (max 2 MB, images only)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed for logo."), false);
    }
  },
});

// QR code generation
router.get("/qrcode/generate", validateQrInput, qrController.generateGet);
router.post(
  "/qrcode/generate",
  upload.single("logo"),
  validateQrInput,
  qrController.generatePost
);

// Supported formats & options
router.get("/qrcode/formats", qrController.getFormats);

module.exports = router;
