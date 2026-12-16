# FN Store – notes for Claude

Project facts the `dev-workflow`, `testing` and `docs-writing` skills rely on.

## Stack
- `backend/ecommerce-api`: Java 17, Spring Boot 2.7, Spring Data JPA/REST, MariaDB. API at `http://localhost:8080/api`.
- `frontend/angular-ecommerce`: Angular 14, Bootstrap 5.2, ng-bootstrap. App at `http://localhost:4200`.
- `sql/`: MariaDB dumps that create the `ecommerce` database.

## Commands
- Backend run: `DB_PASSWORD=... ./mvnw spring-boot:run -Dspring-boot.run.profiles=dev` (the `dev` profile is required; it holds the CORS and recommendation settings).
- Backend quick check: `./mvnw -DskipTests compile`. Tests: `./mvnw test` (needs MariaDB).
- Frontend: `npm install`, `npx ng serve`, `npx ng build`, `npx ng test --watch=false`.

## Conventions
- Never commit to `main`. Current release branch: `release/v2.0`. Work branches: `feature/...`, `fix/...`, `docs/...`, PR into `release/v2.0`.
- Releases are tagged (`v1.0` exists). Never move a pushed tag.
- Secrets only through environment variables (`DB_PASSWORD`, `DB_USERNAME`, `DB_URL`, `FRONTEND_URL`, `AUTH_ISSUER`, `AUTH_AUDIENCE`; `OKTA_*` still read as a fallback). See `backend/ecommerce-api/.env.example`.
- Styling uses the tokens in `src/styles/tokens.css` and the themes in `src/styles/themes/`. No hard-coded colours in components. Active theme: `ACTIVE_THEME` in `src/app/config/theme-config.ts` (A is the default).
- Repo docs (README, CHANGELOG, PR descriptions, comments) are written in English. The owner chats in Vietnamese.
- UI changes: before/after screenshots in the PR; release screenshots go in `docs/screenshots/<version>/`.

## Design tools
- `.claude/skills/ui-ux-pro-max`: use it for UI and UX work (`python3 .claude/skills/ui-ux-pro-max/scripts/search.py "<query>" --stack angular`). Its picks never override the theme A tokens.
- `.mcp.json`: Google Stitch (`STITCH_API_KEY`) and 21st.dev (`API_KEY_21ST`). Treat their React/Tailwind output as a reference and rebuild it in Angular with the tokens.

## v2.0 plan
New UX (theme A), Vietnamese/English, multiple currencies with a daily exchange rate (ExchangeRate-API), guest checkout, sign-in moving from Okta to Auth0. See `CHANGELOG.md`.
