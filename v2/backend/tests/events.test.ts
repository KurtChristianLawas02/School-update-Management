import { afterAll, beforeAll, expect, test } from "@jest/globals";
import request from "supertest";
import { randomUUID } from "crypto";
import { createApp } from "../src/app.js";
import { query } from "../src/db/pool.js";
import {
  ensureEventsSchemaPatches,
  ensureUserAuthColumns,
  resetDb,
  seedBasic,
} from "./helpers/db.js";

const app = createApp();

function toYmd(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Always in the future (event create rejects past dates). */
function futureEventDate(daysAhead = 60): string {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return toYmd(d);
}

function monthRangeYmd(ymd: string): { start: string; end: string } {
  const [y, m] = ymd.split("-").map(Number);
  const start = `${y}-${String(m).padStart(2, "0")}-01`;
  const last = new Date(y, m, 0).getDate();
  const end = `${y}-${String(m).padStart(2, "0")}-${String(last).padStart(2, "0")}`;
  return { start, end };
}

async function loginAdmin(): Promise<string> {
  const res = await request(app).post("/api/auth/login").send({
    identifier: "admin@gmail.com",
    password: "admin123",
  });
  return res.body.data.data.token as string;
}

beforeAll(async () => {
  await ensureEventsSchemaPatches();
  await ensureUserAuthColumns();
  await resetDb();
  await seedBasic();
});

afterAll(async () => {
  await resetDb();
});

test("GET /api/events/date/:date is not shadowed by /:id", async () => {
  const token = await loginAdmin();
  const res = await request(app)
    .get("/api/events/date/2025-02-15")
    .set("Authorization", `Bearer ${token}`);

  expect(res.status).toBe(200);
  expect(res.body.success).toBe(true);
  expect(Array.isArray(res.body.data.events)).toBe(true);
});

test("Events CRUD + attend + bulk delete", async () => {
  const token = await loginAdmin();
  const eventDate = futureEventDate(90);
  const cal = monthRangeYmd(eventDate);

  // Create
  const createRes = await request(app)
    .post("/api/events")
    .set("Authorization", `Bearer ${token}`)
    .send({
      title: "Test Event",
      description: "Desc",
      date: eventDate,
      time: "10:30",
      location: "Room 1",
      locationType: "auditorium",
      category: "event",
      isPublic: true,
      status: "pending",
      attendees: 0,
      color: "#3B82F6",
      imageUrl: "http://localhost:5000/uploads/test.jpg",
    });

  expect(createRes.status).toBe(201);
  const eventId = createRes.body.data.event.id as string;

  // Update
  const updateRes = await request(app)
    .put(`/api/events/${eventId}`)
    .set("Authorization", `Bearer ${token}`)
    .send({ status: "approved" });
  expect(updateRes.status).toBe(200);

  // Attend increments atomically
  const attend1 = await request(app)
    .post(`/api/events/${eventId}/attend`)
    .set("Authorization", `Bearer ${token}`);
  expect(attend1.status).toBe(200);
  expect(attend1.body.data.attendees).toBe(1);

  const attend2 = await request(app)
    .post(`/api/events/${eventId}/attend`)
    .set("Authorization", `Bearer ${token}`);
  expect(attend2.body.data.attendees).toBe(2);

  // Calendar requires params
  const calBad = await request(app).get("/api/events/calendar");
  expect(calBad.status).toBe(400);
  expect(calBad.body.success).toBe(false);

  const calOk = await request(app).get(
    `/api/events/calendar?startDate=${cal.start}&endDate=${cal.end}`,
  );
  expect(calOk.status).toBe(200);

  // Bulk delete: include a random id + created one => should delete 1
  const bulkRes = await request(app)
    .post("/api/events/bulk-delete")
    .set("Authorization", `Bearer ${token}`)
    .send({ eventIds: [eventId, randomUUID()] });
  expect(bulkRes.status).toBe(200);
  expect(bulkRes.body.data.deletedCount).toBe(1);

  // Ensure gone
  const dbCheck = await query("SELECT 1 FROM events WHERE id = $1", [eventId]);
  expect(dbCheck.rows.length).toBe(0);
});

