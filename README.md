# Ledgr

A personal finance manager built to show real Claude API integration in a MERN app — not a chatbot bolted onto a budgeting clone, but AI features grounded in the user's actual transaction data.

Built as a portfolio project for fintech hiring managers. Plain JavaScript throughout (no TypeScript), manual account/transaction entry (no Plaid — see [Tradeoffs](#tradeoffs)), and two real Claude integrations: a grounded chat assistant and an auto-generated monthly spending recap.

![Dashboard](docs/screenshots/dashboard.png)

## Features

- **Manual accounts** — cash, credit cards, savings, tracked without a bank connection
- **Transactions** — search, filter by type/account/category, month navigator, receipt-style list
- **Budgets** — monthly limits per category, spend computed live (never stored — see [Tradeoffs](#tradeoffs))
- **Dashboard** — net worth trend, cash flow, month-to-date spending by category, overspend alerts
- **Ask Ledgr** — a chat assistant that calls tools to look up your real accounts, transactions, and budgets before answering, so it never guesses at numbers
- **Monthly check-in** — a Claude-generated plain-language recap of the month's spending, cached per month with a manual regenerate option
- **Auth** — JWT + bcrypt, with a full forgot/reset-password email flow (Nodemailer + Gmail SMTP)
- **Mobile-first** — a separate condensed nav (bottom tabs + a "More" sheet) and filter sheets on small screens, not just a squeezed-down desktop layout

### Ask Ledgr

![Chat](docs/screenshots/chat.png)

The assistant answers by calling tools (`get_accounts`, `get_transactions`, `get_budgets`) against the signed-in user's real data — see [`server/services/financeTools.js`](server/services/financeTools.js) — rather than free-associating from the conversation. Ask it something outside your finances and it says so instead of inventing an answer.

### Transactions & Budgets

<table>
<tr>
<td><img src="docs/screenshots/transactions.png" alt="Transactions" /></td>
<td><img src="docs/screenshots/budgets.png" alt="Budgets" /></td>
</tr>
</table>

## Tech stack

| Layer | Choices |
|---|---|
| Frontend | React 19, Vite, React Router 7, Tailwind CSS v4, Recharts, Axios |
| Backend | Node.js, Express 5, MongoDB (Atlas), Mongoose |
| Auth | JWT, bcrypt, Nodemailer (Gmail SMTP) for password resets |
| AI | Anthropic Claude API — tool-use for grounded chat, one-shot generation for the monthly summary |

No TypeScript, by design — see [Tradeoffs](#tradeoffs).

## Architecture

```mermaid
flowchart LR
    subgraph Client["React (Vite)"]
        UI[Pages / Components]
        Ctx[AuthContext]
    end

    subgraph Server["Express API"]
        MW[requireAuth JWT middleware]
        Ctrl[Controllers]
        Tools[financeTools.js]
    end

    DB[(MongoDB Atlas)]
    Claude[Anthropic Claude API]
    Mail[Gmail SMTP]

    UI -- Axios --> MW
    MW --> Ctrl
    Ctrl -- Mongoose --> DB
    Ctrl -- chat / summary --> Tools
    Tools -- reads --> DB
    Ctrl -- tool-use + one-shot calls --> Claude
    Ctrl -- reset emails --> Mail
```

Every route except `/api/auth/*` sits behind `requireAuth`, which verifies the JWT and attaches `req.userId` — controllers scope every query to that user. Budget `spent` and dashboard totals are never stored; they're computed live via Mongoose aggregation pipelines over `Transaction`, so there's no cached-value drift to reconcile.

## Getting started

Requires Node 18+ and a MongoDB Atlas connection string.

```bash
# Backend
cd server
npm install
cp .env.example .env   # fill in the values below
npm run seed            # optional: seed demo data (creates test@ledgr.dev / password123)
npm run dev              # http://localhost:3000

# Frontend (new terminal)
cd client
npm install
npm run dev              # http://localhost:5174
```

### Environment variables (`server/.env`)

| Variable | Purpose |
|---|---|
| `MONGO_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Signing secret for auth tokens |
| `ANTHROPIC_API_KEY` | Claude API key — powers chat and the monthly check-in |
| `CLIENT_URL` | Frontend origin, used to build password-reset links |
| `EMAIL_USER` / `EMAIL_APP_PASSWORD` | Gmail address + [App Password](https://myaccount.google.com/apppasswords) for sending reset emails |
| `PORT` | API port (defaults to 3000) |

## Tradeoffs

**No Plaid.** Bank-linking is real infrastructure — OAuth flows, webhook reconciliation, sandbox vs. production credentialing — that's orthogonal to what this project is demonstrating: Claude integration and full-stack MERN fundamentals. Manual entry (plus the receipt/screenshot photo-upload path, sketched into the `Transaction` schema as `source`/`receiptImageUrl` for a future pass) keeps the surface area honest about what's actually built. Plaid is the natural v2.

**Computed, not cached.** Budget `spent` and every Dashboard total are calculated live via aggregation on every request rather than stored and synced. It costs a query; it buys correctness — there's no code path where a stored `spent` value can drift from the transactions that back it.

**Gmail SMTP over a transactional email API.** Resend or SES would be the production choice, but Gmail + an App Password gets real emails delivered with zero external account setup beyond what the project owner already has — reasonable for a portfolio project's scope.

**No TypeScript.** A deliberate choice to keep the codebase approachable and fast-moving for a solo portfolio project; the tradeoff is losing compile-time contract enforcement between the API and client, made up for with consistent response shapes across controllers.

## What's not built yet

- Automated tests (backend and frontend)
- Categorization fallback (Claude-suggested category for ambiguous merchants)
- Anomaly flagging (unusual-spending detection with a plain-language explanation)
- Live deployment
- Photo/receipt upload via Claude vision (schema is in place; see Tradeoffs)

## Project structure

```
server/
  controllers/   # request handlers, one per resource
  models/        # Mongoose schemas
  routes/        # Express routers, mounted under /api
  services/      # Claude/email integration logic, kept out of controllers
  middleware/    # requireAuth (JWT verification)
client/
  src/pages/       # one component per route
  src/components/  # shared UI, grouped by feature (dashboard/, transactions/, budgets/...)
  src/api/         # thin Axios wrappers, one file per resource
  src/context/     # AuthContext (session state)
```
