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
  - Order confirmation, Best sellers (ranked) and Sign in (brand panel around the Okta widget) restyled.
- **Tests:** the frontend unit tests compile and run again (72 passing), with tests for sorting, the price filter, Add to cart / Buy now, the product card, Buy again and the checkout header. Fixed `Address`, which copied the state into the country and ZIP code.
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

### Planned

- Vietnamese and English, switchable from the header.
- Multiple currencies, converted with an exchange rate that updates daily. Each order keeps the rate it was placed at.
- Guest checkout with just an email, with an invitation to sign up afterwards.
- Sign-in moves from Okta to Auth0 (Universal Login, sign-up, password reset, Google sign-in).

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
