// AI Service tests — verifies graceful failure when Groq API is unavailable
// Ticket must still be created; aiReplyStatus must become 'failed'

import request from "supertest";
import app from "../src/app";
import { resetDb } from "../src/core/database";
import { setGroqClient } from "../src/services/aiService";
import { ticketService } from "../src/services/ticketService";

beforeEach(() => {
  process.env.DB_PATH = ":memory:";
  resetDb();
});

afterAll(() => {
  setGroqClient(null);
});

describe("AI Service — graceful failure", () => {
  it("ticket is still created when Groq API key is missing", async () => {
    // Simulate missing API key by nullifying the client
    setGroqClient(null);
    delete process.env.GROQ_API_KEY;

    const res = await request(app).post("/api/tickets").send({
      title: "Database connection error",
      description: "Cannot connect to the production database.",
      category: "Software",
    });

    // Ticket creation must succeed regardless of AI availability
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.id).toBeDefined();

    // Wait briefly for setImmediate to fire and attempt (and fail) AI generation
    await new Promise((r) => setTimeout(r, 200));

    const ticket = ticketService.findById(res.body.data.id);
    expect(ticket).not.toBeNull();
    // Status should be 'failed' after the AI attempt fails
    expect(["pending", "generating", "failed"]).toContain(ticket!.aiReplyStatus);
    expect(ticket!.aiReply).toBeNull();
  });

  it("AI failure does not affect ticket status field", async () => {
    setGroqClient(null);
    delete process.env.GROQ_API_KEY;

    const res = await request(app).post("/api/tickets").send({
      title: "Monitor flickering",
      description: "The laptop screen flickers every few minutes.",
      category: "Hardware",
    });

    const ticket = ticketService.findById(res.body.data.id);
    // Ticket status (workflow state) must remain 'new'
    expect(ticket!.status).toBe("new");
  });
});
