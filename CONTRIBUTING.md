# Contributing

Thanks for your interest in InterviewAI.

## Local setup

1. Clone the repository and install dependencies in both apps:
   ```bash
   cd Backend && npm install
   cd ../Frontend && npm install
   ```
2. Create `Backend/.env` from `Backend/.env.example` and `Frontend/.env` from `Frontend/.env.example`.
3. Generate a password hash for your local login:
   ```bash
   cd Backend
   npm run hash-password -- "your password"
   ```
4. Start the backend (`npm run dev` in `Backend`) and the frontend (`npm run dev` in `Frontend`).

## Before opening a pull request

- Backend: `npm run typecheck`, `npm run build`, `npm test`
- Frontend: `npm run lint`, `npm run build`
- Keep the existing frontend visual design intact - it is intentional.
- Never commit `.env` files, API keys, `.data/` contents, or credentials. Use `.env.example` for documented variables.
- Add tests for backend behavior changes where practical.
- Keep changes focused; avoid new dependencies unless they are clearly necessary.

## Reporting issues

Include what you expected, what happened, the exact commands you ran, and any relevant (secret-free) logs.

## License

By contributing you agree that your contributions are licensed under the MIT License (see `LICENSE`).
