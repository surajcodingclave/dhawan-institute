# EduClave

**EduClave** is a complete school management system for CBSE and similar schools. It includes a public school website, online admissions, and role-based portals for administration, teaching, finance, library, students, and parents.

Built and delivered by [CodingClave](https://codingclave.com).

---

## Features

### Public website
- School homepage with CMS-driven content (hero, about, facilities, gallery, announcements)
- About, Academics, Facilities, Gallery, Contact, and Admissions pages
- Online admission application wizard with application status tracking
- Contact / admission inquiry forms

### Role-based portals
| Role | Capabilities |
|------|----------------|
| **Super Admin** | Schools, users, website CMS, academic config, fee setup, system settings, reports |
| **Admin / Principal** | Students, families & siblings, staff, attendance, academics, fees, timetable, transport, communication, admissions, reports |
| **Teacher** | Class attendance, marks entry, report cards, assignments, timetable, students, communication, leave |
| **Accountant** | Fee collection, family fees, fee structure, receipts, expenses, payroll, financial reports |
| **Librarian** | Catalog, issue / return, members, overdue books, reports |
| **Student** | Profile, attendance, results, timetable, assignments, library, fees, transport |
| **Parent** | Children overview, attendance, academics, fees, communication, transport, leave applications |

### Data & persistence
All modules save to the browser (`localStorage`) through Zustand stores. Adding students, collecting fees, issuing books, updating the website CMS, and submitting admissions are fully interactive and persist across refresh.

---

## Tech stack

- **Framework:** Next.js 16 (App Router)
- **UI:** React 19, Tailwind CSS 4, shadcn/ui
- **State:** Zustand (persisted)
- **Charts:** Recharts
- **Language:** TypeScript

---

## Requirements

- Node.js **20+** (recommended)
- npm **10+**

---

## Getting started

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Production build

```bash
npm run build
npm start
```

---

## Login credentials

Use the role cards on the login page, or sign in with:

| Role | Email | Password |
|------|-------|----------|
| Super Admin | `superadmin@dhawaninstitute.com` | `DemoLogin@2026` |
| Admin | `admin@dhawaninstitute.com` | `DemoLogin@2026` |
| Student | `student@dhawaninstitute.com` | `DemoLogin@2026` |
| Parent | `parent@dhawaninstitute.com` | `DemoLogin@2026` |
| Teacher | `teacher@dhawaninstitute.com` | `DemoLogin@2026` |

Click the matching role card on the login page to autofill. These accounts are created/reset on first login when the database is available. Set `DISABLE_DEMO_LOGINS=true` to skip that.

Login URL: [http://localhost:3000/login](http://localhost:3000/login)

---

## Project structure

```
src/
  app/                    # Next.js App Router pages
    (website)/            # Public site (about, admissions, contact, …)
    dashboard/            # Role dashboards
    login/                # Authentication
  components/             # Shared UI, dashboard shell, website chrome
  data/                   # Initial school dataset
  hooks/                  # Client hooks (current student, family, teacher)
  lib/
    stores/               # Zustand domain stores (persisted)
    constants.ts          # School & app constants
    export.ts             # CSV / JSON download helpers
```

---

## Useful scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Development server (default: port 3000) |
| `npm run build` | Production build |
| `npm start` | Serve production build |
| `npm run lint` | ESLint |

---

## Configuration notes

1. **Local persistence:** School records are saved in the browser. Clearing site data restores the initial dataset.
2. **Integrations:** SMS, email, and payment provider keys can be saved under Super Admin → System Settings. Connect live provider credentials when going live with those services.
3. **Transport GPS:** Route schedules, stops, and live status cards are included. Optional GPS map overlay activates when vehicle trackers are linked.
4. **School branding:** Default data is for *Delhi Public Academy* (Lucknow). Update Website CMS and System Settings for your campus.

---

## Support

**CodingClave**  
Website: [https://codingclave.com](https://codingclave.com)  
Product: [School Management Software](https://codingclave.com/software/school-management-software-in-lucknow)
