<div align="center">

# InterviewAI

**Local-first interview prep, powered by your own Gemini key.**

Paste a role, drop a resume, and get a tailored question bank, a skill-gap read and a day-by-day prep plan - all running on your machine.

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![React 19](https://img.shields.io/badge/React_19-20232A?logo=react&logoColor=61DAFB)
![Express 5](https://img.shields.io/badge/Express_5-000000?logo=express&logoColor=white)
![Vite 7](https://img.shields.io/badge/Vite_7-646CFF?logo=vite&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-F4EFE6)

[Quick start](#quick-start) · [Documentation](./DOCUMENTATION.md) · [API](#api-reference) · [Contributing](./CONTRIBUTING.md)

</div>

---

## Preview

| Sign in | Dashboard |
| :---: | :---: |
| ![Login page](docs/screenshots/login-page.png) | ![Dashboard with Gemini key section](docs/screenshots/dashboard-with-report.png) |

| Gemini key error handling | Interview report |
| :---: | :---: |
| ![Invalid Gemini key](docs/screenshots/gemini-key-error.png) | ![Interview report](docs/screenshots/interview-report-technical.png) |

More screens (empty dashboard, registration, road map) are in [DOCUMENTATION.md](./DOCUMENTATION.md#19-ui-gallery-and-screenshots).

## Why InterviewAI

- **Local-first** - no database, no cloud user store, no Docker. State lives in `Backend/.data`.
- **Private by design** - your Gemini key is stored on the backend only and is never returned by the API.
- **Bring your own key** - configure it in the UI, validate it against the real Gemini API, replace it any time.
- **Owner-gated access** - the project owner hands out the login; public registration is off by default.
- **Real error handling** - invalid, revoked, quota, rate limit, model and network failures each get a clear message.

## Architecture

```mermaid
flowchart LR
    subgraph Client["Frontend - React 19 + Vite - localhost:5173"]
        Pages["Pages: Login, Register, Home, Interview"]
        Contexts["Contexts: Auth, Interview"]
        Services["API services (axios)"]
        Pages --> Contexts --> Services
    end

    subgraph Server["Backend - Express 5 + TypeScript - 127.0.0.1:3000"]
        MW["authUser · zod validation · rate limit · upload"]
        Auth["/api/auth"]
        Gemini["/api/gemini"]
        Interview["/api/interview"]
        GeminiSvc["gemini.service"]
        AISvc["ai.service"]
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

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant F as Frontend
    participant B as Backend
    participant G as Gemini API

    U->>F: Enter owner-provided credentials
    F->>B: POST /api/auth/login
    B-->>F: Set-Cookie JWT (HttpOnly, SameSite=Lax)
    F-->>U: Dashboard
    U->>F: Paste Gemini API key
    F->>B: PUT /api/gemini/key
    B->>G: Validate key (models.get)
    alt Key valid
        B-->>F: 200 - key saved locally (masked in response)
        F-->>U: Success status
        U->>F: Generate interview report
        F->>B: POST /api/interview (multipart)
        B->>G: Generate structured report
        B-->>F: Saved report
    else Invalid, revoked, quota, rate limit or outage
        G-->>B: API error
        B-->>F: 422 - specific message + code
        F-->>U: Clear error message
    end
```

## Tech stack

| Layer | Technology | Role in this project |
| --- | --- | --- |
| Frontend | React 19 · Vite 7 · TypeScript | SPA with strict typing and fast HMR |
| Frontend | React Router 7 · axios · Sass | Protected routes, one shared API client, token-driven editorial UI |
| Backend | Node.js · Express 5 · TypeScript | REST API on `127.0.0.1:3000`, compiled to CommonJS |
| Backend | zod · multer · jsonwebtoken · bcryptjs | Request validation, PDF uploads, JWT cookie sessions, password hashing |
| AI | Google Gemini via `@google/genai` | Key validation, interview reports, resume HTML |
| PDF | `pdf-parse` · Puppeteer | Resume text extraction and resume PDF rendering |
| Storage | JSON files in `Backend/.data` | Secrets, reports and optional users - no database |
| Testing | Vitest · Supertest | 25 backend tests across auth, Gemini and interview APIs |
| Tooling | tsx · ESLint 9 · typescript-eslint | Dev server, linting and type checks |

## Quick start

**Prerequisites:** Node.js 20+ and npm. A Gemini API key is needed for the AI features.

```bash
# 1. Clone
git clone https://github.com/r-akib-77/AI_interview_report_generator.git
cd AI_interview_report_generator

# 2. Install
cd Backend && npm install
cd ../Frontend && npm install

# 3. Configure the backend
cd ../Backend
cp .env.example .env
npm run hash-password -- "the password you hand out"
# put the hash in AUTH_PASSWORD_HASH, set AUTH_USERNAME and JWT_SECRET

# 4. Run (two terminals)
npm run dev              # Backend - http://127.0.0.1:3000
cd ../Frontend
npm run dev              # Frontend - http://localhost:5173
```

Open http://localhost:5173 and sign in.

### Demo login

This local checkout ships with a generated demo credential in `Backend/.env` (gitignored):

```text
username: demo-341782@interviewai.local
password: qw97LnZoansx
```

A fresh clone has no `.env`, so generate your own hash with `npm run hash-password -- "..."`. Change the demo password before exposing the app beyond your machine.

## Configuring Gemini

1. Sign in and find the **Gemini API key** section on the dashboard.
2. Paste a key from [Google AI Studio](https://aistudio.google.com/), optionally toggle **Show/Hide**.
3. Click **Save & validate** - the backend checks it against Gemini before storing it.
4. Use **Validate saved key** to re-check it, or **Remove** to delete it.

The key is stored in `Backend/.data/secrets.json` (gitignored, `0600` where supported) and is never sent to the frontend or written to `.env`. `GEMINI_API_KEY` in the backend environment overrides it if you prefer.

## API reference

Base URL `http://localhost:3000`. Protected routes need the session cookie.

| Method | Endpoint | Auth | Description |
| --- | --- | :---: | --- |
| POST | `/api/auth/register` | - | Register (403 unless `ALLOW_REGISTRATION=true`) |
| POST | `/api/auth/login` | - | Body `{ email, password }` |
| GET | `/api/auth/logout` | - | Clear the session cookie |
| GET | `/api/auth/get-me` | yes | Current user |
| GET | `/api/gemini/status` | yes | Key status (masked) |
| PUT | `/api/gemini/key` | yes | Validate and save a key |
| POST | `/api/gemini/validate` | yes | Re-validate the stored key |
| DELETE | `/api/gemini/key` | yes | Remove the stored key |
| POST | `/api/interview/` | yes | Multipart: `resume` (PDF <= 3 MB), `jobDescription`, `selfDescription` |
| GET | `/api/interview/` | yes | List the user's reports |
| GET | `/api/interview/report/:interviewId` | yes | One report (owner only) |
| POST | `/api/interview/resume/pdf/:interviewReportId` | yes | Tailored resume PDF (owner only) |

Errors: `{ "message": "...", "code": "..." }`; validation errors also include `issues`.

## Testing

```bash
cd Backend
npm test          # 25 Vitest + Supertest tests
npm run typecheck
npm run build

cd ../Frontend
npm run lint
npm run build
```

## Project structure

```text
AI_interview_report_generator/
├── Backend/
│   ├── server.ts               # entry point
│   ├── scripts/                # password hash generator
│   ├── src/
│   │   ├── config/             # validated environment
│   │   ├── controllers/        # auth, gemini, interview
│   │   ├── middlewares/        # auth, validation, upload, errors, rate limit
│   │   ├── routes/             # /api/auth, /api/gemini, /api/interview
│   │   ├── services/           # Gemini + AI report/resume logic
│   │   ├── store/              # local JSON stores
│   │   └── validation/         # zod schemas
│   └── tests/
├── Frontend/
│   └── src/
│       ├── lib/api.ts          # shared axios client
│       └── features/           # auth, gemini, interview
├── docs/screenshots/
├── DOCUMENTATION.md
└── Readme.md
```

## Demo Identity Provider

This project is being prepared as a **Demo Identity Provider** - a locally hosted identity experience for developers who want to run everything on their own machine.

The intended workflow:

1. The project owner provides a login username and password.
2. The developer clones the repository and installs dependencies.
3. They configure the environment and start the backend and frontend locally.
4. They sign in through the existing login page.
5. They configure their own Gemini API key.
6. They use the locally running application.

This project will provide a Demo Identity Provider experience. Documentation explaining the IdP setup, integration, configuration, and usage will be added in a future update.

> **Current status:** the authentication gate, owner-provided credentials, optional local users and the Gemini key configuration are implemented. Full IdP functionality is not - its requirements will be defined in a later phase.

## Contributing

Contributions are welcome. Read [CONTRIBUTING.md](./CONTRIBUTING.md) before opening a pull request.

- Never commit `.env` files, API keys or `Backend/.data`.
- Keep the existing frontend design intact.
- Run `npm test` (backend) and `npm run lint && npm run build` (frontend) before submitting.

## License

Released under the [MIT License](./LICENSE).

## Contact

- **Portfolio**: [noobrakib.dpdns.org](https://noobrakib.dpdns.org/)
- **Maintainer**: [r-akib-77](https://github.com/r-akib-77)
- **Issues & feature requests**: [GitHub Issues](https://github.com/r-akib-77/AI_interview_report_generator/issues)
- **Full documentation**: [DOCUMENTATION.md](./DOCUMENTATION.md)

---

<p align="center">InterviewAI &middot; © 2026 InterviewAI contributors &middot; MIT licensed</p>
