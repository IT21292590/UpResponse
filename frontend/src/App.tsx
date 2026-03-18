import { useState, useEffect } from "react";
import { Ticket } from "./models/ticket";
import { api } from "./api/ticketsApi";
import { AiReplyCard } from "./components/AiReplyCard";
import { TicketForm } from "./components/TicketForm";
import { TicketList } from "./components/TicketList";

export default function App() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTickets = async () => {
    try {
      const data = await api.getTickets();
      setTickets(data);
      setError(null);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Initial fetch + polling every 5s for AI updates
  useEffect(() => {
    fetchTickets();
    const interval = setInterval(fetchTickets, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleCreate = async (input: any) => {
    try {
      await api.createTicket(input);
      fetchTickets(); // refresh list immediately
    } catch (err: any) {
      alert("Error: " + err.message);
    }
  };

  const handleStatusChange = async (id: string, status: any) => {
    try {
      await api.updateStatus(id, status);
      fetchTickets();
    } catch (err: any) {
      alert("Error: " + err.message);
    }
  };

  return (
    <div className="container">
      <header className="header">
        <h1>UpResponse Ticket System</h1>
        <p style={{ color: "var(--text-muted)" }}>
          Submit IT support tickets and let the AI generate a suggested reply.
        </p>
      </header>

      {error && <div className="error-text" style={{ marginBottom: "1rem" }}>Failed to load tickets: {error}</div>}

      <div className="grid">
        <div>
          <div className="card">
            <h2 className="card-title">New Ticket</h2>
            <TicketForm onSubmit={handleCreate} />
          </div>
        </div>

        <div>
           {loading ? (
             <p>Loading tickets...</p>
           ) : (
             <TicketList tickets={tickets} onStatusChange={handleStatusChange} />
           )}
        </div>
      </div>
    </div>
  );
}
