# ShopFlow

A full-stack e-commerce app built as a portfolio project: product catalog with search and filters, a database-backed cart, orders with atomic stock handling, an admin dashboard with aggregation-based stats, live order-status updates over WebSockets, and a UI in three languages (EN / SQ / DE).

<!-- Add 3-4 screenshots in the docs/ folder and uncomment: -->
<!-- ![Home](docs/home.png) -->
<!-- ![Catalog](docs/catalog.png) -->
<!-- ![Admin dashboard](docs/admin.png) -->

## Tech stack

| Area | Technologies |
|---|---|
| Frontend | Next.js (App Router), React, TypeScript |
| Backend | Node.js, Express, TypeScript, Zod |
| Database | MongoDB Atlas, Mongoose |
| Real-time | Socket.IO |
| Auth | JWT, bcrypt |
| Tooling | pnpm workspaces (monorepo) |

## Features

**Storefront**
- Sign up and log in with JWT; `customer` and `admin` roles
- Product catalog with text search, category filter, sorting and pagination (server-rendered)
- Product pages with stock status, cart stored in the database, quantity updates with stock validation
- Checkout creates an order and decrements stock atomically
- Order history with statuses that update live, without refreshing the page
- Landing page, responsive dark UI, footer with contact details and an embedded map
- Language switcher (English, Albanian, German) with localized prices and dates

**Admin dashboard**
- Revenue per day, best-selling products and low-stock list, computed with MongoDB aggregation pipelines
- Order management: change status, cancelling an order returns the stock
- Product management: add, delete, edit stock and image URL inline
- Live notification when a new order arrives

## Architecture

```
shopflow/
├── apps/
│   ├── api/                 Express + TypeScript
│   │   └── src/
│   │       ├── models/      User, Product, Cart, Order
│   │       ├── routes/      auth, products, cart, orders, admin
│   │       ├── middleware/  requireAuth, requireRole
│   │       ├── socket.ts    Socket.IO server (JWT handshake, rooms)
│   │       └── index.ts
│   └── web/                 Next.js + TypeScript
│       └── src/
│           ├── app/         pages (home, products, cart, orders, admin, login, register)
│           ├── components/  Navbar, Footer, ProductCard, ProductThumb, ...
│           └── lib/         api client, auth context, i18n, site config
├── pnpm-workspace.yaml
└── README.md
```

## API overview

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | public | Create an account, returns a JWT |
| POST | `/api/auth/login` | public | Log in, returns a JWT |
| GET | `/api/auth/me` | user | Current user |
| GET | `/api/products` | public | List with `q`, `category`, `minPrice`, `maxPrice`, `sort`, `page`, `limit` |
| GET | `/api/products/:id` | public | Single product |
| POST / PUT / DELETE | `/api/products` | admin | Manage products |
| GET | `/api/cart` | user | Current cart with total |
| POST / PATCH / DELETE | `/api/cart/items` | user | Add, change quantity, remove |
| POST | `/api/orders/checkout` | user | Create an order from the cart |
| GET | `/api/orders` | user | Own orders |
| GET | `/api/admin/orders` | admin | All orders |
| PATCH | `/api/admin/orders/:id/status` | admin | Change order status |
| GET | `/api/admin/stats` | admin | Revenue, top products, low stock |

Socket.IO events: `order:status` (sent to the order's owner) and `order:new` (sent to admins).

## Getting started

**Requirements:** Node.js 20+, pnpm, and a free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster.

```bash
git clone https://github.com/fjollaademi/shopflow.git
cd shopflow
pnpm install
```

Create `apps/api/.env`:

```
MONGODB_URI=mongodb+srv://USER:PASSWORD@CLUSTER.mongodb.net/shopflow
JWT_SECRET=a-long-random-string
PORT=4000
```

Create `apps/web/.env.local`:

```
NEXT_PUBLIC_API_URL=http://localhost:4000
```

Run both apps (two terminals):

```bash
pnpm --filter api dev    # http://localhost:4000
pnpm --filter web dev    # http://localhost:3000
```

**Creating an admin:** register a normal account, then set `role` to `"admin"` for that user in the `users` collection (Atlas → Browse Collections), and log in again.

**Adding products:** open `/admin` and use the product form. Paste an image URL, or put images in `apps/web/public/products/` and use `/products/name.jpg`. Products without an image show a placeholder tile.

## Technical decisions

- **No overselling.** Stock is decremented with `findOneAndUpdate` and the condition `stock >= qty`, which MongoDB applies atomically, so two buyers can't take the last item. If one line of an order fails, the stock already reserved is rolled back. A MongoDB transaction would be the next step.
- **`priceAtPurchase`.** The price is stored on each order line, so past orders don't change when a product's price does.
- **The server owns prices.** The client only sends a product ID and a quantity; prices and stock are always read on the server.
- **Indexes.** A text index on `title` and `description` for search, and a compound index on `(category, price)` for filtered and sorted listings.
- **Auth.** Passwords are hashed with bcrypt (12 rounds), input is validated with Zod, `helmet` sets security headers, and login errors don't reveal whether an email exists. Roles are enforced in the API; the UI checks are for UX only.
- **Socket.IO.** Connections must present a valid JWT. Each user joins a private room (`user:<id>`) and admins join an `admins` room, so users only receive their own events.
- **Server-rendered catalog.** Product listing and detail pages are rendered on the server, which keeps them fast and indexable.
- **i18n.** A small dictionary-based context with `en`, `sq` and `de`. API error messages are mapped to translated strings on the client, and prices and dates use `Intl`.
- **Token storage.** The JWT is kept in `localStorage` for simplicity. In production an `httpOnly` cookie is safer against XSS.

## Known limitations and roadmap

This is a portfolio project and intentionally not production-complete. Planned next:

- [ ] Online payments (Stripe test mode) with an idempotent webhook
- [ ] Automated tests (Jest, React Testing Library, Cypress) and CI with GitHub Actions
- [ ] Redis caching for product lists and login rate limiting
- [ ] Docker setup and cloud deployment
- [ ] `httpOnly` cookie auth, stricter CORS, image uploads, vector search for "similar products"

## Author

Built by **Fjolla Ademi**, [github.com/fjollaademi](https://github.com/fjollaademi).
