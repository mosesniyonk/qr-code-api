const request = require("supertest");
const path = require("path");
const fs = require("fs");

// Bypass proxy secret in tests
process.env.NODE_ENV = "test";
process.env.RAPIDAPI_PROXY_SECRET = "";

const app = require("../src/index");

describe("GET /health", () => {
  it("returns 200 with status ok", async () => {
    const res = await request(app).get("/health");
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe("ok");
  });
});

describe("GET /api/v1/qrcode/formats", () => {
  it("returns supported formats and options", async () => {
    const res = await request(app).get("/api/v1/qrcode/formats");
    expect(res.statusCode).toBe(200);
    expect(res.body.formats).toEqual(["png", "jpg", "svg"]);
    expect(res.body.errorCorrectionLevels).toEqual(["L", "M", "Q", "H"]);
    expect(res.body.dotStyles).toEqual(["square", "dots", "rounded"]);
    expect(res.body.options).toBeDefined();
    expect(res.body.options.size.max).toBe(4096);
  });
});

describe("GET /api/v1/qrcode/generate", () => {
  it("generates a PNG QR code via query params", async () => {
    const res = await request(app)
      .get("/api/v1/qrcode/generate")
      .query({ data: "https://github.com" });
    expect(res.statusCode).toBe(200);
    expect(res.headers["content-type"]).toBe("image/png");
    expect(res.body).toBeInstanceOf(Buffer);
    expect(res.body.length).toBeGreaterThan(100);
  });

  it("generates an SVG QR code", async () => {
    const res = await request(app)
      .get("/api/v1/qrcode/generate")
      .query({ data: "https://github.com", format: "svg" });
    expect(res.statusCode).toBe(200);
    expect(res.headers["content-type"]).toBe("image/svg+xml");
    const svgText = res.body.toString("utf-8");
    expect(svgText).toContain("<svg");
  });

  it("generates a JPG QR code", async () => {
    const res = await request(app)
      .get("/api/v1/qrcode/generate")
      .query({ data: "https://github.com", format: "jpg" });
    expect(res.statusCode).toBe(200);
    expect(res.headers["content-type"]).toBe("image/jpeg");
  });

  it("supports custom colors", async () => {
    const res = await request(app)
      .get("/api/v1/qrcode/generate")
      .query({
        data: "test",
        foreground: "#FF0000",
        background: "#00FF00",
      });
    expect(res.statusCode).toBe(200);
    expect(res.headers["content-type"]).toBe("image/png");
  });

  it("supports custom size", async () => {
    const res = await request(app)
      .get("/api/v1/qrcode/generate")
      .query({ data: "test", size: "256" });
    expect(res.statusCode).toBe(200);
  });

  it("returns 400 when data is missing", async () => {
    const res = await request(app).get("/api/v1/qrcode/generate");
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toMatch(/data/i);
  });

  it("returns 400 for invalid format", async () => {
    const res = await request(app)
      .get("/api/v1/qrcode/generate")
      .query({ data: "test", format: "bmp" });
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toMatch(/format/i);
  });

  it("returns 400 for invalid size", async () => {
    const res = await request(app)
      .get("/api/v1/qrcode/generate")
      .query({ data: "test", size: "10" });
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toMatch(/size/i);
  });

  it("returns 400 for invalid color", async () => {
    const res = await request(app)
      .get("/api/v1/qrcode/generate")
      .query({ data: "test", foreground: "red" });
    expect(res.statusCode).toBe(400);
    expect(res.body.error).toMatch(/foreground/i);
  });
});

describe("POST /api/v1/qrcode/generate", () => {
  it("generates a PNG QR code from JSON body", async () => {
    const res = await request(app)
      .post("/api/v1/qrcode/generate")
      .send({ data: "https://example.com", size: 300 });
    expect(res.statusCode).toBe(200);
    expect(res.headers["content-type"]).toBe("image/png");
  });

  it("generates an SVG with custom error correction", async () => {
    const res = await request(app)
      .post("/api/v1/qrcode/generate")
      .send({ data: "test", format: "svg", errorCorrectionLevel: "L" });
    expect(res.statusCode).toBe(200);
    expect(res.headers["content-type"]).toBe("image/svg+xml");
  });

  it("generates with dot style", async () => {
    const res = await request(app)
      .post("/api/v1/qrcode/generate")
      .send({ data: "test", dotStyle: "dots", size: 256 });
    expect(res.statusCode).toBe(200);
    expect(res.headers["content-type"]).toBe("image/png");
  });

  it("generates with rounded style", async () => {
    const res = await request(app)
      .post("/api/v1/qrcode/generate")
      .send({ data: "test", dotStyle: "rounded", size: 256 });
    expect(res.statusCode).toBe(200);
  });

  it("supports base64 logo", async () => {
    // 1x1 red pixel PNG as base64
    const tinyPng =
      "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==";
    const res = await request(app)
      .post("/api/v1/qrcode/generate")
      .send({
        data: "https://example.com",
        logoBase64: tinyPng,
        logoSize: 0.2,
        size: 512,
      });
    expect(res.statusCode).toBe(200);
    expect(res.headers["content-type"]).toBe("image/png");
  });

  it("returns 400 when data is missing", async () => {
    const res = await request(app).post("/api/v1/qrcode/generate").send({});
    expect(res.statusCode).toBe(400);
  });
});

describe("404 handling", () => {
  it("returns 404 for unknown route", async () => {
    const res = await request(app).get("/api/v1/unknown");
    expect(res.statusCode).toBe(404);
  });
});
