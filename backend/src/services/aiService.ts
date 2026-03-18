// AI Service — Groq LLM integration with async generation, retry, and graceful failure
// Creative Extension: AI Reply Quality Score is baked into the prompt and stored.

import Groq from "groq-sdk";
import { ticketService } from "./ticketService";
import { Ticket } from "../models/ticket";
import { logger } from "../utils/logger";

// ─── Groq client (lazy init so tests can mock without GROQ_API_KEY) ──────────
let _groqClient: Groq | null = null;

export function getGroqClient(): Groq {
  if (!_groqClient) {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      throw new Error("GROQ_API_KEY environment variable is not set");
    }
    _groqClient = new Groq({ apiKey });
  }
  return _groqClient;
}

// Exposed for test mocking
export function setGroqClient(client: Groq | null): void {
  _groqClient = client;
}

// ─── System prompt ────────────────────────────────────────────────────────────
// Role framing: we designate the model as an IT support specialist.
// Context injection: title, category, description give the model all it needs.
// Output format: we request strict JSON so we can parse reply + score reliably.
// Temperature 0.4: low enough for consistency, high enough to avoid robotic replies.
function buildSystemPrompt(): string {
  return `You are an expert IT support specialist at a technology company. 
Your role is to provide clear, actionable, and professional responses to IT support tickets.
Always be empathetic, concise, and solution-oriented.`;
}

function buildUserPrompt(ticket: Pick<Ticket, "title" | "description" | "category">): string {
  return `A support ticket has been submitted. Please respond with a JSON object (no markdown, raw JSON only).

Ticket Details:
- Title: ${ticket.title}
- Category: ${ticket.category}
- Description: ${ticket.description}

Respond ONLY with this JSON format:
{
  "reply": "<your suggested reply under 100 words, starting with 'Suggested reply:'>",
  "score": <a number between 0 and 1 representing how confident you are that your reply fully resolves the ticket>
}

Guidelines:
- Use numbered steps if multiple actions are needed
- Remain professional and empathetic
- Keep the reply under 100 words
- Score 0.9-1.0 = very confident, clear solution | 0.7-0.9 = good response, may need follow-up | below 0.7 = complex or ambiguous issue`;
}

// ─── Core generation with retry ───────────────────────────────────────────────
const MAX_RETRIES = 3;
const BASE_DELAY_MS = 1000;
const REQUEST_TIMEOUT_MS = 15000;

interface AiResult {
  reply: string;
  score: number;
}

async function callGroqWithRetry(
  ticket: Pick<Ticket, "title" | "description" | "category">
): Promise<AiResult> {
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const client = getGroqClient();

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

      const completion = await client.chat.completions.create({
        model: "llama-3.1-8b-instant",
        messages: [
          { role: "system", content: buildSystemPrompt() },
          { role: "user", content: buildUserPrompt(ticket) },
        ],
        temperature: 0.4,
        max_tokens: 300,
      });

      clearTimeout(timeout);

      const raw = completion.choices[0]?.message?.content?.trim() ?? "";

      // Parse JSON response — fall back gracefully if malformed
      try {
        const parsed = JSON.parse(raw) as { reply?: string; score?: number };
        const reply = parsed.reply ?? raw; // fall back to raw text
        const score =
          typeof parsed.score === "number"
            ? Math.min(1, Math.max(0, parsed.score))
            : null;

        return {
          reply: reply.trim(),
          score: score ?? 0.5, // default neutral score if unparseable
        };
      } catch {
        // Model didn't return valid JSON — use raw text, assign neutral score
        logger.warn("AI response was not valid JSON, using raw text", { attempt });
        return { reply: raw, score: 0.5 };
      }
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      logger.warn(`AI attempt ${attempt}/${MAX_RETRIES} failed`, {
        error: lastError.message,
      });

      if (attempt < MAX_RETRIES) {
        // Exponential backoff: 1s, 2s, 4s
        await sleep(BASE_DELAY_MS * Math.pow(2, attempt - 1));
      }
    }
  }

  throw lastError ?? new Error("AI generation failed after all retries");
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Trigger async AI reply generation for a ticket.
 * This MUST be called with setImmediate to avoid blocking the HTTP response.
 * The function updates the DB directly — no return value needed.
 */
export async function generateAiReply(ticketId: string): Promise<void> {
  const ticket = ticketService.findById(ticketId);
  if (!ticket) {
    logger.error("Ticket not found for AI generation", { ticketId });
    return;
  }

  ticketService.markAiGenerating(ticketId);
  logger.info("AI reply generation started", { ticketId });

  try {
    const result = await callGroqWithRetry({
      title: ticket.title,
      description: ticket.description,
      category: ticket.category,
    });

    ticketService.updateAiReply(ticketId, result.reply, "completed", result.score);
    logger.info("AI reply completed", { ticketId, score: result.score });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    logger.error("AI reply generation failed — ticket preserved", {
      ticketId,
      error: message,
    });
    // Graceful failure: ticket still exists, just without AI reply
    ticketService.updateAiReply(ticketId, null, "failed", null);
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
