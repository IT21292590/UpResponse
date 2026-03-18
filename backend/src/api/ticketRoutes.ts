// Express Router — all ticket API endpoints
// POST /api/tickets         - create ticket (triggers async AI)
// GET  /api/tickets         - list all tickets
// GET  /api/tickets/:id     - get single ticket
// PATCH /api/tickets/:id/status - update ticket status

import { Router, Request, Response, NextFunction } from "express";
import { ticketService, ValidationError, NotFoundError } from "../services/ticketService";
import { generateAiReply } from "../services/aiService";
import { CreateTicketInput, TicketStatus } from "../models/ticket";
import { logger } from "../utils/logger";

const router = Router();

// ─── POST /api/tickets ────────────────────────────────────────────────────────
router.post("/", (req: Request, res: Response, next: NextFunction) => {
  try {
    const input = req.body as CreateTicketInput;
    const ticket = ticketService.create(input);

    // Fire AI generation asynchronously — DOES NOT block the response
    setImmediate(() => {
      generateAiReply(ticket.id).catch((err) =>
        logger.error("Unhandled AI generation error", { error: err })
      );
    });

    res.status(201).json({ success: true, data: ticket });
  } catch (err) {
    next(err);
  }
});

// ─── GET /api/tickets ─────────────────────────────────────────────────────────
router.get("/", (_req: Request, res: Response, next: NextFunction) => {
  try {
    const tickets = ticketService.findAll();
    res.status(200).json({ success: true, data: tickets, count: tickets.length });
  } catch (err) {
    next(err);
  }
});

// ─── GET /api/tickets/:id ─────────────────────────────────────────────────────
router.get("/:id", (req: Request, res: Response, next: NextFunction) => {
  try {
    const ticket = ticketService.findById(req.params.id);
    if (!ticket) {
      res.status(404).json({ success: false, error: `Ticket ${req.params.id} not found` });
      return;
    }
    res.status(200).json({ success: true, data: ticket });
  } catch (err) {
    next(err);
  }
});

// ─── PATCH /api/tickets/:id/status ───────────────────────────────────────────
router.patch("/:id/status", (req: Request, res: Response, next: NextFunction) => {
  try {
    const { status } = req.body as { status: TicketStatus };
    if (!status) {
      res.status(400).json({ success: false, error: "status field is required" });
      return;
    }
    const updated = ticketService.updateStatus(req.params.id, status);
    res.status(200).json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});

// ─── Error handler (mounted in app.ts) ───────────────────────────────────────
export function ticketErrorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof ValidationError) {
    res.status(400).json({ success: false, error: err.message });
    return;
  }
  if (err instanceof NotFoundError) {
    res.status(404).json({ success: false, error: err.message });
    return;
  }
  logger.error("Unhandled error", { error: err.message });
  res.status(500).json({ success: false, error: "Internal server error" });
}

export default router;
