# FN Store – E-commerce Web Application

FN Store is an online shop with two parts:

| Folder | Stack | What it is |
| --- | --- | --- |
| `backend/ecommerce-api` | Java 17, Spring Boot 2.7, Spring Data JPA/REST, MariaDB | REST API at `http://localhost:8080/api` |
| `frontend/angular-ecommerce` | Angular 14, Bootstrap 5.2, ng-bootstrap | Storefront at `http://localhost:4200` |
| `sql` | MariaDB dump | Creates the `ecommerce` database with sample data |

Sign-in uses Auth0 (OIDC, hosted Universal Login) from v2.0. v1.0 used Okta.

See [CHANGELOG.md](CHANGELOG.md) for what changed in each version.

## Screenshots: v1.0 and v2.0

Before and after the v2.0 redesign. The v2.0 screenshots were taken from branch `release/v2.0` with the sample data in `sql`, served by a mock of the REST API (order history uses three sample orders). The sign-in screenshot uses a placeholder Auth0 tenant; the password step happens on the Auth0 page.

| Page | Before (v1.0) | After (v2.0) |
| --- | --- | --- |
| Home | ![Home, v1.0](docs/screenshots/v1.0/home.png) | ![Home, v2.0](docs/screenshots/v2.0/home.png) |
| Product list | ![Product list, v1.0](docs/screenshots/v1.0/products.png) | ![Product list, v2.0](docs/screenshots/v2.0/products.png) |
| Product detail | ![Product detail, v1.0](docs/screenshots/v1.0/product-detail.png) | ![Product detail, v2.0](docs/screenshots/v2.0/product-detail.png) |
| Cart | ![Cart, v1.0](docs/screenshots/v1.0/cart.png) | ![Cart, v2.0](docs/screenshots/v2.0/cart.png) |
| Checkout | ![Checkout, v1.0](docs/screenshots/v1.0/checkout.png) | ![Checkout, v2.0](docs/screenshots/v2.0/checkout.png) |
| Home on a phone | ![Home on a phone, v1.0](docs/screenshots/v1.0/home-mobile.png) | ![Home on a phone, v2.0](docs/screenshots/v2.0/home-mobile.png) |
| Product list on a phone | _No v1.0 screenshot_ | ![Product list on a phone, v2.0](docs/screenshots/v2.0/products-mobile.png) |
| Best sellers | _No v1.0 screenshot_ | ![Best sellers, v2.0](docs/screenshots/v2.0/best-sellers.png) |
| Order history | _No v1.0 screenshot_ | ![Order history, v2.0](docs/screenshots/v2.0/order-history.png) |
| Order confirmation | _No v1.0 screenshot_ | ![Order confirmation, v2.0](docs/screenshots/v2.0/order-confirmation.png) |
| Sign in | _No v1.0 screenshot_ | ![Sign in, v2.0](docs/screenshots/v2.0/login.png) |

### Languages and currencies (v2.0)

The store speaks English, Vietnamese, Chinese, Japanese and Korean. The globe button in the header switches language without reloading, and prices follow: USD, VND, CNY, JPY and KRW. English and USD are the default.

| Header | Cart in Vietnamese (VND) |
| --- | --- |
| ![Language switcher](docs/screenshots/v2.0/i18n/before-after-header.png) | ![Cart in VND](docs/screenshots/v2.0/i18n/before-after-cart.png) |
| ![Product list in Japanese](docs/screenshots/v2.0/i18n/products-ja.png) | ![Checkout in Chinese](docs/screenshots/v2.0/i18n/checkout-zh.png) |

When a new version ships, add its screenshots under `docs/screenshots/<version>/` and update this section and `CHANGELOG.md`.

---

## 1. Install the tools

