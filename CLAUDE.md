# Ledgr — Project Brief (for Claude Code)

Drop this file in your repo root as `CLAUDE.md` (or keep as `PROJECT_BRIEF.md` and reference it). It gives Claude Code full context on the plan so it doesn't need to be re-explained each session.

## What this is

Ledgr is a personal finance manager built for a portfolio, aimed at fintech hiring managers. Stack: MERN (MongoDB, Express, React, Node), plain JavaScript throughout — no TypeScript, backend or frontend. Uses the Anthropic (Claude) API for AI features — not just a wrapper, it's meant to show real integration.

## MVP scope decisions

- No bank/Plaid integration for now — all transactions are entered manually or via photo upload. Plaid can be added later as a documented "v2" iteration for the case study.
- Budget `spent` is always computed live via a MongoDB aggregation over Transactions, never stored, to avoid drift/staleness.

## Tech stack

- Backend: Node.js, Express, MongoDB (Atlas), Mongoose — plain JavaScript, no TypeScript
- Frontend: React (Vite, JavaScript — no TypeScript), React Router, Axios
- Auth: JWT + bcrypt
- AI: Anthropic Claude API — text (categorization, monthly summaries, chat Q&A) and vision (receipt/screenshot parsing)
- File storage (for receipt images): Cloudinary or S3 (TBD)

## Data models

**User**

- name, email (unique), passwordHash, createdAt

**Account** (manual only, no bank linking)

- user (ref), name (e.g. "Cash", "Personal Credit Card"), type (cash/credit/savings/other), balance, createdAt

**Transaction**

- user (ref), account (ref), amount, type (income/expense), merchant/description, category (ref), date, isRecurring (boolean), notes (optional)
- source (manual/photo)
- receiptImageUrl (optional — set when a transaction is created via photo upload)

**Budget**

- user (ref), category (ref), monthlyLimit, month, year
- spent — NOT stored; computed via aggregation: sum of matching Transactions for that user/category/month

**Category**

- name, type (income/expense), icon/color, isDefault (system) vs user (ref, for custom categories)

## User stories

1. As a user, I want to sign up and log in securely, so my financial data is private and tied to my account.
2. As a user, I want to create manual accounts (cash, credit card, savings), so I can organize transactions by where the money sits.
3. As a user, I want to log transactions with amount, category, and date, so I can track spending/income without connecting a bank.
4. As a user, I want to set a monthly budget per category, so I can see spend vs. limit and avoid overspending.
5. As a user, I want to ask Claude a question about my spending (e.g. "how much did I spend on dining out last month?"), so I get a plain-language answer grounded in my actual data.
6. As a user, I want to upload a photo/screenshot of a transaction (receipt or bank app screenshot), so the app extracts merchant, amount, date, and suggests a category automatically.
   - Backend sends the image to Claude (vision) with a prompt requesting structured JSON output.
   - Extracted data is shown as a pre-filled form for the user to confirm/edit before saving (avoids bad data from misreads).
   - On confirm, saves as a normal Transaction record with source: "photo".

## Roadmap / phases

**Phase 1 — Foundation**

- MERN skeleton: Express API (models/routes/controllers/middleware folders, MongoDB Atlas connection, health-check route), React app (Vite, React Router, pages/components/api folders, Axios instance), CORS + .env wiring on both sides.
- Auth: User model with bcrypt-hashed passwords, signup/login routes, JWT issuance + middleware, frontend forms + protected routes.
- Mongoose schemas: User, Account, Transaction, Budget, Category (see above), with basic validation and a seed script for local dev data.

**Phase 2 — Data layer**

- Manual account + transaction CRUD (no Plaid yet).
- Budget CRUD + monthly tracking logic (aggregation-based `spent`).

**Phase 3 — Dashboard**

- Net worth / cash flow charts (recharts).
- Budget vs. actual spend view.
- Overspend alerts.

**Phase 4 — Claude API integration**

- Categorization fallback for ambiguous merchants.
- Monthly "financial check-in" summary generation.
- Chat interface grounded in user's transaction data (story 5).
- Photo/screenshot transaction upload via Claude vision (story 6).
- Anomaly flagging with plain-language explanations.

**Phase 5 — Polish & portfolio**

- Deploy (Vercel/Render + MongoDB Atlas).
- README with architecture diagram, screenshots, demo video.
- Case-study writeup: problem, approach, tradeoffs — good material for fintech interviews.

## Notes

- Target audience: fintech recruiters/hiring managers reviewing the portfolio.
- Key differentiators vs. a generic budgeting clone: Claude-grounded chat over real transaction data, and photo-to-transaction extraction via Claude vision.
- Full living plan (with checkboxes) is also tracked in Notion: search for "Personal Finance Manager — Project Plan" if you have Notion access, or ask the user to export it.
