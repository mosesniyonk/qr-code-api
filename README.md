<div align="center">

# ✨ QR Code API

**Create unique, beautifully styled QR codes with logos, custom colors, and modern designs.**

Generate QR codes in **PNG, JPG, and SVG** formats — high quality for print and professional use.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?logo=node.js)](https://nodejs.org)
[![Express](https://img.shields.io/badge/Express-4.x-000000?logo=express)](https://expressjs.com)
[![Tests](https://img.shields.io/badge/Tests-18%20passing-brightgreen)]()

</div>

---

## 🎯 Features

| Feature | Description |
|---------|-------------|
| 📐 **Multiple Formats** | PNG, JPG, and SVG vector output |
| 🎨 **Custom Colors** | Any hex color for foreground and background |
| 🔵 **Dot Styles** | Square, dots (circles), or rounded modules |
| 🖼️ **Logo Embedding** | Upload an image or pass base64 — centered with padding |
| 📏 **Print Quality** | Sizes from 64px to 4096px for high-res printing |
| 🔧 **Error Correction** | L / M / Q / H levels (H recommended with logos) |
| 🛡️ **Production Ready** | Rate limiting, CORS, Helmet security, RapidAPI auth |
| ⚡ **Fast** | Powered by Sharp and native QR encoding |

---

## 🚀 Quick Start

### Prerequisites

- [Node.js](https://nodejs.org) 18+ or [Bun](https://bun.sh)

### Installation

```bash
# Clone the repository
git clone https://github.com/mosesniyonk/qr-code-api.git
cd qr-code-api/api/boilerplate

# Install dependencies
bun install          # or: npm install

# Copy environment config
cp .env.example .env

# Start development server
bun run dev          # or: npm run dev
```

The API will be running at `http://localhost:3000`.

### Verify it works

```bash
curl "http://localhost:3000/health"
# → {"status":"ok","timestamp":"2026-02-28T..."}
```

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/v1/qrcode/generate` | Quick QR generation via query params |
| `POST` | `/api/v1/qrcode/generate` | Full QR generation with logo support |
| `GET` | `/api/v1/qrcode/formats` | List supported formats and options |
| `GET` | `/health` | Health check |

### Generate a QR Code (GET)

The simplest way to generate a QR code — just pass query parameters:

```bash
# Basic PNG QR code
curl "http://localhost:3000/api/v1/qrcode/generate?data=https://github.com" -o qr.png

# SVG format with custom colors
curl "http://localhost:3000/api/v1/qrcode/generate?data=hello&format=svg&foreground=%23E63946&background=%23F1FAEE" -o qr.svg

# Large JPG for print (2048px)
curl "http://localhost:3000/api/v1/qrcode/generate?data=https://example.com&format=jpg&size=2048" -o qr.jpg

# Dot style with custom margin
curl "http://localhost:3000/api/v1/qrcode/generate?data=https://example.com&dotStyle=dots&margin=2" -o qr-dots.png
```

### Generate a QR Code (POST)

Full control including logo embedding:

```bash
# JSON body with all options
curl -X POST http://localhost:3000/api/v1/qrcode/generate \
  -H "Content-Type: application/json" \
  -d '{
    "data": "https://github.com",
    "size": 1024,
    "format": "png",
    "errorCorrectionLevel": "H",
    "foreground": "#1D3557",
    "background": "#F1FAEE",
    "dotStyle": "rounded",
    "margin": 3,
    "logoSize": 0.25
  }' -o qr-styled.png

# With base64 logo
curl -X POST http://localhost:3000/api/v1/qrcode/generate \
  -H "Content-Type: application/json" \
  -d '{
    "data": "https://example.com",
    "logoBase64": "data:image/png;base64,iVBORw0KGgo...",
    "logoSize": 0.2,
    "size": 1024,
    "errorCorrectionLevel": "H"
  }' -o qr-with-logo.png

# With file upload (multipart)
curl -X POST http://localhost:3000/api/v1/qrcode/generate \
  -F "data=https://example.com" \
  -F "logo=@./my-logo.png" \
  -F "size=1024" \
  -F "format=png" \
  -o qr-uploaded-logo.png
```

---

## ⚙️ Parameters Reference

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `data` | string | *required* | Text or URL to encode in the QR code |
| `size` | number | `512` | Output size in pixels (64–4096) |
| `format` | string | `"png"` | Output format: `png`, `jpg`, or `svg` |
| `errorCorrectionLevel` | string | `"H"` | Error correction: `L` (7%), `M` (15%), `Q` (25%), `H` (30%) |
| `foreground` | string | `"#000000"` | Hex color for QR modules |
| `background` | string | `"#FFFFFF"` | Hex color for background |
| `dotStyle` | string | `"square"` | Module style: `square`, `dots`, or `rounded` |
| `margin` | number | `4` | Quiet zone in modules (0–20) |
| `logo` | file | — | Logo image file (multipart upload, max 2MB) |
| `logoBase64` | string | — | Logo as base64-encoded string |
| `logoSize` | number | `0.25` | Logo-to-QR size ratio (0.05–0.35) |

> 💡 **Tip:** When using a logo, keep `errorCorrectionLevel` at `"H"` (default) so the QR code remains scannable even with the logo covering part of it.

---

## 🎨 Style Examples

### Dot Styles

| `square` (default) | `dots` | `rounded` |
|:---:|:---:|:---:|
| Classic blocky QR | Circular dot modules | Rounded corner modules |

### Color Combinations

```bash
# Ocean theme
?foreground=%231D3557&background=%23A8DADC

# Sunset theme
?foreground=%23E63946&background=%23FFF3E0

# Dark mode
?foreground=%2300FF88&background=%23121212

# Monochrome
?foreground=%23333333&background=%23F5F5F5
```

---

## 🧪 Running Tests

```bash
cd api/boilerplate

# Run all tests
bun run test         # or: npm test

# Run with verbose output
npx jest --verbose
```

**18 tests** covering:
- ✅ Health check endpoint
- ✅ Formats listing endpoint
- ✅ PNG, JPG, SVG generation
- ✅ Custom colors, sizes, dot styles
- ✅ Logo embedding (base64)
- ✅ Input validation (missing data, invalid format/size/color)
- ✅ 404 handling

---

## 📁 Project Structure

```
qr-code-api/
├── api/boilerplate/
│   ├── src/
│   │   ├── index.js                  # Express app setup
│   │   ├── controllers/
│   │   │   └── qrcode.js             # Request handlers
│   │   ├── services/
│   │   │   └── qrService.js          # Core QR generation logic
│   │   ├── middleware/
│   │   │   ├── rapidApiAuth.js       # RapidAPI proxy auth
│   │   │   └── validateQrInput.js    # Input validation
│   │   └── routes/
│   │       └── index.js              # Route definitions
│   ├── tests/
│   │   └── qrcode.test.js            # API tests
│   ├── package.json
│   └── .env.example
├── docs/
│   └── API.md                        # Full API documentation
├── landing/
│   └── index.html                    # Landing page
└── README.md
```

---

## 🔒 Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `PORT` | No | `3000` | Server port |
| `NODE_ENV` | No | `development` | Environment mode |
| `RAPIDAPI_PROXY_SECRET` | Production | — | RapidAPI proxy secret for auth |

---

## 🤝 RapidAPI Integration

This API is designed to be sold on [RapidAPI](https://rapidapi.com). The built-in middleware validates the `X-RapidAPI-Proxy-Secret` header to ensure requests come through RapidAPI in production.

In development mode (when no secret is configured), the validation is automatically skipped.

---

## 📄 License

MIT — see [LICENSE](LICENSE) for details.

---

<div align="center">
  <strong>Built with ❤️ for developers who need beautiful QR codes</strong>
</div>
