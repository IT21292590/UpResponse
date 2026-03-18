// Express app setup — separating app from server entry enables clean testing

import "dotenv/config";
import express from "express";
import cors from "cors";
import ticketRoutes, { ticketErrorHandler } from "./api/ticketRoutes";
import { logger } from "./utils/logger";

const app = express();

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(cors({ origin: process.env.CORS_ORIGIN || "http://localhost:5173" }));
app.use(express.json());

// ─── Health check ─────────────────────────────────────────────────────────────
app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok", timestamp: new Date().toISOString() });
});

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use("/api/tickets", ticketRoutes);

// ─── Global error handler ─────────────────────────────────────────────────────
app.use(ticketErrorHandler);

// ─── Start server (only when run directly, not during testing) ────────────────
const PORT = process.env.PORT || 3001;

if (require.main === module) {
  app.listen(PORT, () => {
    logger.info(`UpResponse backend running on http://localhost:${PORT}`);
  });
}

export default app;
