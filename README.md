# Tololus Global Resources (TGR)

Corporate website, CMS, and management platform (HR, recruitment, support) on Express + Knex + MySQL + React.

## Links

| | |
|---|---|
| **Live site** | https://tololus.com |
| **Repository** | https://github.com/tedris94/Tololus |
| **Releases** | https://github.com/tedris94/Tololus/releases |
| **Issues** | https://github.com/tedris94/Tololus/issues |

## Security notes

- Never commit `.env`, `DEMO_USERS_PASSWORDS.txt`, or real credentials.
- `npm run` demo helpers generate passwords at runtime and write them only to the local (gitignored) password sheet.
- If demo accounts ever existed with previously shared passwords, rotate or disable them in production.

## Requirements

- Node.js 18+
- MySQL / MariaDB

## Setup

```bash
cp .env.example .env
# Edit DB_* and JWT_SECRET
npm install
cd client && npm install && cd ..
npm run migrate
npm run seed
npm run create-admin   # creates a local admin if needed
npm run dev
```

Production build:

```bash
npm run build
npm start
```

## Environment

See `.env.example`. Important flags:

| Variable | Purpose |
|----------|---------|
| `JWT_SECRET` | Required in production |
| `CLIENT_URL` | Public site URL (emails, cookies) |
| `EMAIL_ENABLED` + `SMTP_*` | When SMTP is valid, invite/verify/reset/notification emails send; otherwise flows still persist tokens and skip send |
| `PRIVATE_UPLOAD_DIR` | HR / CV / ticket files (authorized download only) |
| `SEED_DEV_ACCOUNTS` | Optional local helpers only — never enable in production |

**There are no default production admin passwords.** Use `npm run create-admin` or staff invite.

## Auth model

- **Staff**: invitation-only (`POST /api/auth/invite` → `/invite/:token`)
- **Public register**: creates `registered_user` or `job_applicant` only
- Session: JWT in httpOnly cookie
- Authorization: roles → capabilities (`requireCapability`)

### Seeded roles (summary)

| Role | Typical access |
|------|----------------|
| Super Administrator | All capabilities |
| Administrator | All except `roles.manage` |
| HR Manager / Officer | Employees, leave, jobs, applications |
| Content Manager / Editor | CMS |
| Support Manager / Agent | Tickets, enquiries |
| Employee | Own leave / tickets |
| Registered User / Job Applicant | Low privilege |

Capability matrix is editable under **Admin → Roles** (`roles.manage`).

## Key URLs

| Path | Description |
|------|-------------|
| `/` | Public marketing site |
| `/careers` | Public vacancies |
| `/careers/:slug` | Vacancy + apply (CV upload) |
| `/login` `/register` `/forgot-password` | Account flows |
| `/admin` | Capability-aware app shell |

## Migrations & seeds

```bash
npm run migrate
npm run seed          # roles, capabilities, leave types; maps legacy admins
```

## Email

Verification, password reset, and staff invites always store hashed tokens first. Mail is sent only when `EMAIL_ENABLED=true` and `SMTP_HOST` / `SMTP_FROM` are set; otherwise the mailer logs a skip.

## Private files

Public marketing media: `/uploads/...`  
HR docs, CVs, ticket attachments: `GET /api/admin/files/:id` (auth + ownership/capability checks).

## Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | API + Vite client |
| `npm run build` | Client + server compile |
| `npm run migrate` / `seed` | Database |
| `npm run create-admin` | Interactive admin user |
| `npm run test:api` | Smoke API tests (server must be configured) |
