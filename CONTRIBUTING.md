# Contributing to InterviewAI

Thanks for your interest in InterviewAI - contributions, bug reports and ideas are all welcome.

## Ways to contribute

- Report a bug or request a feature through [GitHub Issues](https://github.com/r-akib-77/AI_interview_report_generator/issues).
- Improve documentation (`Readme.md`, `DOCUMENTATION.md`, `.env.example` files).
- Submit a pull request for a bug fix, test or small, focused improvement.

## Prerequisites

- Node.js 20+ and npm
- A Gemini API key (only needed to exercise the AI features)

## Local setup

1. Clone the repository and install dependencies in both apps:

   ```bash
   git clone https://github.com/r-akib-77/AI_interview_report_generator.git
   cd AI_interview_report_generator

   cd Backend && npm install
   cd ../Frontend && npm install
   ```

2. Configure the environment:

   ```bash
   cd Backend
   cp .env.example .env

   cd ../Frontend
   cp .env.example .env
   ```

   Set `JWT_SECRET`, `AUTH_USERNAME` and `AUTH_PASSWORD_HASH` in `Backend/.env`.

3. Generate a password hash for your local login:

   ```bash
   cd Backend
   npm run hash-password -- "your password"
   ```

4. Start both apps (two terminals):

   ```bash
   cd Backend && npm run dev     # http://127.0.0.1:3000
   cd Frontend && npm run dev    # http://localhost:5173
   ```

See [DOCUMENTATION.md](./DOCUMENTATION.md) for architecture, API details and troubleshooting.

## Development conventions

- **Frontend design is intentional**: keep the existing visual design. Do not restyle pages, colors, typography or layout.
- **Module systems**: the backend compiles to CommonJS (`require`-compatible output); the frontend is ESM. Match the surrounding code.
- **Layering**: controllers stay thin; provider logic belongs in `Backend/src/services/`, persistence in `Backend/src/store/`.
- **Validation**: add a zod schema in `Backend/src/validation/schemas.ts` for any new request shape.
- **Secrets**: never log request bodies, API keys or credentials.
- **Scope**: keep changes focused; avoid new dependencies unless they are clearly necessary.
- **Types**: no `any` when a real type is possible.

## Before opening a pull request

Run the full check matrix:

```bash
# Backend
cd Backend
npm run typecheck
npm run build
npm test

# Frontend
cd ../Frontend
npm run lint
npm run typecheck
npm run build
```

- Add or update tests for backend behavior changes where practical.
- Update documentation when you change configuration, API behavior or setup steps.

## Pull request checklist

- [ ] The change is focused and described in the PR title/body.
- [ ] Backend and frontend checks above pass.
- [ ] New behavior is covered by tests where practical.
- [ ] The frontend visual design is unchanged.
- [ ] No secrets, `.env` files or `Backend/.data` contents are included.

## Reporting issues

Include:

- What you expected to happen.
- What actually happened.
- The exact commands you ran.
- Relevant logs with secrets removed (never paste API keys or passwords).
- Your OS and Node.js version.

## Security

Please do not open a public issue for a security problem that includes exploit details or secrets. Report it privately to the maintainer via [GitHub](https://github.com/r-akib-77) first.

## License

By contributing, you agree that your contributions are licensed under the MIT License - see [LICENSE](./LICENSE).
