import { Ticket } from "../models/ticket";

export function AiReplyCard({ ticket }: { ticket: Ticket }) {
  if (ticket.aiReplyStatus === "pending" || ticket.aiReplyStatus === "generating") {
    return (
      <div className="ai-reply-box" style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
        <div className="spinner"></div>
        <span style={{ color: "var(--text-muted)" }}>
          {ticket.aiReplyStatus === "pending" ? "Waiting for AI..." : "AI is generating reply..."}
        </span>
      </div>
    );
  }

  if (ticket.aiReplyStatus === "failed") {
    return (
      <div className="ai-reply-box" style={{ borderLeftColor: "var(--danger)" }}>
        <div className="ai-header">
          <strong>AI Reply Generation Failed</strong>
        </div>
        <p style={{ color: "var(--danger)", fontSize: "0.875rem" }}>
          The AI service is currently unavailable.
        </p>
      </div>
    );
  }

  // Completed state
  const score = ticket.aiScore ?? 0;
  let scoreClass = "score-low";
  if (score >= 0.8) scoreClass = "score-high";
  else if (score >= 0.6) scoreClass = "score-mid";

  return (
    <div className="ai-reply-box">
      <div className="ai-header">
        <strong>UpResponse AI agent Reply</strong>
        {ticket.aiScore !== null && (
          <span className={`score-badge ${scoreClass}`}>
            Quality Score: {(score * 100).toFixed(0)}%
          </span>
        )}
      </div>
      <p style={{ whiteSpace: "pre-wrap" }}>{ticket.aiReply}</p>
    </div>
  );
}
