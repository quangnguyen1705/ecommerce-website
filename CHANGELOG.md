# Changelog

What changed in each version of FN Store. Newest first.

## [2.0] - In progress (branch `release/v2.0`)

Goal: a new UX, multiple languages and currencies, guest checkout, and sign-in through Auth0.

### Done

- **UI foundation:** shared design tokens (`src/styles/tokens.css`) and three themes: A "Modern and clean" (default), B "Bright and friendly" and C "Tech and bold". Switch with `ACTIVE_THEME` in `src/app/config/theme-config.ts`.
- **Self-hosted fonts:** Inter, Nunito Sans and Space Grotesk through `@fontsource`.
- **Bootstrap:** moved from the pre-release `6.0.0-alpha.2` to the stable `~5.2.3`.
- **Security:** the database password comes from the `DB_PASSWORD` environment variable instead of being in the code. Added `.env.example`.
- **Docs:** added `README.md` (setup guide, pull request workflow) and this file.
- **New UX (theme A), designed in Stitch with the ui-ux-pro-max guidelines:** every page was redesigned.
  - Header and footer: navy store bar with category links, search, account menu and a cart badge; a light footer with shop and account links. Checkout uses a minimal header.
  - Home: hero with real products, store facts, category tiles with product counts, best sellers and new arrivals.
  - Product list: category chips, a filter panel, **sorting** (name, price, newest) and a **price filter** (presets or a custom range), kept in the URL; 12 products per page.
  - Product detail: gallery, quantity picker, Add to cart and Buy now, Description/Details tabs and related products.
  - Cart: item cards with a quantity stepper, remove with Undo, a sticky order summary and suggestions.
  - Checkout: step badges, progress bar and a summary with thumbnails. The checkout logic is unchanged.
  - Order history: order cards with status, thumbnails, item list, search by order number and **Buy again**.
  - Order confirmation and Best sellers (ranked) restyled.
- **Tests:** the frontend unit tests compile and run again (72 passing), with tests for sorting, the price filter, Add to cart / Buy now, the product card, Buy again and the checkout header. Fixed `Address`, which copied the state into the country and ZIP code.
- **Languages and currencies:** the store is available in English, Vietnamese, Chinese, Japanese and Korean, switchable from a globe button in the header (also on the checkout header). Each language shows prices in its own currency: USD, VND, CNY, JPY and KRW. English and USD stay the default; the choice is remembered on the device.
  - Every page is translated, including form errors, category names and dates; the Auth0 sign-in page gets the shopper's language too. Product names and descriptions come from the database and stay in English.
  - Prices are still stored and charged in USD. The backend fetches USD rates from ExchangeRate-API (new `GET /api/exchange-rates`, refreshed every 6 hours, last good rates kept) and the storefront converts with them. Without a rate, prices fall back to USD.
  - Orders record the currency the shopper saw and the server's rate at that moment (`orders.currency`, `orders.exchange_rate`), so order history and the confirmation show what was paid at that rate. Older orders show in USD. Run `sql/migrations/v2.0-001-order-currency.sql` on existing databases.
  - Custom price filters are typed in the shopper's currency and kept in the URL in USD.
  - Fixed the header links overlapping the search box when the links are long (also seen in English at some widths).
  - Tests: 28 new frontend tests (translation, language and currency services, switcher, translated validation, catalog in VND) and 7 backend unit tests that need no database. `npm run i18n:check` checks message keys.

- **Order history card, clearer header:** each order now opens with *Order placed*, *Total* and *Ship to* (recipient name, address in a small popover), and a short order number such as `4F8A2C1E` (the first 8 characters of the tracking UUID) with a copy button for the full number. The search box accepts the short or the full number, with or without `#` or dashes. The status is shown above the products, *Buy again* stays the main action, and *View order details* lists the items and the full number. API: `GET /api/orders/me` adds `shipTo` (name and shipping address) to each order.

