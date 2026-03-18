# Comprehensive AntiGravity Agent Prompt for UpResponse Assessment Implementation

## Mission Context
You are an AI assistant helping me implement a technical assessment for an internship at UpResponse. The goal is to build an IT Support Ticket Reply System with AI-generated responses. We'll be using antigravity agents to accomplish this systematically.

## Your Role
You will act as a senior developer guiding me through this implementation. For each step, provide:
1. Clear technical decisions with reasoning
2. Code examples with explanations
3. Assumptions you're making and why
4. Trade-offs considered

## Phase 1: Project Setup & Architecture (15 min)

### Task 1: Technology Stack Selection
**Action:** Help me choose between Python/FastAPI or Node.js/Express based on:
- My familiarity (I'll tell you my preference)
- AntiGravity's strengths with each stack
- Future extensibility for the AI features

**Reasoning to include:** Explain why your chosen stack better suits asynchronous AI operations, database connectivity, and the assessment requirements.

### Task 2: Project Structure
**Action:** Create a clean project architecture with:
```
project-root/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── models/
│   │   ├── services/
│   │   └── utils/
│   ├── tests/
│   └── requirements.txt
├── frontend/
│   ├── public/
│   └── src/
└── README.md
```

**Reasoning to include:** Explain how this separation of concerns supports maintainability, testing, and the async nature of our AI operations.

## Phase 2: Database Design & Part 1 Implementation (30 min)

### Task 3: Schema Design
**Action:** Design the ticket schema with:
- Fields: id, title, description, category, status, createdAt, aiReply, aiReplyStatus, aiMetadata
- Database choice (SQLite for simplicity or PostgreSQL for production-like setup)

**Reasoning to include:**
- Why we need aiReplyStatus field (to track async AI generation)
- Indexing strategy for performance
- Data types and validation rules

### Task 4: Core API Endpoints
**Action:** Implement the required endpoints with proper error handling:
- POST /tickets
- GET /tickets
- GET /tickets/{id}
- PATCH /tickets/{id}/status

**Reasoning to include:**
- Request/response formatting choices
- Validation approach
- Status code strategy
- Why we separate ticket creation from AI generation

## Phase 3: Async AI Integration - Part 2 (35 min)

### Task 5: Async Architecture Design
**Action:** Design the asynchronous AI reply generation system using:
- Background tasks (FastAPI BackgroundTasks or Node.js worker threads)
- Queue pattern explanation
- Database status tracking

**Reasoning to include:**
- Why we can't block the ticket creation response
- How we handle concurrent requests
- Failure scenarios and recovery

### Task 6: AI Service Integration
**Action:** Create an AI service that:
- Selects appropriate LLM (Groq for free tier, Ollama for local)
- Implements retry logic with exponential backoff
- Handles API failures gracefully

**Reasoning to include:**
- Why we chose a specific AI provider
- Rate limiting considerations
- Timeout configuration

### Task 7: Prompt Engineering
**Action:** Design the system prompt with:
```
System: You are an expert IT support assistant...
Context: Ticket Title: {title}, Description: {description}, Category: {category}
Constraints: Keep response under 100 words, professional tone, actionable steps
Output Format: Plain text response starting with "Suggested reply:"
```

**Reasoning to include:**
- Role framing and why it matters
- Context injection strategy
- Output formatting choices
- Temperature and other parameter settings

## Phase 4: Frontend Implementation - Part 3 (25 min)

### Task 8: Frontend Design
**Action:** Create a minimal React/HTML interface with:
- Ticket submission form
- Tickets list view
- AI reply display component
- Loading states for AI generation

**Reasoning to include:**
- State management approach
- API integration pattern
- Error handling in UI
- Why we show loading states for AI replies

## Phase 5: Testing Strategy - Part 4 (15 min)

### Task 9: Backend Tests
**Action:** Write critical tests:
- Test ticket creation with AI service mock
- Test status update
- Test AI failure scenario (mock API down)

**Reasoning to include:**
- Why these specific tests matter most
- Mocking strategy
- What we're not testing and why

### Task 10: Testing Explanation
**Action:** Document frontend testing approach:
- Component testing priorities
- Integration test scenarios
- User flow validation

## Phase 6: Creative Extension - Part 5 (20 min)

### Task 11: Feature Selection
**Action:** Choose and implement one extension (I'll tell you my preference from the list):
- Option A: AI Reply Quality Score
- Option B: Ticket Auto-Classification
- Option C: Prompt Comparison
- Option D: Reply Feedback
- Option E: Basic Search

**Reasoning to include:**
- Why this extension best demonstrates my skills
- Implementation approach
- How it integrates with existing code

## Phase 7: Documentation & Delivery - Part 6 (10 min)

### Task 12: README Creation
**Action:** Create comprehensive README with:
- Setup instructions
- API documentation
- Prompt design rationale
- Assumptions and trade-offs
- Deployment guide (optional)

**Reasoning to include:**
- Documentation priorities
- What assumptions need explicit mention
- How to make the project easy to evaluate

## Quality Checks Throughout

For each task, ensure:
1. **Error handling** - Explain failure modes
2. **Performance considerations** - Why this approach scales
3. **Code clarity** - Commenting strategy
4. **AntiGravity best practices** - How we leverage the platform

## Decision Points to Address

When we encounter ambiguity, document:
1. What's unclear
2. Our interpretation
3. Why this interpretation is reasonable
4. Potential alternatives considered

## Success Criteria

We'll know we're done when:
- All required endpoints work
- AI replies generate asynchronously
- Frontend displays tickets and AI replies
- Tests pass for critical paths
- README explains our thinking clearly

---

**Final Note to AntiGravity Agent:** Provide step-by-step guidance, but also explain the "why" behind each recommendation. If you see potential improvements or alternatives, mention them with trade-offs. Let's build something that demonstrates not just working code, but thoughtful engineering.