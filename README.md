# Sales Outreach CRM — 3D Studio, Email Outreach & Excel Sync

An end-to-end **B2B Sales Outreach & Pipeline CRM Platform** built with **Next.js 16 (App Router + Turbopack)**, **React 19**, **TypeScript**, **Recharts**, **SheetJS (`xlsx`)**, and **Nodemailer**.

It combines LinkedIn prospect management, a **3D Neo-Spatial Email Outreach Studio**, **Gmail / SMTP outreach dispatch**, automatic **multi-sheet Excel (`.xlsx`) persistence**, discovery meeting prep briefs, and an AI Sales Copilot—working out of the box with either **MongoDB** or its built-in **in-memory + Excel store**.

---

## Table of Contents

1. [Key Features](#key-features)
2. [System Architecture](#system-architecture)
3. [Tech Stack](#tech-stack)
4. [Quick Start (Local Setup)](#quick-start-local-setup)
5. [Authentication & Demo Credentials](#authentication--demo-credentials)
6. [Email Outreach & Gmail SMTP Guide](#email-outreach--gmail-smtp-guide)
7. [Excel (`.xlsx`) Persistence & Export](#excel-xlsx-persistence--export)
8. [API Reference](#api-reference)
9. [Project Structure](#project-structure)
10. [Optional Database Scripts](#optional-database-scripts)

---

## Key Features

### 1. 3D Neo-Spatial Email Outreach Studio (`/outreach`)
- **Interactive 3D Tilt KPI Cards:** Cursor-tracking `rotateX` / `rotateY` perspective tilt, moving specular glare, floating 3D icon cubes, and SVG sparklines.
- **Bento Data Graphics View (Recharts):**
  - **Pipeline Stage & Outreach Graphics:** Live bar chart of prospect counts across `Researched`, `Outreach`, `Booked`, `Demo`, `Qualified`, and `Won`.
  - **Channel Telemetry Donut:** Real-time ring chart breaking down `SMTP`, `Gmail Compose`, and `Logged` dispatches.
- **3D Prospect Queue & Bulk Selection:** Search prospects, click any lead to auto-load its AI-suggested subject/email, or select multiple leads for batch outreach.
- **Segmented `Compose` / `Live Preview` Studio:** Switch between recessed 3D email inputs (with quick `Cold Intro`, `Follow-Up`, and `Demo Invite` templates) and a live Gmail-style inbox preview card.
- **3 Dispatch Modes:**
  - **Open in Gmail & Save to Excel:** Opens a pre-filled Gmail compose tab in your browser and records the outreach in CRM + Excel.
  - **Log Sent & Save Excel:** Records an outreach sent externally (or via Gmail MCP) and syncs to Excel.
  - **Send via SMTP:** Sends email directly from the backend via Nodemailer (`smtp.gmail.com` or custom SMTP) and syncs to Excel.

### 2. LinkedIn Pipeline Board (`/clients`)
- Kanban board (`Researched`, `Outreach Sent`, `Meeting Booked`, `Demo Held`, `Qualified`, `Closed Won`) and Grid table view.
- Client Dossier modal, inline email modal, and **Export Excel** button.

### 3. Executive Dashboard (`/dashboard`) & Admin Console (`/admin`)
- Daily prospecting KPIs, weekly velocity metrics, upcoming discovery calls, and team activity feed.
- Admin lead pool distribution, CSV/Excel batch lead import, Excel export, and team management (`/admin/leads`, `/admin/users`, `/admin/products`, `/admin/meetings`).

### 4. Product Catalog (`/products`), Meetings (`/meetings`) & AI Copilot (`/assistant`)
- Product pitch kits, ICP guidelines, pricing tiers, interactive pitch deck slides, and objection battlecards.
- Meeting scheduling with automated AE prep briefs.
- AI Sales Copilot powered by Gemini (with deterministic playbook fallback when `GEMINI_API_KEY` is omitted).

---

## System Architecture

```mermaid
flowchart TD
    User["Browser UI (Next.js Client Components)"] -->|"Auth / Session Cookie (JWT)"| Proxy["Middleware Route Protection"]
    User -->|"GET / POST"| OutreachUI["/outreach 3D Studio & Graphics"]
    User -->|"GET / POST"| PipelineUI["/clients, /dashboard, /admin"]

    OutreachUI -->|"/api/outreach & /api/email/send"| Loader["crmDataLoader.ts"]
    OutreachUI -->|"/api/export/excel"| ExcelEngine["excelStore.ts (SheetJS xlsx)"]

    Loader -->|"If MONGODB_URI set"| Mongo["MongoDB Atlas / Mongoose"]
    Loader -->|"Zero-config fallback"| MemStore["salesStore.ts (In-Memory + sample-leads.csv)"]

    Loader -->|"Auto-sync on every dispatch"| ExcelEngine
    ExcelEngine -->|"Writes 3 sheets"| Workbook["data/crm_outreach_data.xlsx"]

    OutreachUI -->|"Direct SMTP (Nodemailer)"| Mailer["mailer.ts (smtp.gmail.com / Custom SMTP)"]
    OutreachUI -->|"Browser Compose / MCP"| Gmail["Google Gmail"]
```

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js `16.2.7` (App Router, Turbopack), React `19.2.4`, TypeScript `5` |
| **Styling** | Custom Glassmorphic + 3D Spatial CSS (`globals.css`, `outreach3d.css`), Light/Dark & Aurora/Ember themes |
| **Data Visualization** | Recharts `3.8.1` (`BarChart`, `PieChart`, `ResponsiveContainer`) + custom SVG sparklines |
| **Excel Processing** | SheetJS `xlsx` `0.18.5` (`.xlsx` workbook read/write/export & `.csv`/`.xlsx` lead import) |
| **Email Transport** | Nodemailer `10.2.1` (auto-configures `smtp.gmail.com` for `@gmail.com` senders) |
| **Auth & Security** | `jose` JWT session cookies, `bcryptjs`, IP rate limiting (`src/lib/rateLimit.ts`) |
| **Database (Optional)** | MongoDB + Mongoose `9.6.3` (falls back seamlessly to `salesStore.ts` + Excel) |

---

## Quick Start (Local Setup)

### 1. Prerequisites
- **Node.js** `18+` or `20+`
- **npm**

### 2. Clone & Install
```bash
git clone https://github.com/hassandeeplearning8-byte/sales-outreach-crm-3d.git
cd sales-outreach-crm-3d
npm install
```

### 3. Configure Environment (Optional)
Copy `.env.local.example` to `.env.local` if you want direct backend SMTP sending, MongoDB persistence, or live Gemini AI enrichment:

```bash
cp .env.local.example .env.local
```

```env
# Optional: Omit to run on built-in in-memory + Excel storage
# MONGODB_URI=your_mongodb_connection_string

# Optional: JWT signing secret (min 32 characters)
# JWT_SECRET=your_jwt_secret_key_min_32_chars

# Optional: Google Gemini API key for AI Copilot
# GEMINI_API_KEY=your_gemini_api_key

# Gmail SMTP for direct "Send via SMTP" on /outreach
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_16_char_gmail_app_password
```

> **Zero-Config Mode:** If `.env.local` is omitted, the app runs immediately using `public/sample-leads.csv`, in-memory state, `data/crm_outreach_data.xlsx` persistence, and deterministic AI playbooks.

### 4. Run the Development Server
```bash
npm run dev
```
Open **http://localhost:3000** in your browser.

---

## Authentication & Demo Credentials

Sign in at **`/login`** (`src/app/api/auth/login/route.ts`):

| Field | Value |
| :--- | :--- |
| **Work Email** | `admin@gmail.com` |
| **Password** | `admin@gmail.com` |

> **Tip:** To change the admin credentials, update `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `src/app/api/auth/login/route.ts`.

---

## Email Outreach & Gmail SMTP Guide

You can send outreach from **`/outreach`** or the **`/clients`** email modal in three ways:

1. **Direct SMTP (`Send via SMTP`):**
   - Enable 2-Step Verification on your Google Account and create a 16-character **App Password** at [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords).
   - Set `SMTP_USER` and `SMTP_PASS` in `.env.local` and restart `npm run dev`.
   - `src/lib/email/mailer.ts` automatically detects `@gmail.com` / `@googlemail.com` addresses and connects to `smtp.gmail.com` on port `465`.
2. **Gmail Browser Compose (`Open in Gmail & Save to Excel`):**
   - Works without `.env.local`—opens Gmail in a new tab pre-filled with recipient, subject, and body while logging the touchpoint to CRM and Excel.
3. **External / Google MCP Logging (`Log Sent & Save Excel`):**
   - If you send emails through an external client or Antigravity's Gmail MCP integration, click **Log Sent & Save Excel** (or select multiple prospects for bulk logging) to advance lead stages and record the dispatch.

---

## Excel (`.xlsx`) Persistence & Export

Every outreach action and manual save writes a multi-sheet workbook to **`data/crm_outreach_data.xlsx`** (`src/lib/excelStore.ts`):

| Sheet Name | Contents |
| :--- | :--- |
| **`Leads`** | ID, Company Name, Domain, Industry, Company Size, Location, Contact Name/Title/Email/Phone, Stage, Assigned Intern, Deal Value, Recommended Angle, Notes, Updated At |
| **`Email Outreach`** | Outreach ID, Sent At, Lead ID, Company, Contact, Recipient Email, Subject, Message Body, Channel (`SMTP` / `GMAIL_COMPOSE` / `LOGGED`), Status (`SENT` / `QUEUED_GMAIL` / `FAILED`), Sent By, Error |
| **`Meetings`** | ID, Company, Contact, Title, Type, Date, Start Time, Duration, Host, Status, Meeting Link |

- **Automatic Persistence:** On server restart without MongoDB, `salesStore.ts` reloads previously logged outreach entries from `data/crm_outreach_data.xlsx`.
- **Manual Save & Download:** Use **Save to Excel** (`POST /api/export/excel`) or **Download .xlsx** (`GET /api/export/excel`) on `/outreach`, `/clients`, or `/admin/leads`.

---

## API Reference

| Endpoint | Methods | Description |
| :--- | :--- | :--- |
| `/api/auth/login` | `POST` | Authenticates user with rate limiting and sets `session` JWT cookie |
| `/api/auth/logout`, `/api/auth/me` | `POST`, `GET` | Clears session cookie / returns active session user |
| `/api/clients`, `/api/clients/[id]` | `GET`, `POST`, `PATCH`, `DELETE` | CRUD operations for CRM leads (MongoDB + `salesStore` fallback) |
| `/api/clients/batch`, `/api/clients/research` | `POST` | Batch CSV/Excel lead import and AI domain/LinkedIn enrichment |
| `/api/outreach` | `GET`, `POST` | Fetches outreach logs, SMTP/Excel status; dispatches single or bulk emails & syncs Excel |
| `/api/email/send` | `POST` | Sends single lead email via SMTP, advances lead stage, and syncs Excel |
| `/api/export/excel` | `GET`, `POST` | Downloads `crm_outreach_data.xlsx` (`GET`) or writes snapshot to disk (`POST`) |
| `/api/meetings`, `/api/meetings/[id]` | `GET`, `POST`, `PATCH`, `DELETE` | Discovery call scheduling and prep briefs |
| `/api/products`, `/api/products/[id]` | `GET`, `POST`, `PATCH`, `DELETE` | Product catalog, pitch decks, and objection battlecards |
| `/api/dashboard/stats`, `/api/analytics` | `GET` | Pipeline metrics, conversion rates, and activity feed |
| `/api/assistant/query`, `/api/assistant/actions` | `POST` | AI Sales Copilot chat & action helpers |

---

## Project Structure

```text
.
├── .env.local.example          # Environment template (SMTP, MongoDB, JWT, Gemini)
├── public/
│   └── sample-leads.csv        # Default seed dataset loaded when MongoDB is unconfigured
├── scripts/                    # Optional MongoDB Atlas seeding & maintenance utilities
└── src/
    ├── middleware.ts           # JWT session protection for pages & API routes
    ├── app/
    │   ├── login/              # Workspace login page
    │   ├── dashboard/          # Executive outbound dashboard
    │   ├── clients/            # LinkedIn pipeline Kanban & grid board
    │   ├── outreach/           # 3D Neo-Spatial Email Outreach Studio + outreach3d.css
    │   ├── products/           # Product pitch suites & battlecards
    │   ├── meetings/           # Discovery meeting scheduler & prep briefs
    │   ├── assistant/          # AI Sales Copilot
    │   ├── admin/              # Admin console (leads, meetings, products, users)
    │   └── api/                # Next.js App Router API endpoints
    ├── components/             # DashboardShell, Sidebar, ThemeProvider, SvgIcons, etc.
    ├── lib/
    │   ├── auth.ts             # JWT sign/verify & cookie helpers
    │   ├── crmDataLoader.ts    # Unified MongoDB/memory loader & outreach-to-Excel sync
    │   ├── excelStore.ts       # Multi-sheet .xlsx workbook generator & disk persistence
    │   ├── salesStore.ts       # In-memory CRM store initialized from sample-leads.csv
    │   └── email/mailer.ts     # Nodemailer SMTP transporter (with Gmail auto-detection)
    └── models/                 # Mongoose schemas (ClientLead, Meeting, Product, User, etc.)
```

---

## Optional Database Scripts

If you connect a MongoDB instance via `MONGODB_URI`, utility scripts in `scripts/` can seed or clean collections:

```bash
# PowerShell example
$env:MONGODB_URI="your_mongodb_connection_string"
node scripts/seed-atlas.js
```

---

## Scripts

```bash
npm run dev     # Start Next.js development server
npm run build   # Build production bundle
npm run start   # Start production server
npm run lint    # Run ESLint
```