- **Sign-in moved from Okta to Auth0** (hosted Universal Login):
  - New **Sign in / Create account** page from the Stitch design: tabs, optional email (passed on as a hint), **Continue with Google**, and a clear message while Auth0 is not configured. Passwords, sign-up, password reset and email checks happen on the Auth0 page. The account menu gets a *Create account* link.
  - New `IdentityService` wraps the Auth0 SDK (`@auth0/auth0-angular` 2.2.3, the last version that supports Angular 14). The order history guard, the API token interceptor, checkout and the account menu use it. The SDK starts only when `environment.auth` is filled in.
  - Removed the Okta packages and widget styles. The production bundle went from about 2.7 MB to 1.22 MB.
  - Backend: new `AUTH_ISSUER` / `AUTH_AUDIENCE` variables (Okta names still work as a fallback) and Auth0 RBAC permissions mapped to `PERM_` authorities for future admin and analyst roles.
  - Setup steps: README, "Sign-in with Auth0". Orders placed with an Okta account do not move to the new Auth0 account.
  - Tests: 15 new or rewritten frontend tests (sign-in page, guard, interceptor, `IdentityService`) and 3 backend tests for the permission mapping.

| Sign-in page | Before (Okta widget) | After (Auth0) |
| --- | --- | --- |
| Sign in | ![Sign in, Okta](docs/screenshots/v2.0/auth/signin-okta-before.png) | ![Sign in, Vietnamese](docs/screenshots/v2.0/auth/signin-vi.png) |
| Create account | _None_ | ![Create account](docs/screenshots/v2.0/auth/create-account-en.png) |
| Auth0 not configured yet | _None_ | ![Not configured](docs/screenshots/v2.0/auth/not-configured.png) |
| Phone, invalid email | _None_ | ![Phone](docs/screenshots/v2.0/auth/signin-mobile-invalid-email.png) |
| Signed in (account menu) | _None_ | ![Signed in](docs/screenshots/v2.0/auth/signed-in-menu.png) |

- **API:** new product search methods for the price filter: `findByUnitPriceBetween`, `findByCategoryIdAndUnitPriceBetween` and `findByNameContainingAndUnitPriceBetween` (params `minPrice`, `maxPrice`). All product endpoints accept `sort=field,dir`.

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
| Language switcher | _None_ | ![Header before and after the language switcher](docs/screenshots/v2.0/i18n/before-after-header.png) |
| Cart in Vietnamese (VND) | ![Cart in English, USD](docs/screenshots/v2.0/cart.png) | ![Cart in Vietnamese, VND](docs/screenshots/v2.0/i18n/cart-vi.png) |
| Product list in Japanese (JPY) | ![Product list, v2.0](docs/screenshots/v2.0/products.png) | ![Product list in Japanese](docs/screenshots/v2.0/i18n/products-ja.png) |
| Checkout in Chinese (CNY) | ![Checkout, v2.0](docs/screenshots/v2.0/checkout.png) | ![Checkout in Chinese](docs/screenshots/v2.0/i18n/checkout-zh.png) |

### Planned

- Guest checkout with just an email, with an invitation to sign up afterwards.

## [1.0] - 2026-12-03

First version (tag `v1.0`).

| Home | Product list |
| --- | --- |
| ![Home, v1.0](docs/screenshots/v1.0/home.png) | ![Product list, v1.0](docs/screenshots/v1.0/products.png) |

### Features

- **Store:** home page, paged product list, filtering by category (Books, Coffee Mugs, Mouse Pads, Luggage Tags) and search by name.
- **Product detail** with a "You may also like" section.
- **Recommendations:** related products (by category, similar price and popularity) and a Best Sellers page.
- **Cart:** kept in the browser (localStorage); change quantities or remove items.
- **Four-step checkout:** contact details, shipping address, billing address and payment method. No real payment is taken.
- **Account:** sign in with Okta and see your order history (signed-in users only).
- **Backend:** Spring Boot 2.7 with MariaDB. Products and categories are read-only REST endpoints; placing an order and order history are protected by JWT.
