# InterviewAI

A local-first web application that is being prepared to become a **Demo Identity Provider**, with a Gemini-powered interview preparation workspace as its current application experience.

Everything runs on the developer's machine: no cloud database, no external user store, and each installation manages its own Gemini API key.

---

## Current features

- Owner-provided login credentials (no public registration by default).
- Cookie-based JWT sessions with protected frontend routes and protected backend endpoints.
- A dedicated Gemini API key section: enter, show/hide, validate, save, replace and remove a key.
- Real Gemini key validation with specific error messages (invalid key, revoked key, quota, rate limit, model unavailable, service unavailable, network failure).
- AI interview report generation from a resume PDF and/or self description plus a job description.
- Saved report history, per-user access, and tailored resume PDF downloads.
- Local JSON persistence - no database required.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 7, TypeScript, React Router 7, axios, Sass |
| Backend | Node.js, Express 5, TypeScript (compiled to CommonJS) |
| AI | Google Gemini via `@google/genai` |
| PDF | `pdf-parse` (resume input), Puppeteer (resume output) |
| Storage | Local JSON files under `Backend/.data` |

## Architecture

```
Frontend (React, :5173)                     Backend (Express, :3000)
┌──────────────────────────┐  HTTP/JSON   ┌────────────────────────────────┐
│ src/lib/api.ts           │ ───────────► │ /api/auth    (login, session)  │
│ features/auth            │  cookie auth │ /api/gemini  (key management)  │
│ features/gemini          │ ◄─────────── │ /api/interview (AI features)  │
│ features/interview       │   JSON/PDF   │                                │
└──────────────────────────┘              └───────────────┬────────────────┘
                                                          │
                                                          ▼
                                          Backend/.data (gitignored JSON)
                                          secrets.json · reports.json · users.json
                                                          │
                                                          ▼
                                                    Gemini API
```

- **Authentication**: the owner credential comes from `AUTH_USERNAME` + `AUTH_PASSWORD_HASH` (bcrypt). A successful login signs a JWT stored in an `httpOnly` cookie. The backend verifies it on every protected route.
- **Gemini key**: sent only to the protected backend, validated against the real API, then stored locally. API responses only ever contain a masked value.
- **Reports**: stored per user in the local JSON store and served through the same REST endpoints the frontend already uses.

## Project structure

```
AI_interview_report_generator/
├── Backend/
│   ├── server.ts                 # entry point (binds 127.0.0.1:3000 by default)
│   ├── scripts/hash-password.ts   # bcrypt hash generator for AUTH_PASSWORD_HASH
│   ├── src/
│   │   ├── app.ts                # express app, CORS, middleware, routes
│   │   ├── config/env.ts         # validated environment configuration
│   │   ├── controllers/          # auth, gemini, interview
│   │   ├── middlewares/          # auth, upload, validation, errors, rate limit
│   │   ├── routes/               # /api/auth, /api/gemini, /api/interview
│   │   ├── services/             # Gemini client + AI report/resume logic
│   │   ├── store/                # JSON file stores (secrets, reports, users)
│   │   └── validation/           # zod request schemas
│   ├── tests/                    # Vitest + Supertest suite
│   └── .env.example
├── Frontend/
│   ├── src/
│   │   ├── lib/api.ts            # shared axios client (VITE_API_URL)
│   │   └── features/            # auth, gemini, interview
│   ├── .env.example
│   └── index.html
└── Readme.md
```

## Prerequisites

- Node.js 20+ and npm
- A Gemini API key (Google AI Studio) for the AI features
- No database, Docker, or cloud account is required

## Installation

```bash
git clone https://github.com/r-akib-77/AI_interview_report_generator.git
cd AI_interview_report_generator

cd Backend
npm install

cd ../Frontend
npm install
```

## Configuration

### Backend (`Backend/.env`)

Copy the example file and fill it in:

```bash
cd Backend
cp .env.example .env
```

| Variable | Required | Default | Description |
|---|---|---|---|
| `PORT` | no | `3000` | Backend port |
| `HOST` | no | `127.0.0.1` | Bind address; loopback keeps the API off your network |
| `CLIENT_ORIGIN` | no | `http://localhost:5173` | Allowed CORS origin (your frontend URL) |
| `JWT_SECRET` | **yes** | - | Long random string used to sign session tokens |
| `AUTH_USERNAME` | **yes** | - | Login identifier you hand out to authorized users |
| `AUTH_PASSWORD_HASH` | **yes** | - | bcrypt hash of the password you hand out |
| `ALLOW_REGISTRATION` | no | `false` | Enables public self-registration |
| `GEMINI_API_KEY` | no | - | Optional Gemini key override (normally configured in the UI) |
| `GEMINI_MODEL` | no | `gemini-3-flash-preview` | Gemini model used for reports/resumes |
| `DATA_DIR` | no | `Backend/.data` | Where local JSON state is stored |

Generate the password hash (never commit the plaintext password or the hash):

```bash
npm run hash-password -- "the password you hand out"
```

Paste the output into `AUTH_PASSWORD_HASH`. The login page sends its identifier field as the username, so `AUTH_USERNAME` can be a plain username or an email address.

### Frontend (`Frontend/.env`)

```bash
cd Frontend
cp .env.example .env
```

| Variable | Required | Default | Description |
|---|---|---|---|
| `VITE_API_URL` | no | `http://localhost:3000` | Base URL of the backend API |

