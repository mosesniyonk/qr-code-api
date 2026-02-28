const {
  SUPPORTED_FORMATS,
  ERROR_LEVELS,
  DOT_STYLES,
  MAX_SIZE,
  MIN_SIZE,
} = require("../services/qrService");

const HEX_COLOR_RE = /^#[0-9A-Fa-f]{6}$/;

/**
 * Validate QR code generation request body / query params.
 */
function validateQrInput(req, res, next) {
  const params = { ...req.query, ...req.body };

  // data is required
  if (!params.data || typeof params.data !== "string" || !params.data.trim()) {
    return res
      .status(400)
      .json({ error: "`data` is required and must be a non-empty string." });
  }

  // size
  if (params.size !== undefined) {
    const size = Number(params.size);
    if (isNaN(size) || size < MIN_SIZE || size > MAX_SIZE) {
      return res.status(400).json({
        error: `\`size\` must be between ${MIN_SIZE} and ${MAX_SIZE}.`,
      });
    }
  }

  // format
  if (params.format && !SUPPORTED_FORMATS.includes(params.format)) {
    return res.status(400).json({
      error: `\`format\` must be one of: ${SUPPORTED_FORMATS.join(", ")}.`,
    });
  }

  // errorCorrectionLevel
  if (
    params.errorCorrectionLevel &&
    !ERROR_LEVELS.includes(params.errorCorrectionLevel)
  ) {
    return res.status(400).json({
      error: `\`errorCorrectionLevel\` must be one of: ${ERROR_LEVELS.join(", ")}.`,
    });
  }

  // colors
  if (params.foreground && !HEX_COLOR_RE.test(params.foreground)) {
    return res.status(400).json({
      error: "`foreground` must be a valid hex color (e.g. #FF0000).",
    });
  }
  if (params.background && !HEX_COLOR_RE.test(params.background)) {
    return res.status(400).json({
      error: "`background` must be a valid hex color (e.g. #FFFFFF).",
    });
  }

  // dotStyle
  if (params.dotStyle && !DOT_STYLES.includes(params.dotStyle)) {
    return res.status(400).json({
      error: `\`dotStyle\` must be one of: ${DOT_STYLES.join(", ")}.`,
    });
  }

  // margin
  if (params.margin !== undefined) {
    const margin = Number(params.margin);
    if (isNaN(margin) || margin < 0 || margin > 20) {
      return res
        .status(400)
        .json({ error: "`margin` must be between 0 and 20." });
    }
  }

  // logoSize
  if (params.logoSize !== undefined) {
    const logoSize = Number(params.logoSize);
    if (isNaN(logoSize) || logoSize < 0.05 || logoSize > 0.35) {
      return res
        .status(400)
        .json({ error: "`logoSize` must be between 0.05 and 0.35." });
    }
  }

  next();
}

module.exports = { validateQrInput };
