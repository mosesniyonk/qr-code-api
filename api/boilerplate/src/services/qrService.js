const QRCode = require("qrcode");
const sharp = require("sharp");

const SUPPORTED_FORMATS = ["png", "jpg", "svg"];
const ERROR_LEVELS = ["L", "M", "Q", "H"];
const DOT_STYLES = ["square", "dots", "rounded"];

const MAX_SIZE = 4096;
const MIN_SIZE = 64;
const DEFAULT_SIZE = 512;
const DEFAULT_MARGIN = 4;
const DEFAULT_ERROR_LEVEL = "H";
const DEFAULT_LOGO_RATIO = 0.25;
const MAX_LOGO_RATIO = 0.35;

/**
 * Generate a styled QR code as a Buffer or SVG string.
 *
 * @param {object} options
 * @param {string} options.data          — text / URL to encode
 * @param {number} [options.size=512]    — output width & height in px
 * @param {string} [options.format=png]  — png | jpg | svg
 * @param {string} [options.errorCorrectionLevel=H]
 * @param {string} [options.foreground=#000000]
 * @param {string} [options.background=#FFFFFF]
 * @param {string} [options.dotStyle=square]
 * @param {number} [options.margin=4]
 * @param {Buffer|null} [options.logo]   — logo image buffer
 * @param {number} [options.logoSize=0.25]
 * @returns {Promise<{buffer: Buffer, contentType: string}>}
 */
async function generate(options) {
  const {
    data,
    size = DEFAULT_SIZE,
    format = "png",
    errorCorrectionLevel = DEFAULT_ERROR_LEVEL,
    foreground = "#000000",
    background = "#FFFFFF",
    dotStyle = "square",
    margin = DEFAULT_MARGIN,
    logo = null,
    logoSize = DEFAULT_LOGO_RATIO,
  } = options;

  if (format === "svg") {
    return generateSvg({
      data,
      size,
      errorCorrectionLevel,
      foreground,
      background,
      margin,
      logo,
      logoSize,
    });
  }

  return generateRaster({
    data,
    size,
    format,
    errorCorrectionLevel,
    foreground,
    background,
    dotStyle,
    margin,
    logo,
    logoSize,
  });
}

// ── SVG Generation ────────────────────────────────────────────────────────────

async function generateSvg(opts) {
  const {
    data,
    size,
    errorCorrectionLevel,
    foreground,
    background,
    margin,
    logo,
    logoSize,
  } = opts;

  let svg = await QRCode.toString(data, {
    type: "svg",
    errorCorrectionLevel,
    color: { dark: foreground, light: background },
    margin,
    width: size,
  });

  if (logo) {
    const logoSizePx = Math.round(size * logoSize);
    const logoOffset = Math.round((size - logoSizePx) / 2);
    const logoPng = await sharp(logo)
      .resize(logoSizePx, logoSizePx, {
        fit: "contain",
        background: { r: 255, g: 255, b: 255, alpha: 0 },
      })
      .png()
      .toBuffer();
    const logoBase64 = logoPng.toString("base64");

    const padding = Math.round(logoSizePx * 0.08);
    const logoInsert = `
      <rect x="${logoOffset - padding}" y="${logoOffset - padding}" 
            width="${logoSizePx + padding * 2}" height="${logoSizePx + padding * 2}" 
            rx="${Math.round(logoSizePx * 0.08)}" fill="${background}" />
      <image x="${logoOffset}" y="${logoOffset}" 
             width="${logoSizePx}" height="${logoSizePx}" 
             href="data:image/png;base64,${logoBase64}" />`;

    svg = svg.replace("</svg>", `${logoInsert}\n</svg>`);
  }

  return {
    buffer: Buffer.from(svg, "utf-8"),
    contentType: "image/svg+xml",
  };
}

// ── Raster (PNG / JPG) Generation ─────────────────────────────────────────────

