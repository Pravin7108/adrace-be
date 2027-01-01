import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app";
import { signAccessToken, verifyAccessToken } from "../src/utils/jwt";
import { signupSchema } from "../src/validators/auth.validator";

// These tests do not need a database.
const app = createApp();

const validSignup = {
  name: "Asha Rao",
  email: "asha@example.com",
  countryCode: "+91",
  phoneNumber: "9876543210",
  companyName: "Rao Sports",
  password: "long-enough",
};

describe("app", () => {
  it("reports unavailable when the database is not connected", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(503);
    expect(res.body).toEqual({ status: "unavailable", database: "down" });
  });

  it("returns a JSON 404 for unknown routes", async () => {
    const res = await request(app).get("/api/v1/nope");
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe("NOT_FOUND");
  });

  it("returns 400 for malformed JSON", async () => {
    const res = await request(app)
      .post("/api/v1/auth/login")
      .set("Content-Type", "application/json")
      .send("{bad");
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("BAD_REQUEST");
  });

  it("only allows configured CORS origins", async () => {
    const allowed = await request(app).get("/health").set("Origin", "http://localhost:3000");
    expect(allowed.headers["access-control-allow-origin"]).toBe("http://localhost:3000");
    const denied = await request(app).get("/health").set("Origin", "https://evil.test");
    expect(denied.headers["access-control-allow-origin"]).not.toBe("https://evil.test");
  });
});

describe("auth", () => {
  it("lists the invalid fields on signup", async () => {
    const res = await request(app)
      .post("/api/v1/auth/signup")
      .send({
        name: "",
        email: "nope",
        countryCode: "91",
        phoneNumber: "98-76",
        companyName: " ",
        password: "short",
      });
    expect(res.status).toBe(400);
    const fields = res.body.error.details.map((d: { field: string }) => d.field);
    expect(fields).toEqual(Object.keys(validSignup));
  });

  it("normalizes signup input and ignores a role sent by the client", () => {
    const parsed = signupSchema.parse({
      ...validSignup,
      name: " Asha Rao ",
      email: " Asha@Example.com ",
      role: "admin",
    });
    expect(parsed).toEqual(validSignup);
  });

  it("rejects phone numbers longer than 15 digits in total", () => {
    const result = signupSchema.safeParse({ ...validSignup, phoneNumber: "98765432101234" });
    expect(result.error?.issues[0]?.path).toEqual(["phoneNumber"]);
  });

  it("rejects a malformed device ID", async () => {
    const res = await request(app)
      .post("/api/v1/auth/signup")
      .set("X-Device-Id", "not-a-uuid")
      .send(validSignup);
    expect(res.status).toBe(400);
  });

  it("rejects missing and invalid tokens", async () => {
    expect((await request(app).get("/api/v1/auth/me")).status).toBe(401);
    expect((await request(app).get("/api/v1/auth/devices")).status).toBe(401);
    expect((await request(app).post("/api/v1/auth/logout")).status).toBe(401);
    expect((await request(app).post("/api/v1/auth/logout-all")).status).toBe(401);
    const res = await request(app).get("/api/v1/auth/me").set("Authorization", "Bearer junk");
    expect(res.status).toBe(401);
  });

  it("round-trips a signed token", () => {
    const payload = { userId: "user-1", sessionId: "session-1" };
    expect(verifyAccessToken(signAccessToken(payload))).toEqual(payload);
  });
});