| Tool | Version | Notes |
| --- | --- | --- |
| [Git](https://git-scm.com/downloads) | latest | |
| [JDK](https://adoptium.net/) | 17 | You don't need Maven; the repo has the Maven Wrapper (`mvnw`) |
| [Node.js](https://nodejs.org/) | 16.x or 18.x LTS | Angular 14 officially supports Node 14.15+ and 16.10+ |
| [MariaDB](https://mariadb.org/download/) | 10.4 or newer | XAMPP ships with MariaDB too |
| IDE (optional) | | IntelliJ IDEA or VS Code |

Check that everything is installed:

```bash
git --version
java -version      # should say 17
node -v
npm -v
```

---

## 2. Get the code

```bash
git clone https://github.com/quangnguyen1705/ecommerce-website.git
cd ecommerce-website
```

---

## 3. Set up the database

1. Start MariaDB.
2. Create a user for the app (pick your own password):

   ```sql
   CREATE USER 'ecommerceapp'@'localhost' IDENTIFIED BY 'your-password';
   GRANT ALL PRIVILEGES ON ecommerce.* TO 'ecommerceapp'@'localhost';
   FLUSH PRIVILEGES;
   ```

3. Import the files in `sql`. Each file creates the `ecommerce` database if it's missing and turns off foreign key checks while it runs, so the order doesn't matter.

   From a terminal (macOS/Linux, or Git Bash on Windows):

   ```bash
   for f in sql/*.sql; do mariadb -u root -p < "$f"; done
   ```

   Older MariaDB installs call the client `mysql` instead of `mariadb`.

   You can also open each file in HeidiSQL, DBeaver or phpMyAdmin and run it.

4. **Upgrading an existing database?** Run the scripts in `sql/migrations` once, in name order. For example, v2.0 adds the order currency columns:

   ```bash
   mariadb -u root -p < sql/migrations/v2.0-001-order-currency.sql
   ```

---

## 4. Run the backend

The backend reads secrets from **environment variables**, never from the code. There's a template in `backend/ecommerce-api/.env.example`.

| Variable | Required | Default |
| --- | --- | --- |
| `DB_PASSWORD` | Yes | (none) |
| `DB_USERNAME` | No | `ecommerceapp` |
| `DB_URL` | No | `jdbc:mariadb://localhost:3306/ecommerce` |
| `FRONTEND_URL` | No | `http://localhost:4200` |
| `AUTH_ISSUER`, `AUTH_AUDIENCE` | Yes, for sign-in | dev falls back to the old Okta values in `application-dev.properties` so the API still starts. See [Sign-in with Auth0](#sign-in-with-auth0). `OKTA_ISSUER` / `OKTA_AUDIENCE` are still read as a fallback. |
| `EXCHANGE_RATE_API_KEY` | No | none: the free no-key endpoint of [ExchangeRate-API](https://www.exchangerate-api.com) is used |

Run it with the `dev` profile:

**Windows (PowerShell)**

```powershell
cd backend/ecommerce-api
$env:DB_PASSWORD="your-password"
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=dev"
```

**macOS / Linux**

```bash
cd backend/ecommerce-api
export DB_PASSWORD="your-password"
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev
```

**IntelliJ IDEA:** open `EcommerceApiApplication`, go to *Run › Edit Configurations*, set *Active profiles* to `dev` and add `DB_PASSWORD=...` under *Environment variables*.

To check it works, open http://localhost:8080/api/products. You should get the product list as JSON.

> Never commit a password or a `.env` file. `.env` is already in `.gitignore`.

---

## 5. Run the frontend

```bash
cd frontend/angular-ecommerce
npm install
npx ng serve
```

Then open http://localhost:4200.

To switch theme (A, B or C), change `ACTIVE_THEME` in `src/app/config/theme-config.ts`.

### Languages and currencies

- UI text lives in `src/app/i18n/messages/` (one file per language, English is the source). Use it in templates with the `t` pipe, e.g. `{{ 'cart.title' | t }}` or `{{ 'cart.removed' | t:{ name: item.name } }}`, and in code with `translate()`.
- Prices are stored in USD. Show them with `{{ price | money }}` (the shopper's currency) or `{{ price | money:order }}` (the rate saved on an order). Never use `currency:'USD'`.
- **Add a language:** add it to `LANGUAGES` in `src/app/i18n/languages.ts` (with its currency), copy `messages/en.ts` to a new file and translate it, and register it in `messages/index.ts`. A missing key fails the build. Add the currency to `fnstore.currency.supported` in the backend `application.properties`.
- `npm run i18n:check` checks that every key used in the templates and code exists.

### Sign-in with Auth0

The store never sees a password. The FN Store page (`/login`) has the **Sign in** and **Create account** tabs, an optional email and **Continue with Google**; the shopper then finishes on the Auth0 Universal Login page (password, sign-up, forgot password, email check) and comes back to `/login/callback`. Until the Auth0 values below are filled in, the store runs signed out and the sign-in page says that sign-in is not set up yet.

**1. Create the tenant and the application** (free plan is enough)

1. Sign up at [auth0.com](https://auth0.com) and create a tenant (for example `fnstore-dev`).
2. *Applications › Applications › Create Application* › **Single Page Web Applications**.
3. In its *Settings*:
   - Allowed Callback URLs: `http://localhost:4200/login/callback`
   - Allowed Logout URLs: `http://localhost:4200`
   - Allowed Web Origins: `http://localhost:4200`
   - *Refresh Token Rotation*: on.
   Add your production address to each list when you deploy.

**2. Create the API** (so the backend can check the token)

1. *Applications › APIs › Create API*. Identifier: for example `https://api.fnstore.local` (it is only a name, it is never called).
2. In its settings, turn on **Allow Offline Access** (needed for refresh tokens).

**3. Fill in the values.** The domain and client id are public, not secrets.

- Frontend: `src/environments/environment.ts` (and `environment.prod.ts`): `auth.domain` = the tenant domain (e.g. `fnstore-dev.us.auth0.com`), `auth.clientId` = the application's Client ID, `auth.audience` = the API identifier.
- Backend: `AUTH_ISSUER=https://<tenant-domain>/` (**with** the trailing slash) and `AUTH_AUDIENCE=<API identifier>`.

**4. Google sign-in.** *Authentication › Social › Google / Gmail* (`google-oauth2`), enable it for the application. Auth0's development keys are fine for testing; production needs your own Google OAuth client ID and secret.

**5. Look and language.**

- *Branding › Universal Login*: logo (a public `https` URL, e.g. the deployed `assets/images/logo/fn-store-light.svg`), primary colour `#c2410c` and page background `#112c43` (theme A).
- *Settings › General › Languages*: enable English, Vietnamese, Chinese (`zh-CN`), Japanese and Korean. The store sends the shopper's language as `ui_locales`.

**6. Roles for later (admin, data analyst).** *Applications › APIs › your API › RBAC Settings*: turn on **Enable RBAC** and **Add Permissions in the Access Token**. Create permissions (e.g. `read:reports`) and roles under *User Management › Roles*. The backend turns each permission into an authority `PERM_<permission>` (e.g. `PERM_read:reports`), so a future endpoint can use `hasAuthority("PERM_read:reports")`. Customers need no role.

> Orders placed while signed in with Okta (v1.0) are linked to the Okta account, so they do not show in the order history of the new Auth0 account.

---

## 6. Branches and pull requests

### Branches

| Branch | Used for |
| --- | --- |
| `main` | The stable version. Don't commit to it directly. |
| `release/v2.0` | Collects everything for version 2.0 (new UX, Auth0). |
| `feature/...`, `fix/...`, `docs/...` | One branch per piece of work, created from the release branch you're working on. |

Every release gets a tag (`v1.0`, `v2.0`, …) so you can always go back to it.

### Opening a pull request

1. Update the base branch and create your own:

   ```bash
   git checkout release/v2.0
   git pull
   git checkout -b feature/your-feature
   ```

2. Make your changes, then check them before committing:

   ```bash
   # frontend
   cd frontend/angular-ecommerce
   npx ng build
   npx ng test --watch=false

   # backend
   cd backend/ecommerce-api
   ./mvnw test        # needs MariaDB running and DB_PASSWORD set
   ```

3. Commit with a short message that says what you did, and push:

   ```bash
   git add .
   git commit -m "Add price filter to product list"
   git push -u origin feature/your-feature
   ```

4. On GitHub, click **Compare & pull request**. Set **base** to `release/v2.0`, not `main`.
5. In the description, say what you changed, why, and how to test it. Add screenshots if the UI changed, and add a line to the in-progress section of `CHANGELOG.md`.
6. Wait for review. Fix review comments with new commits on the same branch; the PR updates by itself.
7. Merge once it's approved, then delete the branch.

### Releasing a version

When `release/v2.0` is finished and tested, open a PR from `release/v2.0` into `main`, merge it, then tag the release:

```bash
git checkout main
git pull
git tag -a v2.0 -m "FN Store v2.0"
git push origin v2.0
```

---

## Design tools for Claude Code

The repo ships with UX tools that Claude Code picks up when you open the project.

| Tool | What it does | Setup |
| --- | --- | --- |
| [UI/UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) skill (`.claude/skills/ui-ux-pro-max`) | Local database of UI styles, palettes, font pairings and UX rules, with Angular guidelines. Runs offline with Python 3. | None. Ask for UI work, or type `/ui-ux-pro-max`. |
| [Google Stitch](https://stitch.withgoogle.com) MCP (`.mcp.json`) | Generates screen designs and HTML from a prompt. | Create a key in Stitch: profile picture > Stitch settings > API Keys. Set `STITCH_API_KEY`. |
| [21st.dev](https://21st.dev/mcp) MCP (`.mcp.json`) | Searches and generates UI components. Search is free; component retrieval and generation are paid. | Create a key at https://21st.dev/mcp. Set `API_KEY_21ST`. |

Set the keys in your shell before starting Claude Code (never commit them):

```bash
export STITCH_API_KEY=...
export API_KEY_21ST=...
claude
```

Claude Code asks once whether to trust the servers in `.mcp.json`. Run `/mcp` to check they are connected.

Stitch and 21st.dev mostly produce React or Tailwind code. Use their output as a reference and rebuild it as Angular components that use the tokens in `src/styles/tokens.css`.

To use the skill in other projects, install it as a plugin inside Claude Code:

```
/plugin marketplace add nextlevelbuilder/ui-ux-pro-max-skill
/plugin install ui-ux-pro-max@ui-ux-pro-max-skill
```

## 7. Common problems

| Problem | Fix |
| --- | --- |
| `Access denied for user 'ecommerceapp'` | `DB_PASSWORD` isn't set, or the password is wrong. |
| `Could not resolve placeholder 'fnstore.cors.allowed-origins'` | The `dev` profile isn't active. |
| The frontend gets CORS errors calling the API | The backend isn't running, or `FRONTEND_URL` doesn't match the frontend's address. |
| `ng: command not found` | Use `npx ng ...` instead of `ng ...`. |
| Port 8080 or 4200 is already in use | Stop whatever is using it, or set `SERVER_PORT` for the backend / run `npx ng serve --port 4300` for the frontend. |
