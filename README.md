# FN Store – E-commerce Web Application

[![Latest release](https://img.shields.io/github/v/release/quangnguyen1705/ecommerce-website?label=release)](https://github.com/quangnguyen1705/ecommerce-website/releases/latest)
[![Latest tag](https://img.shields.io/github/v/tag/quangnguyen1705/ecommerce-website?label=tag)](https://github.com/quangnguyen1705/ecommerce-website/tags)

FN Store is an online shop with two parts:

| Folder | Stack | What it is |
| --- | --- | --- |
| `backend/ecommerce-api` | Java 17, Spring Boot 2.7, Spring Data JPA/REST, MariaDB | REST API at `http://localhost:8080/api` |
| `frontend/angular-ecommerce` | Angular 14, Bootstrap, ng-bootstrap | Storefront at `http://localhost:4200` |
| `sql` | MariaDB dump | Creates the `ecommerce` database with sample data |

Sign-in currently uses Okta (OIDC). Version 2.0 moves it to Auth0.

See [CHANGELOG.md](CHANGELOG.md) for what changed in each version.

## Versions

| Version | Status | Date | Source | Notes |
| --- | --- | --- | --- | --- |
| [v2.0](https://github.com/quangnguyen1705/ecommerce-website/tree/release/v2.0) | In progress on `release/v2.0` | – | [branch](https://github.com/quangnguyen1705/ecommerce-website/tree/release/v2.0) | New UX, Vietnamese/English, multiple currencies, guest checkout, Auth0. See [CHANGELOG](CHANGELOG.md). |
| [v1.0](https://github.com/quangnguyen1705/ecommerce-website/releases/tag/v1.0) | Released | 2026-12-03 | [tag `v1.0`](https://github.com/quangnguyen1705/ecommerce-website/tree/v1.0) · [zip](https://github.com/quangnguyen1705/ecommerce-website/archive/refs/tags/v1.0.zip) | First version. See [CHANGELOG](CHANGELOG.md#10---2026-12-03). |

All releases: [Releases](https://github.com/quangnguyen1705/ecommerce-website/releases) · all tags: [Tags](https://github.com/quangnguyen1705/ecommerce-website/tags). When a version ships, add a row here and a section in `CHANGELOG.md`, then tag it (see [Releasing a version](#releasing-a-version)).

## Screenshots (v1.0)

Before and after the v2.0 redesign. The v2.0 screenshots were taken from branch `release/v2.0` with the sample data in `sql`, served by a mock of the REST API (order history uses three sample orders). The sign-in screenshot shows the Okta widget's error state, because Okta could not be reached from the machine that took it.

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

The `dev` profile reads the database login from **environment variables**. Always set `DB_PASSWORD` to your own password.

| Variable | Required | Default |
| --- | --- | --- |
| `DB_PASSWORD` | Yes | (set your own) |
| `DB_USERNAME` | No | `ecommerceapp` |
| `FRONTEND_URL` | No | `http://localhost:4200` |
| `OKTA_ISSUER`, `OKTA_AUDIENCE` | Not for dev | values in `application-dev.properties` |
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

> Never commit a password to the repo.

---

## 5. Run the frontend

```bash
cd frontend/angular-ecommerce
npm install
npx ng serve
```

Then open http://localhost:4200.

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

Then publish it on GitHub: open **Releases → Draft a new release**, pick the tag, paste that version's section from `CHANGELOG.md`, and publish. Finally move the version's row in [Versions](#versions) to "Released" and link it to its release page.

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
