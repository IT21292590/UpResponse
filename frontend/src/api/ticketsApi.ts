import { Ticket, CreateTicketInput, TicketStatus } from "../models/ticket";
const API_BASE = "/api/tickets";

export const api = {
  getTickets: async (): Promise<Ticket[]> => {
    const res = await fetch(API_BASE);
    if (!res.ok) throw new Error("Failed to fetch tickets");
    const json = await res.json();
    return json.data;
  },

  createTicket: async (input: CreateTicketInput): Promise<Ticket> => {
    const res = await fetch(API_BASE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Failed to create ticket");
    return json.data;
  },

  updateStatus: async (id: string, status: TicketStatus): Promise<Ticket> => {
    const res = await fetch(`${API_BASE}/${id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error || "Failed to update status");
    return json.data;
  },
};
