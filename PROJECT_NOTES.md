# Easy to Fill — e-Mitra Form Management Platform

## 🚀 Quick Start
```bash
# Start the development server
npm run dev
```
Open: [http://localhost:3000/login](http://localhost:3000/login)

---

## 🔑 Login Credentials

### 1. e-Mitra Operator (Kiosk Portal)
- **Email:** `sharma@kiosk.in`
- **Password:** `kiosk12345`
- **Portal:** `/operator`
- **Features:** 36 Government forms, PDF form filling with pixel-perfect Hindi font rendering, WhatsApp one-time share links, Saved & Printed submissions.

### 2. Super Admin (Full Control)
- **Email:** `admin@easytofill.in`
- **Password:** `admin12345`
- **Portal:** `/admin`
- **Features:** Operator management, Form templates management, Security & Audit logs, Support tickets.

---

## 🗄️ Database Setup
- **PostgreSQL Database:** Hosted on Neon (`emitra_db`)
- **ORM:** Drizzle ORM
- **Commands:**
  - `npx drizzle-kit push` (Push schema changes)
  - `npm run seed` (Seed 36 forms, PDF templates, and default accounts)

---

## 📁 Key Directories & Assets
- `public/fonts/`: Contains `NotoSans-Regular.ttf` and `NotoSansDevanagari-Regular.ttf` for Hindi/Devanagari PDF generation.
- `data/templates/`: Generated PDF template files for each of the 36 government forms.
- `src/server/seed.ts`: Seeds database with forms, templates, admin, and operator accounts.
- `data/ADMIN_CREDENTIALS.txt`: Backup record of credentials.
