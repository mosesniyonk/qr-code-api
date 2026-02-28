# QR Code API — Full Documentation

## Base URL

```
http://localhost:3000/api/v1
```

In production via RapidAPI, the base URL will be provided by the RapidAPI dashboard.

---

## Authentication

### Development

No authentication required. The RapidAPI proxy secret middleware is automatically skipped when `RAPIDAPI_PROXY_SECRET` is not set and `NODE_ENV` is not `production`.

### Production (RapidAPI)

All requests must include the `X-RapidAPI-Proxy-Secret` header, which is automatically added by RapidAPI when consumers call your API through the marketplace.

---

## Endpoints

### 1. Generate QR Code (GET)

Quick QR code generation using query parameters. Does not support logo upload.

```
GET /api/v1/qrcode/generate
```

#### Query Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `data` | string | ✅ Yes | — | The text or URL to encode |
| `size` | integer | No | `512` | Output dimensions in pixels (64–4096) |
| `format` | string | No | `"png"` | Output format: `png`, `jpg`, `svg` |
| `errorCorrectionLevel` | string | No | `"H"` | Error correction level: `L`, `M`, `Q`, `H` |
| `foreground` | string | No | `"#000000"` | QR module color (hex format) |
| `background` | string | No | `"#FFFFFF"` | Background color (hex format) |
| `dotStyle` | string | No | `"square"` | Module shape: `square`, `dots`, `rounded` |
| `margin` | integer | No | `4` | Quiet zone width in modules (0–20) |

#### Example Request

```bash
curl "http://localhost:3000/api/v1/qrcode/generate?data=https://github.com&format=svg&foreground=%23E63946&size=1024" \
  -o qrcode.svg
```

#### Success Response

- **Status:** `200 OK`
- **Content-Type:** `image/png`, `image/jpeg`, or `image/svg+xml`
- **Content-Disposition:** `inline; filename="qrcode.{format}"`
- **Body:** Binary image data

#### Error Responses

```json
// 400 — Missing data
{ "error": "`data` is required and must be a non-empty string." }

// 400 — Invalid format
{ "error": "`format` must be one of: png, jpg, svg." }

// 400 — Invalid size
{ "error": "`size` must be between 64 and 4096." }

// 400 — Invalid color
{ "error": "`foreground` must be a valid hex color (e.g. #FF0000)." }
```

---

### 2. Generate QR Code (POST)

Full-featured QR code generation with logo support. Accepts JSON or multipart form data.

```
POST /api/v1/qrcode/generate
```

#### JSON Body Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `data` | string | ✅ Yes | — | The text or URL to encode |
| `size` | integer | No | `512` | Output dimensions in pixels (64–4096) |
| `format` | string | No | `"png"` | Output format: `png`, `jpg`, `svg` |
| `errorCorrectionLevel` | string | No | `"H"` | Error correction level: `L`, `M`, `Q`, `H` |
| `foreground` | string | No | `"#000000"` | QR module color (hex) |
| `background` | string | No | `"#FFFFFF"` | Background color (hex) |
| `dotStyle` | string | No | `"square"` | Module shape: `square`, `dots`, `rounded` |
| `margin` | integer | No | `4` | Quiet zone width in modules (0–20) |
| `logoBase64` | string | No | — | Base64-encoded logo image (with or without data URI prefix) |
| `logoSize` | float | No | `0.25` | Logo-to-QR size ratio (0.05–0.35) |

#### Multipart Form Data Parameters

When uploading a logo as a file, use `multipart/form-data`:

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| `data` | string | ✅ Yes | — | Text or URL to encode |
| `logo` | file | No | — | Logo image file (PNG, JPG, SVG — max 2MB) |
| All other params | string | No | — | Same as JSON body params above |

#### Example: JSON with Base64 Logo

```bash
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
    "logoBase64": "data:image/png;base64,iVBORw0KGgo...",
    "logoSize": 0.2
  }' -o qr.png
```

#### Example: Multipart File Upload

```bash
curl -X POST http://localhost:3000/api/v1/qrcode/generate \
  -F "data=https://mysite.com" \
  -F "logo=@/path/to/logo.png" \
  -F "size=1024" \
  -F "format=png" \
  -F "dotStyle=dots" \
  -F "foreground=#E63946" \
  -o qr-with-logo.png
```

#### Success Response

