// Ticket model — TypeScript interfaces and enums

export type TicketStatus = "new" | "in_progress" | "resolved";
export type AiReplyStatus = "pending" | "generating" | "completed" | "failed";
export type TicketCategory = "Network" | "Hardware" | "Software" | "Other";

export interface Ticket {
  id: string;
  title: string;
  description: string;
  category: TicketCategory;
  status: TicketStatus;
  createdAt: string; // ISO 8601
  aiReply: string | null;
  aiReplyStatus: AiReplyStatus;
  aiScore: number | null; // 0-1 confidence score (Creative Extension)
}

export interface CreateTicketInput {
  title: string;
  description: string;
  category: TicketCategory;
}

export interface UpdateStatusInput {
  status: TicketStatus;
}

export const VALID_STATUSES: TicketStatus[] = ["new", "in_progress", "resolved"];
export const VALID_CATEGORIES: TicketCategory[] = [
  "Network",
  "Hardware",
  "Software",
  "Other",
];
