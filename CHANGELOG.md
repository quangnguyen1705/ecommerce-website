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
- **New header, footer and home page (theme A):** search bar, account menu, Orders link and cart badge in the header; a category bar with Best sellers; a hero, category cards and best sellers on the home page; a footer with shop and account links. Works on phones (390px).
- **Product list (theme A):** sort by price, name or newest; filter by price with quick ranges or your own min and max; category sidebar that folds into a Filters button on phones; result count, removable filter chips, loading, empty and error states. Sort and filters live in the URL, so a filtered list can be shared or reloaded. New API search methods: `findByUnitPriceBetween`, `findByCategoryIdAndUnitPriceBetween`, `findByNameContainingAndUnitPriceBetween` (`minPrice`, `maxPrice`, inclusive).
- **Product detail (theme A):** breadcrumb with the product's category, large image, stock status, quantity picker and add to cart with a confirmation and a link to the cart, product details table, and related products below.


| | Before (v1.0) | After (v2.0) |
| --- | --- | --- |
| Home | ![Home, v1.0](docs/screenshots/v1.0/home.png) | ![Home, v2.0](docs/screenshots/v2.0/home.png) |
| Phone | ![Home on a phone, v1.0](docs/screenshots/v1.0/home-mobile.png) | ![Home on a phone, v2.0](docs/screenshots/v2.0/home-mobile.png) |
| Product list | ![Product list, v1.0](docs/screenshots/v1.0/products.png) | ![Product list, v2.0](docs/screenshots/v2.0/products.png) |
| Product list, filtered and sorted | ![Product list, v1.0](docs/screenshots/v1.0/products.png) | ![Books up to $20, price high to low, v2.0](docs/screenshots/v2.0/products-filtered.png) |
| Product list on a phone | _No v1.0 phone screenshot_ | ![Product list on a phone, v2.0](docs/screenshots/v2.0/products-mobile.png) |
| Product detail | ![Product detail, v1.0](docs/screenshots/v1.0/product-detail.png) | ![Product detail, v2.0](docs/screenshots/v2.0/product-detail.png) |
| Product detail on a phone | _No v1.0 phone screenshot_ | ![Product detail on a phone, v2.0](docs/screenshots/v2.0/product-detail-mobile.png) |

### Planned

- New UI for the cart, checkout and order history.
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
