// Ticket Service — all CRUD business logic for tickets

import { v4 as uuidv4 } from "uuid";
import { getDb } from "../core/database";
import {
  Ticket,
  CreateTicketInput,
  TicketStatus,
  VALID_STATUSES,
  VALID_CATEGORIES,
} from "../models/ticket";
import { logger } from "../utils/logger";

export class TicketService {
  /**
   * Create a new ticket. Returns the created ticket immediately.
   * AI generation is triggered separately (non-blocking).
   */
  create(input: CreateTicketInput): Ticket {
    if (!input.title?.trim()) {
      throw new ValidationError("title is required");
    }
    if (!input.description?.trim()) {
      throw new ValidationError("description is required");
    }
    if (!VALID_CATEGORIES.includes(input.category)) {
      throw new ValidationError(
        `category must be one of: ${VALID_CATEGORIES.join(", ")}`
      );
    }

    const ticket: Ticket = {
      id: uuidv4(),
      title: input.title.trim(),
      description: input.description.trim(),
      category: input.category,
      status: "new",
      createdAt: new Date().toISOString(),
      aiReply: null,
      aiReplyStatus: "pending",
      aiScore: null,
    };

    const db = getDb();
    const stmt = db.prepare(`
      INSERT INTO tickets
        (id, title, description, category, status, createdAt, aiReply, aiReplyStatus, aiScore)
      VALUES
        (@id, @title, @description, @category, @status, @createdAt, @aiReply, @aiReplyStatus, @aiScore)
    `);

    stmt.run({
      ...ticket,
      aiReply: null,
      aiScore: null,
    });

    logger.info("Ticket created", { id: ticket.id, category: ticket.category });
    return ticket;
  }

  /**
   * Retrieve all tickets, newest first.
   */
  findAll(): Ticket[] {
    const db = getDb();
    const rows = db
      .prepare("SELECT * FROM tickets ORDER BY createdAt DESC")
      .all() as Ticket[];
    return rows;
  }

  /**
   * Retrieve a single ticket by ID. Returns null if not found.
   */
  findById(id: string): Ticket | null {
    const db = getDb();
    const row = db
      .prepare("SELECT * FROM tickets WHERE id = ?")
      .get(id) as Ticket | undefined;
    return row ?? null;
  }

  /**
   * Update the status field of a ticket.
   */
  updateStatus(id: string, status: TicketStatus): Ticket {
    if (!VALID_STATUSES.includes(status)) {
      throw new ValidationError(
        `status must be one of: ${VALID_STATUSES.join(", ")}`
      );
    }

    const ticket = this.findById(id);
    if (!ticket) {
      throw new NotFoundError(`Ticket ${id} not found`);
    }

    const db = getDb();
    db.prepare("UPDATE tickets SET status = ? WHERE id = ?").run(status, id);

    logger.info("Ticket status updated", { id, status });
    return { ...ticket, status };
  }

  /**
   * Update AI reply fields after async generation completes.
   */
  updateAiReply(
    id: string,
    aiReply: string | null,
    aiReplyStatus: Ticket["aiReplyStatus"],
    aiScore: number | null
  ): void {
    const db = getDb();
    db.prepare(
      "UPDATE tickets SET aiReply = ?, aiReplyStatus = ?, aiScore = ? WHERE id = ?"
    ).run(aiReply, aiReplyStatus, aiScore, id);

    logger.info("AI reply updated", { id, aiReplyStatus, aiScore });
  }

  /**
   * Mark AI generation as in-progress.
   */
  markAiGenerating(id: string): void {
    const db = getDb();
    db.prepare("UPDATE tickets SET aiReplyStatus = 'generating' WHERE id = ?").run(
      id
    );
  }
}

// ─── Custom Errors ───────────────────────────────────────────────────────────

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

export class NotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "NotFoundError";
  }
}

export const ticketService = new TicketService();
