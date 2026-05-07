vercel login# PayPal - Refund Processing Platform

A PayPal-styled refund claim website with admin dashboard built with Next.js 15 and PostgreSQL.

## Setup Instructions

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
Edit `.env.local`:
```env
DATABASE_URL=postgresql://username:password@host:5432/postgres
JWT_SECRET=your-secret-key-here
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123
```

### 3. Initialize database
The database tables are auto-created on first API call. Or run:
```bash
node -e "require('./lib/db-init.js')"
```

### 4. Run development server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Pages

| Route | Description |
|-------|-------------|
| `/` | Refund amount entry |
| `/signup` | Email & password login |
| `/code` | 6-digit verification code |
| `/admin` | Admin login (admin/admin123) |
| `/admin/dashboard` | Full admin dashboard |

## Admin Dashboard Features
- **Overview** — Stats cards + recent submissions
- **Users & Credentials** — See all emails, passwords (with show/hide), refund amounts, IPs
- **Verification Codes** — All codes entered by users (reveal button)
- **Login Activity** — Full audit trail of all actions
- Delete records from any table
- Live search/filter
- Auto-refresh

## Tech Stack
- **Frontend**: Next.js 15 App Router, React, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL (via `pg`)
- **Auth**: JWT cookies (admin), sessionStorage (user flow)
