// Database initialization — SQLite via better-sqlite3
// Schema is created on startup; no migration tool needed for this scope.

import Database from "better-sqlite3";
import fs from "fs";
import path from "path";
import { logger } from "../utils/logger";

const DB_PATH =
  process.env.DB_PATH || path.join(__dirname, "../../data/tickets.db");

let _db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!_db) {
    // For tests, DB_PATH is set to ':memory:' via env
    if (DB_PATH !== ":memory:") {
      fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
    }
    _db = new Database(DB_PATH === ":memory:" ? ":memory:" : DB_PATH);
    _db.pragma("journal_mode = WAL"); // better concurrency
    _db.pragma("foreign_keys = ON");
    initSchema(_db);
    logger.info(`SQLite connected: ${DB_PATH}`);
  }
  return _db;
}

function initSchema(db: Database.Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS tickets (
      id            TEXT PRIMARY KEY,
      title         TEXT NOT NULL,
      description   TEXT NOT NULL,
      category      TEXT NOT NULL,
      status        TEXT NOT NULL DEFAULT 'new',
      createdAt     TEXT NOT NULL,
      aiReply       TEXT,
      aiReplyStatus TEXT NOT NULL DEFAULT 'pending',
      aiScore       REAL
    );

    CREATE INDEX IF NOT EXISTS idx_tickets_createdAt
      ON tickets(createdAt DESC);

    CREATE INDEX IF NOT EXISTS idx_tickets_status
      ON tickets(status);
  `);
}

// Used in tests to reset state between runs
export function resetDb(): void {
  _db = null;
}
