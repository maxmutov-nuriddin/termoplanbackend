# Security

## Reporting a vulnerability

Please do not open a public issue. Contact the maintainer through the GitHub profile ([maxmutov-nuriddin](https://github.com/maxmutov-nuriddin)) and describe the problem and how to reproduce it.

## What is in place

- Passwords are hashed with bcrypt (cost 10); they are never returned by the API.
- JWT signing secret is required at startup (minimum 16 characters) and is read only from the environment.
- All project, room, calculation, smeta and PDF routes require a valid token, and every handler checks project ownership (`support` and `admin` roles can access all).
- Public registration can only assign non-privileged roles (`user`, `engineer`, `installer`, `client`).
- CORS uses an explicit origin allowlist; `*` is rejected.
- Secrets are kept out of git: `.env` is ignored and only `.env.example` (placeholders) is committed.
- Dependency audit runs in CI (`npm audit`, non-blocking for now).

## Not in place yet

Rate limiting, security headers (`helmet`), refresh/revocable tokens, and account lockout. See `ARCHITECTURE.md`.
