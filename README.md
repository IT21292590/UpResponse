# UpResponse IT Support Ticket Reply System

This is a simplified version of the UpResponse core product, built for the Intern AI R&D & Software Developer technical assessment.

## Overview

The system accepts IT support tickets from a React frontend and asynchronously generates an AI-suggested reply using the Groq LLM API. It features a complete REST API backend built with Express and TypeScript, backed by SQLite.

### Creative Extension Implemented
**Option A: AI Reply Quality Score**
I modified the system prompt to request a JSON response containing both the reply text and a confidence score (0.0 to 1.0). The backend parses this, stores it in the database, and the frontend displays a color-coded "Quality Score" badge (Green for ≥80%, Yellow for ≥60%, Red for <60%).

## Tech Stack Decisions

- **Node.js/Express + TypeScript**: Chosen for its excellent non-blocking event loop, which is perfect for asynchronous AI generation without blocking ticket creation. TypeScript provides strong type safety for our JSON AI parsing.
- **React + Vite**: Provides a fast, modern component-based frontend.
- **SQLite (better-sqlite3)**: Zero-config database that makes this project trivial to run locally without installing PostgreSQL.
- **Groq API**: Offers blazingly fast inference on `llama3-8b-8192` for free, making it ideal for this assessment.

## Setup & Running Locally

### 1. Prerequisites
- Node.js (v20+ recommended)
- A free Groq API Key (from https://console.groq.com)

### 2. Configure Environment
Create a `.env` file in the `backend/` directory:
```env
PORT=3001
CORS_ORIGIN=http://localhost:5173
GROQ_API_KEY=gsk_your_api_key_here
```

### 3. Start the Backend
Open a terminal in the `backend/` directory:
```bash
cd backend
npm install
npm run dev
```

### 4. Start the Frontend
Open a new terminal in the `frontend/` directory:
```bash
cd frontend
npm install
npm run dev
```
Navigate to `http://localhost:5173` in your browser.

## API Documentation

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/tickets` | Create a new ticket & trigger async AI reply |
| GET | `/api/tickets` | List all tickets (newest first) |
| GET | `/api/tickets/:id`| Get a specific ticket by ID |
| PATCH | `/api/tickets/:id/status` | Update a ticket's status (`new`, `in_progress`, `resolved`) |

## Architecture & Async Design

When a ticket is created:
1. The backend validates and inserts the ticket into SQLite (`status='new'`, `aiReplyStatus='pending'`).
2. The API immediately returns `201 Created` to the user.
3. A non-blocking `setImmediate` task is fired to call the Groq API.
4. The background task fetches the generated reply, parses the JSON score, and updates SQLite.
5. The frontend polls `/api/tickets` every 5 seconds to update the UI from `spinner` to `reply text + badge`.

### Robustness & Fallbacks
- **Retries**: The AI service implements exponential backoff for up to 3 retries on network failures.
- **Graceful Failure**: If the Groq key is missing or generation fails, the ticket is still created successfully. The `aiReplyStatus` simply becomes `'failed'`, and the UI updates to show an error message instead of infinite loading.
- **JSON Parsing**: If the LLM returns invalid JSON (violating instructions), the system gracefully catches it, assumes the raw text is the reply, and applies a default neutral score of 50%.

## Testing Strategy

**Backend Integration Tests**
I have included backend integration tests (using `jest` and `supertest`) in the `backend/tests/` directory:
- `tickets.test.ts`: Verifies the full CRUD lifecycle of the API using an entirely in-memory SQLite database (`:memory:`), ensuring no state bleed between tests.
- `aiService.test.ts`: Specifically tests the graceful failure paths of the AI service, ensuring tickets are successfully created and `aiReplyStatus` is updated to `'failed'` when the API key is missing.

**Frontend Testing Approach**
For the frontend, due to time constraints, I opted for a written testing strategy rather than implementing tests natively. If I were to write tests, I would use React Testing Library and Vitest:
1. **Component Rendering:** Verify `<TicketForm />` renders all inputs and validation triggers correctly when submitting empty fields.
2. **Mocking API Calls:** Use MSW (Mock Service Worker) to mock the `/api/tickets` backend endpoints.
3. **Async UI States:** Test `<TicketList />` by simulating a polled update where a ticket transitions from `pending` (spinner shown) to `completed` (AI reply and score badge shown).

## Prompt Design Rationale

**Prompt:**
```
System: You are an expert IT support specialist at a technology company...
User: A support ticket has been submitted... Respond ONLY with this JSON format:
{ "reply": "...", "score": 0.95 }
```

**Why this design?**
1. **Role Framing:** Setting the "expert IT support specialist" persona ensures the tone is professional, empathetic, and solution-oriented.
2. **Context Injection:** Passing the specific title, description, and category grounds the model in the user's specific problem.
3. **Structured Output (JSON):** Forcing JSON output allows us to implement the Quality Score extension reliably and extract multiple discrete variables from a single API call.
4. **Constraints:** Enforcing a <100 word limit with numbered steps makes the replies actionable and quick for an agent to read.

## Assumptions
- For the scope of this assessment, no user authentication or agent role distinction was implemented.
- The SQLite DB file is stored locally and created upon first run.
- The frontend polling interval is hardcoded to 5 seconds.