- **Status:** `200 OK`
- **Content-Type:** `image/png`, `image/jpeg`, or `image/svg+xml`
- **Body:** Binary image data

---

### 3. List Supported Formats

Returns all supported output formats, styles, and configuration options.

```
GET /api/v1/qrcode/formats
```

#### Example Request

```bash
curl http://localhost:3000/api/v1/qrcode/formats
```

#### Response

```json
{
  "formats": ["png", "jpg", "svg"],
  "errorCorrectionLevels": ["L", "M", "Q", "H"],
  "dotStyles": ["square", "dots", "rounded"],
  "options": {
    "size": {
      "min": 64,
      "max": 4096,
      "default": 512
    },
    "margin": {
      "min": 0,
      "max": 20,
      "default": 4
    },
    "logoSize": {
      "min": 0.05,
      "max": 0.35,
      "default": 0.25,
      "description": "Ratio of logo size to QR code size"
    },
    "foreground": {
      "default": "#000000",
      "description": "Hex color for QR modules"
    },
    "background": {
      "default": "#FFFFFF",
      "description": "Hex color for background"
    }
  }
}
```

---

### 4. Health Check

```
GET /health
```

#### Response

```json
{
  "status": "ok",
  "timestamp": "2026-02-28T21:30:00.000Z"
}
```

---

## Error Correction Levels

| Level | Recovery Capacity | Best For |
|-------|-------------------|----------|
| `L` | ~7% | Maximum data density, clean environments |
| `M` | ~15% | General purpose |
| `Q` | ~25% | Industrial / outdoor use |
| `H` | ~30% | **Logo embedding** — recommended when using logos |

> When embedding a logo, always use `H` level. The logo covers part of the QR data, and high error correction ensures the code remains scannable.

---

## Rate Limiting

The API enforces rate limiting to prevent abuse:

- **Window:** 15 minutes
- **Max requests:** 100 per window
- **Headers:** Standard `RateLimit-*` headers included in responses

When the limit is exceeded:

```json
{
  "error": "Too many requests, please try again later."
}
```

---

## Integration Examples

### JavaScript (fetch)

```javascript
// Simple PNG generation
const response = await fetch(
  "http://localhost:3000/api/v1/qrcode/generate?data=https://example.com&format=png"
);
const blob = await response.blob();
const url = URL.createObjectURL(blob);
document.getElementById("qr").src = url;
```

### JavaScript (with logo)

```javascript
const response = await fetch("http://localhost:3000/api/v1/qrcode/generate", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    data: "https://example.com",
    size: 1024,
    format: "png",
    foreground: "#1D3557",
    background: "#F1FAEE",
    dotStyle: "rounded",
    logoBase64: btoa(logoImageData),
    logoSize: 0.2,
  }),
});

const blob = await response.blob();
```

### Python (requests)

```python
import requests

# GET — simple QR
response = requests.get("http://localhost:3000/api/v1/qrcode/generate", params={
    "data": "https://example.com",
    "format": "svg",
    "foreground": "#E63946",
    "size": 1024,
})

with open("qr.svg", "wb") as f:
    f.write(response.content)
```

### Python (with logo upload)

```python
import requests

with open("logo.png", "rb") as logo_file:
    response = requests.post(
        "http://localhost:3000/api/v1/qrcode/generate",
        data={
            "data": "https://example.com",
            "size": "1024",
            "format": "png",
            "dotStyle": "dots",
        },
        files={"logo": ("logo.png", logo_file, "image/png")},
    )

with open("qr.png", "wb") as f:
    f.write(response.content)
```

### cURL — Batch Generation

```bash
#!/bin/bash
URLS=("https://site1.com" "https://site2.com" "https://site3.com")

for i in "${!URLS[@]}"; do
  curl -s "http://localhost:3000/api/v1/qrcode/generate?data=${URLS[$i]}&format=png&size=1024" \
    -o "qr_${i}.png"
  echo "Generated qr_${i}.png"
done
```

---

## Format Comparison

| Format | Best For | File Size | Scalability |
|--------|----------|-----------|-------------|
| **PNG** | Web, apps, general use | Medium | Fixed resolution |
| **JPG** | Photos, backgrounds | Smallest | Fixed resolution, lossy |
| **SVG** | Print, vector graphics, scaling | Varies | **Infinite** — perfect for print |

> 💡 For print materials (business cards, posters, packaging), use **SVG** format for crisp output at any size.
