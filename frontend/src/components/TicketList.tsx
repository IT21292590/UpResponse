import { Ticket, TicketStatus, VALID_STATUSES } from "../models/ticket";
import { AiReplyCard } from "./AiReplyCard";

export function TicketList({
  tickets,
  onStatusChange,
}: {
  tickets: Ticket[];
  onStatusChange: (id: string, status: TicketStatus) => void;
}) {
  if (tickets.length === 0) {
    return (
      <div className="card" style={{ textAlign: "center", padding: "3rem" }}>
        No tickets found. Submit one to get started!
      </div>
    );
  }

  return (
    <div className="ticket-list">
      {tickets.map((ticket) => (
        <div key={ticket.id} className="ticket-item">
          <div className="ticket-header">
            <h3>{ticket.title}</h3>
            <div>
              <span className={`badge badge-${ticket.status}`}>
                {ticket.status.replace("_", " ")}
              </span>
              <span className="badge" style={{ marginLeft: "0.5rem", background: "#f1f5f9", color: "#475569" }}>
                {ticket.category}
              </span>
            </div>
          </div>
          
          <p style={{ margin: "0.5rem 0", color: "var(--text-muted)" }}>{ticket.description}</p>
          
          <div style={{ marginTop: "1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <span style={{ fontSize: "0.875rem" }}>Update Status:</span>
            <select
              style={{ padding: "0.25rem", borderRadius: "4px" }}
              value={ticket.status}
              onChange={(e) => onStatusChange(ticket.id, e.target.value as TicketStatus)}
            >
              {VALID_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s.replace("_", " ")}
                </option>
              ))}
            </select>
          </div>

          <AiReplyCard ticket={ticket} />
        </div>
      ))}
    </div>
  );
}
