const qrService = require("../services/qrService");

/**
 * POST /api/v1/qrcode/generate
 * Generate a QR code from JSON body (or multipart with logo file).
 */
async function generatePost(req, res, next) {
  try {
    const {
      data,
      size,
      format,
      errorCorrectionLevel,
      foreground,
      background,
      dotStyle,
      margin,
      logoSize,
      logoBase64,
    } = req.body;

    let logo = null;

    // Logo from file upload (multer)
    if (req.file) {
      logo = req.file.buffer;
    }
    // Logo from base64 string in body
    else if (logoBase64) {
      const base64Data = logoBase64.replace(/^data:image\/\w+;base64,/, "");
      logo = Buffer.from(base64Data, "base64");
    }

    const result = await qrService.generate({
      data,
      size: size ? Number(size) : undefined,
      format,
      errorCorrectionLevel,
      foreground,
      background,
      dotStyle,
      margin: margin !== undefined ? Number(margin) : undefined,
      logo,
      logoSize: logoSize ? Number(logoSize) : undefined,
    });

    // Set filename for download
    const ext = format || "png";
    res.set({
      "Content-Type": result.contentType,
      "Content-Disposition": `inline; filename="qrcode.${ext}"`,
      "Content-Length": result.buffer.length,
    });

    res.status(200).send(result.buffer);
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/v1/qrcode/generate
 * Quick QR generation via query params (no logo support).
 */
async function generateGet(req, res, next) {
  try {
    const {
      data,
      size,
      format,
      errorCorrectionLevel,
      foreground,
      background,
      dotStyle,
      margin,
    } = req.query;

    const result = await qrService.generate({
      data,
      size: size ? Number(size) : undefined,
      format,
      errorCorrectionLevel,
      foreground,
      background,
      dotStyle,
      margin: margin !== undefined ? Number(margin) : undefined,
    });

    const ext = format || "png";
    res.set({
      "Content-Type": result.contentType,
      "Content-Disposition": `inline; filename="qrcode.${ext}"`,
      "Content-Length": result.buffer.length,
    });

    res.status(200).send(result.buffer);
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/v1/qrcode/formats
 * List all supported formats, styles, and options.
 */
async function getFormats(req, res) {
  res.status(200).json({
    formats: qrService.SUPPORTED_FORMATS,
    errorCorrectionLevels: qrService.ERROR_LEVELS,
    dotStyles: qrService.DOT_STYLES,
    options: {
      size: {
        min: qrService.MIN_SIZE,
        max: qrService.MAX_SIZE,
        default: qrService.DEFAULT_SIZE,
      },
      margin: { min: 0, max: 20, default: qrService.DEFAULT_MARGIN },
      logoSize: {
        min: 0.05,
        max: qrService.MAX_LOGO_RATIO,
        default: qrService.DEFAULT_LOGO_RATIO,
        description: "Ratio of logo size to QR code size",
      },
      foreground: { default: "#000000", description: "Hex color for QR modules" },
      background: { default: "#FFFFFF", description: "Hex color for background" },
    },
  });
}

module.exports = { generatePost, generateGet, getFormats };
