# InterviewAI - Complete Project Documentation

Local-first AI interview preparation workspace, being prepared as a **Demo Identity Provider**.
All diagrams and screenshots in this document reflect the current implementation.

- Backend: Express 5 + TypeScript (`127.0.0.1:3000`)
- Frontend: React 19 + Vite 7 + TypeScript (`localhost:5173`)
- Storage: local JSON files (no database)
- AI: Google Gemini, with a user-supplied API key

---

## 1. Project Overview

InterviewAI is a full-stack web application that runs entirely on a developer's machine.
A developer receives login credentials from the project owner, starts the backend and frontend locally, signs in, configures their own Gemini API key, and uses the AI interview preparation features.

The application currently delivers:

- owner-gated authentication with cookie-based JWT sessions,
- a Gemini API key configuration panel with real key validation,
- AI interview report generation from a resume PDF and/or self description plus a job description,
- per-user report history and tailored resume PDF downloads,
- local file-based persistence with no external database.

The project is intended to grow into a **Demo Identity Provider (IdP)**. That direction is documented in [Section 24](#24-demo-identity-provider), but no IdP-specific functionality is implemented yet.

## 2. Project Goals

- Run the complete application locally with no cloud database and no Docker.
- Let each installation manage its own configuration and Gemini API key.
- Keep secrets on the backend only: never in frontend code, API responses, or Git.
- Provide a clear login gate using credentials distributed by the project owner.
- Validate Gemini keys against the real API and surface precise, safe error messages.
- Prepare the repository for open-source distribution and a future Demo IdP release.

## 3. Features

### Implemented

- Owner-provided credentials (`AUTH_USERNAME` + bcrypt `AUTH_PASSWORD_HASH`).
- Optional local user registration (disabled by default via `ALLOW_REGISTRATION`).
- JWT session in an `httpOnly`, `SameSite=Lax` cookie (8-hour expiry, `Secure` in production).
- Protected frontend routes and protected backend endpoints.
- Gemini API key panel: paste, show/hide, save & validate, re-validate, replace, remove.
- Gemini key validation through a real `models.get` call.
- Structured Gemini error taxonomy (invalid, revoked, quota, rate limit, model, outage, network).
- Interview report generation (match score, technical/behavioral questions, skill gaps, preparation plan).
- Resume PDF generation through Puppeteer.
- Report ownership enforcement (a user cannot read another user's report or resume).
- Local JSON persistence with atomic writes.
- Request validation with zod, centralized JSON error handling, in-memory rate limiting.
- Backend test suite: 25 Vitest + Supertest tests.
- Frontend lint, typecheck and production build.

### Not implemented yet

- Demo IdP flows (client registration, consent, OAuth/OIDC-style endpoints, discovery documents, etc.). The IdP requirements will be provided in a later phase.

## 4. Technology Stack

| Area | Technology | Notes |
|---|---|---|
| Frontend | React 19, React DOM 19 | SPA |
| Frontend tooling | Vite 7, TypeScript (strict), ESLint 9 | `tsc -b && vite build` |
| Routing | React Router 7 (`react-router`) | Browser router with protected routes |
| HTTP client | axios | Shared client in `src/lib/api.ts` |
| Styling | Sass (SCSS) | Design tokens as CSS variables |
| Backend | Node.js, Express 5 | TypeScript compiled to CommonJS |
| Validation | zod | Request bodies, params, AI response schema |
| Auth | jsonwebtoken, bcryptjs, cookie-parser | JWT cookie sessions |
| Uploads | multer | In-memory storage, PDF only, 3 MB |
| PDFs | pdf-parse (v2), Puppeteer | Resume input and output |
| AI | @google/genai | Gemini (`gemini-3-flash-preview` by default) |
| Storage | Node.js `fs` | JSON files under `Backend/.data` |
| Tests | Vitest, Supertest | `Backend/tests` |

## 5. System Architecture

```mermaid
flowchart LR
    subgraph Client["Frontend - React 19 + Vite - localhost:5173"]
        Pages["Pages: Login, Register, Home, Interview"]
        Contexts["Contexts: Auth, Interview"]
        Services["API services (axios)"]
        Pages --> Contexts --> Services
    end

    subgraph Server["Backend - Express 5 + TypeScript - 127.0.0.1:3000"]
        MW["Middlewares: authUser, zod validation, rate limit, upload"]
        Auth["/api/auth"]
        Gemini["/api/gemini"]
        Interview["/api/interview"]
        GeminiSvc["gemini.service.ts"]
        AISvc["ai.service.ts"]
        Store["JsonStore - Backend/.data"]
        MW --> Auth
        MW --> Gemini
        MW --> Interview
        Gemini --> GeminiSvc
        Interview --> AISvc --> GeminiSvc
        Auth --> Store
        Gemini --> Store
        Interview --> Store
    end

    Services -- "HTTP JSON + session cookie" --> MW
    GeminiSvc -- "HTTPS" --> GoogleGemini["Google Gemini API"]
```

No database appears in the diagram because none is used. All state lives in JSON files inside the installation directory.

### Project structure

```mermaid
flowchart TD
    Root["AI_interview_report_generator/"]
    Root --> Backend["Backend/"]
    Root --> Frontend["Frontend/"]
    Root --> Docs["Readme.md · DOCUMENTATION.md · CONTRIBUTING.md · LICENSE"]

    Backend --> BE1["server.ts (bootstrap)"]
    Backend --> BE2["src/app.ts (Express app)"]
    Backend --> BE3["src/routes/"]
    Backend --> BE4["src/controllers/"]
    Backend --> BE5["src/services/"]
    Backend --> BE6["src/store/"]
    Backend --> BE7["src/middlewares/"]
    Backend --> BE8["src/validation/"]
    Backend --> BE9["tests/ (Vitest)"]

    BE3 --> BE4
    BE4 --> BE5
    BE4 --> BE6
    BE7 --> BE3

    Frontend --> FE1["index.html + src/main.tsx"]
    Frontend --> FE2["src/App.tsx + app.routes.tsx"]
    Frontend --> FE3["src/features/auth/"]
    Frontend --> FE4["src/features/gemini/"]
    Frontend --> FE5["src/features/interview/"]
    Frontend --> FE6["src/lib/api.ts"]
    Frontend --> FE7["src/style.scss + feature styles"]
```

## 6. Frontend Architecture

The frontend is a single-page React application organized by feature.

```
Frontend/src/
├── main.tsx                     # React root, imports global styles
├── App.tsx                      # AuthProvider > InterviewProvider > RouterProvider
├── app.routes.tsx               # Route table with protected routes
├── types.ts                     # Shared domain types
├── lib/api.ts                   # Shared axios instance (VITE_API_URL) + error helper
├── components/
│   ├── Brand.tsx
│   └── Loader.tsx
├── utils/format.ts              # Date/score formatting helpers
├── features/
│   ├── auth/
│   │   ├── auth.context.tsx     # Auth state + one-time session bootstrap
│   │   ├── hooks/useAuth.ts     # login/register/logout handlers
│   │   ├── services/auth.api.ts
│   │   ├── components/Protected.tsx
│   │   └── pages/{Login,Register}.tsx
│   ├── gemini/
│   │   ├── components/GeminiKeyPanel.tsx
│   │   ├── hooks/useGemini.ts
│   │   ├── services/gemini.api.ts
│   │   └── style/gemini.scss
│   └── interview/
│       ├── interview.context.tsx
│       ├── hooks/useInterview.ts
│       ├── services/interview.api.ts
│       ├── pages/{Home,Interview}.tsx
│       └── style/{home,interview}.scss
└── style.scss                   # Tokens, reset, shared primitives
```

Key points:

- **Routing**: `/login`, `/register`, `/` (dashboard, protected), `/interview/:interviewId` (protected).
- **Session state**: `AuthProvider` calls `GET /api/auth/get-me` once on load and exposes `user`, `loading` and `error` to the whole app.
- **Data state**: `InterviewProvider` holds the report list, the active report and loading/error state used by the dashboard and report page.
- **API layer**: one axios instance with `withCredentials: true`; the base URL comes from `VITE_API_URL` (fallback `http://localhost:3000`).
- **Styling**: an editorial/print design system driven by CSS variables in `style.scss`; feature styles are co-located and imported by their pages.

## 7. Backend Architecture

```
Backend/
├── server.ts                     # Loads env, creates the HTTP listener (host/port), graceful shutdown
├── src/
│   ├── app.ts                    # Express app: security headers, JSON, cookies, CORS, routes, error handlers
│   ├── config/env.ts             # dotenv + validation of required variables
│   ├── routes/                   # auth.routes, gemini.routes, interview.routes
│   ├── controllers/              # auth.controller, gemini.controller, interview.controller
│   ├── middlewares/              # auth, error, file upload, security/rate limit, validation
│   ├── services/                 # gemini.service (client/validation/errors), ai.service (prompts, PDF)
│   ├── store/                    # jsonStore, secretStore, userStore, reportStore
│   ├── validation/schemas.ts     # zod schemas
│   └── types/express.d.ts        # req.user augmentation
├── scripts/hash-password.ts      # bcrypt hash generator
├── tests/                        # Vitest + Supertest suite
└── tsconfig.json                # CommonJS output to dist/
```

Request lifecycle:

1. Security headers and CORS (`CLIENT_ORIGIN`).
2. Route-level middleware: `authUser` (JWT cookie), rate limiter, multer (uploads), zod validation.
3. Controller executes business logic through a service or store.
4. Errors are forwarded to the central JSON error handler.

The backend is intentionally database-free: `JsonStore` serializes reads/writes with a queue, writes to a temp file and renames it (atomic), and applies `0600` permissions where supported.

## 8. Authentication and Authorization

### Credential sources

- **Owner credential**: `AUTH_USERNAME` and `AUTH_PASSWORD_HASH` from the backend environment. This is the login the project owner distributes.
- **Local users** (optional): when `ALLOW_REGISTRATION=true`, the existing register endpoint stores users in `Backend/.data/users.json` with bcrypt hashes.

### Login

1. `POST /api/auth/login` with `{ email, password }`. The `email` field is the login identifier (it accepts a username or an email address).
2. The backend finds the owner credential or a local user.
3. `bcrypt.compare` verifies the password.
4. A JWT is signed with `JWT_SECRET` (`{ id, username }`, 8-hour expiry).
5. The token is set in the `token` cookie: `httpOnly`, `SameSite=Lax`, `Secure` in production, 8-hour max age.

### Authorization

- `authUser` verifies the cookie JWT on every protected route and attaches `req.user`.
- Interview report endpoints scope data by `req.user.id`, so one user cannot read another user's reports or resume PDFs.

### Logout

`GET /api/auth/logout` clears the cookie. There is no server-side session store or refresh token: the JWT stays valid until it expires (8 hours) even if the cookie is cleared. This is a deliberate simplification for a local demo.

## 9. Gemini API Integration

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/gemini/status` | GET | `{ configured, source, maskedKey, lastValidatedAt, lastStatus, model }` |
| `/api/gemini/key` | PUT | Validate `{ apiKey }` with Gemini, then save it |
| `/api/gemini/validate` | POST | Re-validate the stored key |
| `/api/gemini/key` | DELETE | Remove the stored key |

Implementation details:

- `gemini.service.ts` creates the SDK client (`new GoogleGenAI({ apiKey })`) and validates a key with `ai.models.get({ model })` - a real API call that proves the key works and the configured model is available, without spending tokens.
- The `@google/genai` package is ESM-only while the backend compiles to CommonJS, so it is loaded with a dynamic `import()`.
- `ai.service.ts` reads the configured key for every AI request and maps provider failures to safe application errors.
- The model is configurable with `GEMINI_MODEL` (default `gemini-3-flash-preview`).

Error taxonomy:

| Code | Meaning |
|---|---|
| `INVALID_KEY` | Key rejected (401, or 400 mentioning the API key) |
| `KEY_REVOKED` | 403: key revoked/restricted, or the Generative Language API is disabled |
| `QUOTA_EXCEEDED` | 429 with quota/billing details |
| `RATE_LIMITED` | 429 without quota details |
| `MODEL_UNAVAILABLE` | 404: configured model not available for the key |
| `SERVICE_UNAVAILABLE` | Gemini 5xx |
| `NETWORK_ERROR` | Connection/timeout failure |
| `UNKNOWN_ERROR` | Anything else |

## 10. Local API Key Storage

The Gemini key is stored per installation in:

```
Backend/.data/secrets.json
```

```json
{
  "gemini": {
    "apiKey": "AIza...",
    "updatedAt": "2026-12-23T18:00:00.000Z",
    "lastValidatedAt": "2026-12-23T18:00:05.000Z",
    "lastStatus": "valid"
  }
}
```

- The file and its directory are created on demand with mode `0600` (best effort; Windows may not honor Unix modes).
- `Backend/.data` is gitignored, so a key can never be committed accidentally.
- The application never writes user keys into `.env`.
- API responses only expose a masked form (`••••••••1234`).
- `GEMINI_API_KEY`, if set in the backend environment, takes precedence over the stored key.
- The path is resolved from the installation directory (`DATA_DIR`, default `Backend/.data`), so two installations cannot read each other's configuration.

```mermaid
flowchart LR
    A["Backend/.data/"] --> B["secrets.json<br/>Gemini key + validation metadata"]
    A --> C["reports.json<br/>saved interview reports"]
    A --> D["users.json<br/>only when registration is enabled"]
    B --> E["Gitignored - never committed"]
```

## 11. Database Architecture (if applicable)

**No database is used.** The original MongoDB/Mongoose layer was replaced with local JSON files so the complete workflow runs on a developer machine with no external services.

| File | Written when | Contents |
|---|---|---|
| `Backend/.data/secrets.json` | Gemini key saved/validated/removed | Key + timestamps + last status |
| `Backend/.data/reports.json` | Interview report generated | Array of reports (questions, gaps, plan, owner, timestamps) |
| `Backend/.data/users.json` | Registration enabled and used | Local users with bcrypt hashes |

Because there is no database, there are no migrations or seed scripts. Deleting `Backend/.data` resets the installation's local state (keeping environment credentials).

## 12. Environment Variables

### Backend - `Backend/.env`

| Variable | Required | Default | Description |
|---|---|---|---|
| `PORT` | no | `3000` | API port |
| `HOST` | no | `127.0.0.1` | Bind address (loopback by default) |
| `CLIENT_ORIGIN` | no | `http://localhost:5173` | Allowed CORS origin |
| `JWT_SECRET` | **yes** | - | Session token signing secret |
| `AUTH_USERNAME` | **yes** | - | Owner-provided login identifier |
| `AUTH_PASSWORD_HASH` | **yes** | - | bcrypt hash of the owner password |
| `ALLOW_REGISTRATION` | no | `false` | Enable public registration |
| `GEMINI_API_KEY` | no | - | Optional key override (normally set in the UI) |
| `GEMINI_MODEL` | no | `gemini-3-flash-preview` | Gemini model |
| `DATA_DIR` | no | `Backend/.data` | Local storage directory |

Missing required variables stop startup with a clear `[config]` message.

### Frontend - `Frontend/.env`

| Variable | Required | Default | Description |
|---|---|---|---|
| `VITE_API_URL` | no | `http://localhost:3000` | Backend API base URL |

Only non-secret values belong in frontend variables.

## 13. Installation Guide

Prerequisites: Node.js 20+ (verified on Node 26), npm, and a Gemini API key for AI features.

```bash
git clone https://github.com/r-akib-77/AI_interview_report_generator.git
cd AI_interview_report_generator

cd Backend
npm install

cd ../Frontend
npm install
```

Configure the backend:

```bash
cd Backend
cp .env.example .env
# edit .env: JWT_SECRET, AUTH_USERNAME, AUTH_PASSWORD_HASH
npm run hash-password -- "the password you hand out"
```

Configure the frontend (optional):

```bash
cd Frontend
cp .env.example .env
```

### Demo login credentials

This local development setup has a generated demo credential configured in `Backend/.env` (which is gitignored):

| Field | Value |
|---|---|
| Username | `demo-341782@interviewai.local` |
| Password | `qw97LnZoansx` |

The login form's identifier field accepts this username. Because `.env` is not committed, other installations do not inherit it - set `AUTH_USERNAME` and `AUTH_PASSWORD_HASH` in your own `Backend/.env` (or reuse this demo pair) and restart the backend.

> Demo-only credentials: change the password before exposing the application beyond your machine:
> `npm run hash-password -- "new password"`, then update `Backend/.env`.

## 14. Running the Backend

```bash
cd Backend
npm run dev        # tsx watch server.ts
```

Expected output:

```
API listening on http://127.0.0.1:3000
Allowed frontend origin: http://localhost:5173
Local data directory: ...\Backend\.data
```

Production-style run: `npm run build && npm start`.

## 15. Running the Frontend

```bash
cd Frontend
npm run dev
```

Open http://localhost:5173. The dev server must be reachable from the origin configured in `CLIENT_ORIGIN`.

Other scripts: `npm run build`, `npm run preview`, `npm run typecheck`, `npm run lint`.

## 16. API Documentation

Base URL: `http://localhost:3000`. Protected routes require the `token` session cookie.

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | public | Register a user (403 unless `ALLOW_REGISTRATION=true`) |
| POST | `/api/auth/login` | public | Body `{ email, password }` |
| GET | `/api/auth/logout` | public | Clear the session cookie |
| GET | `/api/auth/get-me` | yes | Current user |
| GET | `/api/gemini/status` | yes | Key status (masked) |
| PUT | `/api/gemini/key` | yes | Body `{ apiKey }` - validate then save |
| POST | `/api/gemini/validate` | yes | Re-validate the stored key |
| DELETE | `/api/gemini/key` | yes | Remove the stored key |
| POST | `/api/interview/` | yes | Multipart: `resume` (PDF <= 3 MB), `jobDescription`, `selfDescription` |
| GET | `/api/interview/` | yes | List the user's reports |
| GET | `/api/interview/report/:interviewId` | yes | One report (owner only) |
| POST | `/api/interview/resume/pdf/:interviewReportId` | yes | Resume PDF (owner only) |

Error format:

```json
{ "message": "Invalid Gemini API key. Please check your key and try again.", "code": "INVALID_KEY" }
```

Validation errors also include `issues: [{ path, message }]`.

Examples:

```bash
# Login (stores the cookie in cookies.txt)
curl -c cookies.txt -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"owner@interviewai.local\",\"password\":\"your-password\"}"

# Check the Gemini key status
curl -b cookies.txt http://localhost:3000/api/gemini/status

# Save and validate a Gemini key
curl -b cookies.txt -X PUT http://localhost:3000/api/gemini/key \
  -H "Content-Type: application/json" -d "{\"apiKey\":\"YOUR_KEY\"}"
```

## 17. Authentication Flow

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant F as Frontend (React)
    participant B as Backend (/api/auth)
    participant S as Local store (.data)

    U->>F: Enter username + password
    F->>B: POST /api/auth/login { email, password }
    B->>S: Look up local user (optional)
    B->>B: bcrypt.compare(password, hash)
    alt Valid credentials
        B->>B: Sign JWT (8h)
        B-->>F: 200 { user } + Set-Cookie token (HttpOnly, SameSite=Lax)
        F-->>U: Redirect to dashboard
    else Invalid
        B-->>F: 400 { message, code: INVALID_CREDENTIALS }
        F-->>U: Inline error message
    end
    Note over F,B: On reload, GET /api/auth/get-me restores the session
    U->>F: Click Sign out
    F->>B: GET /api/auth/logout
    B-->>F: Cleared cookie
    F-->>U: Redirect to /login
```

## 18. Gemini Integration Flow

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant F as GeminiKeyPanel
    participant B as Backend (/api/gemini)
    participant G as Google Gemini API
    participant S as .data/secrets.json

    U->>F: Paste API key
    F->>B: PUT /api/gemini/key { apiKey } (session cookie)
    B->>B: authUser + zod validation
    B->>G: models.get(model) with the key
    alt Key and model valid
        G-->>B: Model metadata
        B->>S: Save key (atomic write, 0600)
        B-->>F: 200 { message, status with masked key }
        F-->>U: Success message + masked key
    else Invalid, revoked, quota, rate limit or outage
        G-->>B: API error
        B-->>F: 422 { message, code }
        F-->>U: Specific error message
    end
    Note over B,G: Later AI requests read the stored key from S
```

Startup flow:

```mermaid
flowchart TD
    A([Clone repository]) --> B["cd Backend && npm install"]
    B --> C["cp .env.example .env"]
    C --> D["Set JWT_SECRET, AUTH_USERNAME, AUTH_PASSWORD_HASH"]
    D --> E["npm run dev"]
    E --> F["Express on 127.0.0.1:3000"]
    A --> G["cd Frontend && npm install"]
    G --> H["Optional: .env with VITE_API_URL"]
    H --> I["npm run dev"]
    I --> J["Vite on localhost:5173"]
    F --> K([Open http://localhost:5173])
    J --> K
```

## 19. UI Gallery and Screenshots

Screenshots were captured from the running application at 1440x900. Files live in `docs/screenshots/` (copies for social use are in `photos/`).

### Login page

![Login page](docs/screenshots/login-page.png)

### Login error state

![Login error](docs/screenshots/login-error.png)

### Register page (registration disabled by default)

![Register page](docs/screenshots/register-page.png)

### Dashboard - no reports yet

![Empty dashboard](docs/screenshots/dashboard-empty.png)

### Dashboard - Gemini API key section

The key configuration is a dedicated section on the dashboard.

![Dashboard with Gemini section](docs/screenshots/dashboard-with-report.png)

### Gemini API key error state

A real request to the Gemini API with an invalid key produced this message.

![Gemini key error](docs/screenshots/gemini-key-error.png)

### Interview report - technical questions

The report shown uses a seeded sample report so the page could be captured without a valid Gemini key.

![Interview report technical](docs/screenshots/interview-report-technical.png)

### Interview report - road map

![Interview report roadmap](docs/screenshots/interview-report-roadmap.png)

## 20. Error Handling

Backend:

- `AppError` carries an HTTP status, a safe message and an optional machine-readable code.
- Zod errors become `400 { message: "Invalid request data", code: "VALIDATION_ERROR", issues }`.
- Multer errors become `413` (file too large) or `400` (invalid upload).
- Malformed JSON becomes `400 INVALID_JSON`; oversized bodies `413`.
- Unknown routes return `404 { code: "NOT_FOUND" }`.
- Unhandled errors are logged server-side and return `500 { message: "Internal server error" }` - no stacks or secrets reach the client.
- Gemini failures are mapped to the taxonomy in [Section 9](#9-gemini-api-integration) and surfaced as `422` for key validation or `502` for AI generation.

Frontend:

- Login/register failures render inline messages (`form-message`) and do not navigate.
- The Gemini panel shows success/error feedback and the masked key status.
- The report page shows an error state with a link back to the dashboard instead of an endless loader.
- Network failures produce a "Cannot reach the backend" message.

## 21. Security Considerations

- **Secrets**: Gemini keys stay server-side, are stored in a gitignored local file, are masked in responses, and are never logged.
- **Sessions**: `httpOnly`, `SameSite=Lax`, `Secure` in production, 8-hour expiry.
- **CORS**: only `CLIENT_ORIGIN` is allowed, with credentials.
- **Network exposure**: the backend binds to `127.0.0.1` by default.
- **Input handling**: zod validation on bodies and params; PDF-only uploads with a 3 MB limit; Mongoose-style injection is not applicable since there is no database, and string schemas prevent operator objects.
- **Authorization**: report and resume access is scoped to the owner.
- **Rate limiting**: 20 auth attempts and 15 AI requests per 15 minutes per IP.
- **AI output**: Puppeteer renders model-generated HTML with JavaScript disabled.
- **Registration**: disabled by default; owner credentials are distributed out-of-band.

Known limitations (deliberate for a local demo):

- No CSRF token; `SameSite=Lax` mitigates cross-site POSTs, but logout remains a GET.
- No refresh tokens or server-side token revocation; sessions simply expire.
- The local secrets file is protected by filesystem permissions, not encryption.
- Traffic is plain HTTP on localhost.

## 22. Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| `[config] Missing required environment variable` | `Backend/.env` incomplete | Create it from `.env.example`, set the required values |
| Login always fails | Wrong password/hash mismatch | Regenerate with `npm run hash-password -- "password"` and check `AUTH_USERNAME` |
| Browser CORS error | Origin mismatch | `CLIENT_ORIGIN` must exactly match the frontend URL |
| `Cannot reach the backend` | Backend not running or wrong URL | Start the backend; check `VITE_API_URL` |
| Gemini: invalid key | Key rejected by Google | Verify the key in Google AI Studio |
| Gemini: key revoked/403 | Restricted key or API disabled | Check key restrictions and the Generative Language API |
| Gemini: quota/rate limit | Usage limits | Check quota or wait and retry |
| Resume PDF fails | Puppeteer/Chrome download | Allow Chrome to install on first use |
| Port in use | Another process on 3000/5173 | Change `PORT` or the Vite port, then update the matching URL variables |
| Registration returns 403 | Disabled by default | Set `ALLOW_REGISTRATION=true` if you want it |

## 23. Development Guide

Commands:

```bash
# Backend
npm run dev          # watch mode
npm run typecheck
npm test             # Vitest + Supertest (25 tests)
npm run build        # emit dist/

# Frontend
npm run dev
npm run lint
npm run typecheck
npm run build
```

Conventions:

- Backend is CommonJS output: keep `@google/genai` dynamically imported.
- Controllers stay thin; provider logic belongs in `services/`, persistence in `store/`.
- Add zod schemas in `src/validation/schemas.ts` for any new request shape.
- Never log request bodies or API keys.
- The Gemini response schema in `ai.service.ts` is mirrored by the report store, frontend `types.ts` and the report page - update them together.
- The frontend design is intentional: functional changes only, no restyling.

Test layout: `tests/auth.test.ts` (9), `tests/gemini.test.ts` (7), `tests/interview.test.ts` (9).

## 24. Demo Identity Provider

The project is being prepared to become a **Demo Identity Provider**. The intended experience:

1. A user discovers the repository.
2. The project owner provides a login username and password.
3. The user clones the repository and installs dependencies.
4. The user configures the environment and starts the backend and frontend locally.
5. The user signs in through the existing login page.
6. The user configures their own Gemini API key.
7. The user works with the locally running application.

Current state: the login gate, owner-provided credentials, local user support and the Gemini configuration experience exist. Full IdP capabilities are not implemented yet, and their requirements will be provided later.

> This project will provide a Demo Identity Provider experience. Documentation explaining the IdP setup, integration, configuration, and usage will be added in a future update.

## 25. Future Development

- **Demo IdP requirements**: to be defined by the project owner; no flows or endpoints are assumed here.
- **General improvements** (not IdP features): server-side token revocation or refresh tokens, POST logout, frontend component tests, OS keychain storage for the Gemini key, and pagination for report history.
- **Distribution**: keep `.env.example`, documentation and tests up to date so a fresh clone works on any developer machine.