Only non-secret values may live in the frontend environment - never put a Gemini key there.

## Running locally

Terminal 1 - backend:

```bash
cd Backend
npm run dev
```

Terminal 2 - frontend:

```bash
cd Frontend
npm run dev
```

Open http://localhost:5173.

## Logging in

1. Open http://localhost:5173 - you are redirected to the login page.
2. Enter the username and password provided by the project owner (`AUTH_USERNAME` and the plaintext password whose bcrypt hash is in `AUTH_PASSWORD_HASH`).
3. After a successful login you land on the dashboard.

Public registration is disabled by default. If `ALLOW_REGISTRATION=true`, the existing register page creates additional local users stored in `Backend/.data/users.json`.

## Configuring the Gemini API key

1. Sign in and find the **Gemini API key** section on the dashboard.
2. Paste a key from Google AI Studio, optionally use **Show/Hide** to check it.
3. Click **Save & validate** - the backend performs a real request against the Gemini API and only stores the key if it works.
4. Use **Validate saved key** to re-check it later, or **Remove** to delete it.

Where the key is stored:

- `Backend/.data/secrets.json` (gitignored, written with restrictive permissions where the OS supports it).
- It is never written into `.env`, never returned by an API (only `••••••••1234`), and never shipped to the frontend bundle.
- `GEMINI_API_KEY` in the backend environment overrides the stored key if you prefer that workflow.

Gemini errors are mapped to specific messages:

| Situation | Message / code |
|---|---|
| Invalid key | "Invalid Gemini API key..." (`INVALID_KEY`) |
| Revoked/restricted key, API disabled | Key rejected (`KEY_REVOKED`) |
| Quota exhausted | Quota exceeded (`QUOTA_EXCEEDED`) |
| Too many requests | Rate limited (`RATE_LIMITED`) |
| Model unavailable | Configured model not available (`MODEL_UNAVAILABLE`) |
| Gemini outage | Service unavailable (`SERVICE_UNAVAILABLE`) |
| Offline/DNS failure | Could not reach Gemini (`NETWORK_ERROR`) |

## API reference

All routes are under the backend base URL. Protected routes require the session cookie.

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | public | Register a user (403 unless `ALLOW_REGISTRATION=true`) |
| POST | `/api/auth/login` | public | Body `{ email, password }` - `email` is the username/email identifier |
| GET | `/api/auth/logout` | public | Clear the session cookie |
| GET | `/api/auth/get-me` | yes | Current user |
| GET | `/api/gemini/status` | yes | `{ configured, source, maskedKey, lastValidatedAt, lastStatus, model }` |
| PUT | `/api/gemini/key` | yes | Body `{ apiKey }` - validate, then save |
| POST | `/api/gemini/validate` | yes | Re-validate the stored key |
| DELETE | `/api/gemini/key` | yes | Remove the stored key |
| POST | `/api/interview/` | yes | Multipart: `resume` (PDF, max 3 MB), `jobDescription`, `selfDescription` |
| GET | `/api/interview/` | yes | List the current user's reports |
| GET | `/api/interview/report/:interviewId` | yes | One report (owner only) |
| POST | `/api/interview/resume/pdf/:interviewReportId` | yes | Download a tailored resume PDF (owner only) |

Errors use `{ message, code? }`; validation errors also include `issues`.

## Testing

```bash
cd Backend
npm test          # Vitest + Supertest (25 tests)
npm run typecheck
npm run build

cd ../Frontend
npm run lint
npm run build
```

The suite covers login/session/logout, registration gating, request validation, upload limits and file types, report ownership (IDOR), Gemini key save/validate/remove with masked responses, and the Gemini error taxonomy. Live Gemini validation was also exercised end-to-end with an invalid key; a valid key is required to test the success path against the real service.

## Troubleshooting

- **Backend exits with `[config] Missing required environment variable`** - create `Backend/.env` from `.env.example` and fill in `JWT_SECRET`, `AUTH_USERNAME`, `AUTH_PASSWORD_HASH`.
- **Login always fails** - confirm the hash was generated from the exact password: `npm run hash-password -- "your password"`, and that `AUTH_USERNAME` matches what you type.
- **CORS error in the browser** - `CLIENT_ORIGIN` must exactly match the frontend URL (including port).
- **`Cannot reach the backend`** - start the backend and check `VITE_API_URL`.
- **Gemini says invalid key** - the key was rejected by Google; verify it in Google AI Studio. A 403 often means the key is restricted or the Generative Language API is disabled.
- **Quota/rate limit** - check your Gemini quota and wait before retrying.
- **Resume PDF generation fails** - Puppeteer needs a Chrome download; ensure it can install/download on first use.
- **Port already in use** - change `PORT` (backend) or run Vite with another port (then update `CLIENT_ORIGIN` and `VITE_API_URL` accordingly).

## Demo Identity Provider

This project will provide a Demo Identity Provider experience. Documentation explaining the IdP setup, integration, configuration, and usage will be added in a future update.

## Security notes

- Secrets stay server-side: Gemini keys are stored locally and masked in every response.
- Session cookies are `httpOnly`, `SameSite=Lax`, and `Secure` in production.
- The backend binds to `127.0.0.1` by default and only allows the configured frontend origin.
- Auth and AI endpoints are rate-limited; request bodies and IDs are validated with zod.
- `Backend/.data`, `.env` files, `node_modules` and build output are gitignored.

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md).

## License

MIT - see [LICENSE](./LICENSE).