async function generateRaster(opts) {
  const {
    data,
    size,
    format,
    errorCorrectionLevel,
    foreground,
    background,
    dotStyle,
    margin,
    logo,
    logoSize,
  } = opts;

  // Generate base QR as PNG buffer
  const qrBuffer = await QRCode.toBuffer(data, {
    type: "png",
    errorCorrectionLevel,
    color: { dark: foreground, light: background },
    margin,
    width: size,
    rendererOpts: { quality: 1 },
  });

  let image = sharp(qrBuffer);

  // Apply dot style post-processing
  if (dotStyle === "dots" || dotStyle === "rounded") {
    image = await applyDotStyle(image, size, dotStyle, foreground, background);
  }

  // Composite logo in center
  if (logo) {
    image = await compositeLogo(image, logo, size, logoSize, background);
  }

  // Convert to target format
  if (format === "jpg") {
    const buffer = await image
      .flatten({ background })
      .jpeg({ quality: 95 })
      .toBuffer();
    return { buffer, contentType: "image/jpeg" };
  }

  const buffer = await image.png({ compressionLevel: 6 }).toBuffer();
  return { buffer, contentType: "image/png" };
}

// ── Logo Compositing ──────────────────────────────────────────────────────────

async function compositeLogo(
  baseImage,
  logoBuffer,
  size,
  logoRatio,
  background
) {
  const logoSizePx = Math.round(size * logoRatio);
  const padding = Math.round(logoSizePx * 0.1);
  const totalSize = logoSizePx + padding * 2;
  const offset = Math.round((size - totalSize) / 2);

  const resizedLogo = await sharp(logoBuffer)
    .resize(logoSizePx, logoSizePx, {
      fit: "contain",
      background: { r: 255, g: 255, b: 255, alpha: 0 },
    })
    .png()
    .toBuffer();

  // White background rounded rect behind logo
  const bgRect = Buffer.from(
    `<svg width="${totalSize}" height="${totalSize}">
      <rect width="${totalSize}" height="${totalSize}" rx="${Math.round(totalSize * 0.1)}" 
            fill="${background}" />
    </svg>`
  );

  const base = await baseImage.toBuffer();

  return sharp(base).composite([
    { input: bgRect, top: offset, left: offset },
    { input: resizedLogo, top: offset + padding, left: offset + padding },
  ]);
}

// ── Dot Style Processing ──────────────────────────────────────────────────────

async function applyDotStyle(image, size, style, foreground, background) {
  const { data: rawData, info } = await image
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;
  const moduleSize = Math.max(1, Math.floor(width / 50));
  const radius = style === "dots" ? moduleSize / 2 : moduleSize / 4;

  let shapes = "";
  const step = moduleSize;

  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      const idx = (y * width + x) * channels;
      const r = rawData[idx];
      const g = rawData[idx + 1];
      const b = rawData[idx + 2];

      const brightness = (r + g + b) / 3;
      if (brightness < 128) {
        if (style === "dots") {
          const cx = x + step / 2;
          const cy = y + step / 2;
          shapes += `<circle cx="${cx}" cy="${cy}" r="${radius}" fill="${foreground}" />`;
        } else {
          shapes += `<rect x="${x + 1}" y="${y + 1}" width="${step - 2}" height="${step - 2}" rx="${radius}" fill="${foreground}" />`;
        }
      }
    }
  }

  const svgOverlay = Buffer.from(
    `<svg width="${width}" height="${height}">
      <rect width="${width}" height="${height}" fill="${background}" />
      ${shapes}
    </svg>`
  );

  return sharp(svgOverlay).resize(size, size);
}

module.exports = {
  generate,
  SUPPORTED_FORMATS,
  ERROR_LEVELS,
  DOT_STYLES,
  MAX_SIZE,
  MIN_SIZE,
  DEFAULT_SIZE,
  DEFAULT_MARGIN,
  DEFAULT_ERROR_LEVEL,
  DEFAULT_LOGO_RATIO,
  MAX_LOGO_RATIO,
};
