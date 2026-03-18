// Integration tests for Ticket API endpoints
// Uses supertest + in-memory SQLite — no real DB or AI calls

import request from "supertest";
import app from "../src/app";
import { resetDb } from "../src/core/database";
import { setGroqClient } from "../src/services/aiService";

// Mock Groq client globally to prevent real API calls and speed up tests
jest.mock("groq-sdk");

beforeEach(() => {
  // Reset DB to :memory: before each test for clean state
  process.env.DB_PATH = ":memory:";
  resetDb();
  // Prevent AI service from trying to use real Groq
  setGroqClient(null);
});

afterAll(() => {
  setGroqClient(null);
});

// ─── Test 1: POST /api/tickets — valid payload ─────────────────────────────
describe("POST /api/tickets", () => {
  it("creates a ticket and returns 201 with correct shape", async () => {
    const payload = {
      title: "VPN not connecting",
      description: "I cannot connect to the company VPN from home.",
      category: "Network",
    };

    const res = await request(app).post("/api/tickets").send(payload);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);

    const ticket = res.body.data;
    expect(ticket.id).toBeDefined();
    expect(ticket.title).toBe(payload.title);
    expect(ticket.description).toBe(payload.description);
    expect(ticket.category).toBe(payload.category);
    expect(ticket.status).toBe("new");
    expect(ticket.aiReplyStatus).toBe("pending");
    expect(ticket.aiReply).toBeNull();
    expect(ticket.createdAt).toBeDefined();
  });

  // ─── Test 2: POST /api/tickets — missing required fields ────────────────
  it("returns 400 when title is missing", async () => {
    const res = await request(app).post("/api/tickets").send({
      description: "Some description",
      category: "Software",
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toMatch(/title/i);
  });

  it("returns 400 when category is invalid", async () => {
    const res = await request(app).post("/api/tickets").send({
      title: "Test ticket",
      description: "Some description",
      category: "InvalidCategory",
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toMatch(/category/i);
  });
});

// ─── Test 3: GET /api/tickets ─────────────────────────────────────────────
describe("GET /api/tickets", () => {
  it("returns an empty list when no tickets exist", async () => {
    const res = await request(app).get("/api/tickets");
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toEqual([]);
    expect(res.body.count).toBe(0);
  });

  it("returns created tickets", async () => {
    await request(app).post("/api/tickets").send({
      title: "Printer offline",
      description: "Office printer not responding.",
      category: "Hardware",
    });

    const res = await request(app).get("/api/tickets");
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(1);
    expect(res.body.data[0].title).toBe("Printer offline");
  });
});

// ─── Test 4: GET /api/tickets/:id ─────────────────────────────────────────
describe("GET /api/tickets/:id", () => {
  it("returns 404 for non-existent ticket", async () => {
    const res = await request(app).get("/api/tickets/non-existent-id");
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  it("returns the correct ticket by id", async () => {
    const created = await request(app).post("/api/tickets").send({
      title: "Email not loading",
      description: "Outlook keeps crashing.",
      category: "Software",
    });

    const id = created.body.data.id;
    const res = await request(app).get(`/api/tickets/${id}`);

    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe(id);
    expect(res.body.data.title).toBe("Email not loading");
  });
});

// ─── Test 5: PATCH /api/tickets/:id/status ────────────────────────────────
describe("PATCH /api/tickets/:id/status", () => {
  it("updates status successfully", async () => {
    const created = await request(app).post("/api/tickets").send({
      title: "Slow internet",
      description: "Network speed is very slow.",
      category: "Network",
    });

    const id = created.body.data.id;
    const res = await request(app)
      .patch(`/api/tickets/${id}/status`)
      .send({ status: "in_progress" });

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe("in_progress");
  });

  it("returns 400 for invalid status", async () => {
    const created = await request(app).post("/api/tickets").send({
      title: "Keyboard broken",
      description: "Keys not registering.",
      category: "Hardware",
    });

    const id = created.body.data.id;
    const res = await request(app)
      .patch(`/api/tickets/${id}/status`)
      .send({ status: "invalid_status" });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it("returns 404 for non-existent ticket", async () => {
    const res = await request(app)
      .patch("/api/tickets/fake-id/status")
      .send({ status: "resolved" });

    expect(res.status).toBe(404);
  });
});
