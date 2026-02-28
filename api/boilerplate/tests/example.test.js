const request = require("supertest");
const app = require("../src/index");

// Bypass proxy secret in tests
process.env.NODE_ENV = "test";
process.env.RAPIDAPI_PROXY_SECRET = "";

describe("GET /health", () => {
  it("returns 200 with status ok", async () => {
    const res = await request(app).get("/health");
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe("ok");
  });
});

describe("GET /api/v1/example", () => {
  it("returns a list of items", async () => {
    const res = await request(app).get("/api/v1/example");
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });
});

describe("GET /api/v1/example/:id", () => {
  it("returns a single item", async () => {
    const res = await request(app).get("/api/v1/example/1");
    expect(res.statusCode).toBe(200);
    expect(res.body.data.id).toBe(1);
  });

  it("returns 404 for unknown id", async () => {
    const res = await request(app).get("/api/v1/example/9999");
    expect(res.statusCode).toBe(404);
  });
});

describe("POST /api/v1/example", () => {
  it("creates a new item", async () => {
    const res = await request(app)
      .post("/api/v1/example")
      .send({ name: "Test Item", description: "Created in test" });
    expect(res.statusCode).toBe(201);
    expect(res.body.data.name).toBe("Test Item");
  });

  it("returns 400 when name is missing", async () => {
    const res = await request(app).post("/api/v1/example").send({});
    expect(res.statusCode).toBe(400);
  });
});
