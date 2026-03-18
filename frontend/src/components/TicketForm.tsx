import React, { useState } from "react";
import { CreateTicketInput, VALID_CATEGORIES } from "../models/ticket";

export function TicketForm({ onSubmit }: { onSubmit: (data: CreateTicketInput) => Promise<void> }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<any>(VALID_CATEGORIES[0]);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    setSubmitting(true);
    await onSubmit({ title, description, category });
    
    // reset form
    setTitle("");
    setDescription("");
    setCategory(VALID_CATEGORIES[0]);
    setSubmitting(false);
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label>Title</label>
        <input
          className="form-control"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          disabled={submitting}
        />
      </div>

      <div className="form-group">
        <label>Category</label>
        <select
          className="form-control"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          disabled={submitting}
        >
          {VALID_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label>Description</label>
        <textarea
          className="form-control"
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
          disabled={submitting}
        />
      </div>

      <button type="submit" className="btn" disabled={submitting}>
        {submitting ? "Submitting..." : "Submit Ticket"}
      </button>
    </form>
  );
}
