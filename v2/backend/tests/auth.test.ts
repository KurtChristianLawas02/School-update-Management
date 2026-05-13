import { afterAll, beforeAll, expect, test } from "@jest/globals";
import request from "supertest";
import { createApp } from "../src/app.js";
import { ensureUserAuthColumns, resetDb, seedBasic } from "./helpers/db.js";

const app = createApp();

beforeAll(async () => {
  await resetDb();
  await ensureUserAuthColumns();
  await seedBasic();
});

afterAll(async () => {
  await resetDb();
});

test("POST /api/auth/login returns token", async () => {
  const res = await request(app).post("/api/auth/login").send({
    identifier: "admin@gmail.com",
    password: "admin123",
  });

  expect(res.status).toBe(200);
  expect(res.body.success).toBe(true);
  expect(res.body.data.data.token).toBeTruthy();
});

test("POST /api/auth/login accepts username for organization user", async () => {
  const res = await request(app).post("/api/auth/login").send({
    identifier: "orguser",
    password: "org123",
  });

  expect(res.status).toBe(200);
  expect(res.body.success).toBe(true);
  expect(res.body.data.data.user?.username).toBe("orguser");
  expect(res.body.data.data.token).toBeTruthy();
});

