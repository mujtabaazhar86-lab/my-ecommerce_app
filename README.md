# MarketHub

A multi-vendor e-commerce marketplace built with **Next.js**, **React**, **PostgreSQL**, and **Prisma**. MarketHub brings customers, store owners, and delivery partners into one application, with role-aware experiences for browsing products, managing stores, processing orders, and handling deliveries.

<p align="center">
  <a href="https://nextjs.org/docs"><img src="https://img.shields.io/badge/Next.js-16-black?logo=next.js" alt="Next.js 16" /></a>
  <a href="https://react.dev/"><img src="https://img.shields.io/badge/React-19-149eca?logo=react" alt="React 19" /></a>
  <a href="https://www.prisma.io/docs"><img src="https://img.shields.io/badge/Prisma-7-2d3748?logo=prisma" alt="Prisma 7" /></a>
  <a href="https://www.postgresql.org/"><img src="https://img.shields.io/badge/PostgreSQL-Database-4169e1?logo=postgresql&logoColor=white" alt="PostgreSQL" /></a>
  <a href="https://tailwindcss.com/"><img src="https://img.shields.io/badge/Tailwind_CSS-4-06b6d4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4" /></a>
</p>

---

## Contents

- [Overview](#overview)
- [Features](#features)
- [Technology stack](#technology-stack)
- [Application structure](#application-structure)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Database setup](#database-setup)
- [Available scripts](#available-scripts)
- [Application routes](#application-routes)
- [Architecture notes](#architecture-notes)
- [Current scope and limitations](#current-scope-and-limitations)
- [Contributing](#contributing)
- [License](#license)

## Overview

MarketHub is designed around a multi-vendor marketplace workflow:

1. Customers discover products from marketplace stores.
2. Vendors create and manage their stores and product listings.
3. Customers place orders that can contain products from multiple stores.
4. Store orders are tracked separately so each vendor can manage their part of an order.
5. Delivery partners can view available delivery assignments, accept work, and complete delivery verification.

The application uses role-aware UI rendering and server-side session checks to support customer, vendor, and delivery workflows.

## Features

### Customer experience

- Account registration and sign-in with email/password.
- Google sign-in support.
- Profile completion and role selection.
- Product discovery with category and subcategory information.
- Product search, filtering, and price sorting.
- Product detail and store pages.
- Shopping cart and checkout flow.
- Customer order history and order details.
- Product comments and comment likes, backed by the data model.

### Vendor experience

- Create or update a store profile.
- Upload store logos and banners.
- Set store address, location, and delivery fee.
- Create product listings with descriptions, prices, categories, and images.
- Upload up to five product images to Cloudinary.
- View and manage vendor products and orders.
- Update order status and initiate delivery assignment workflows.

### Delivery partner experience

- View available delivery assignments.
- Accept an available assignment.
- View store pickup and customer delivery information.
- Open pickup and destination addresses in Google Maps.
- Complete the delivery workflow with an OTP verification step.

### AI and integrations

- An AI API route built with LangChain and LangGraph.
- Gemini-powered model integration.
- Tavily search tool integration in the AI workflow.
- Cloudinary image upload and deletion utilities.

> AI functionality is an integration point in the current codebase; the exact user-facing workflow may evolve as the feature is developed.

## Technology stack

| Area | Technologies |
| --- | --- |
| Framework | Next.js 16 (App Router) |
| UI | React 19, Tailwind CSS 4 |
| Language | JavaScript / JSX |
| Authentication | NextAuth.js, bcryptjs |
| Database | PostgreSQL |
| ORM | Prisma 7 |
| Client state | Redux Toolkit, React Redux |
| HTTP requests | Axios, Fetch API |
| Validation | Zod |
| Media storage | Cloudinary |
| AI orchestration | LangChain, LangGraph |
| AI model integration | Google Gemini |
| Search tool integration | Tavily |
| Maps | Leaflet, React Leaflet, Google Maps links |
| Icons | Lucide React, React Icons |

## Application structure

```text
my-ecommerce_app/
├── app/
│   ├── (authentication)/       # Login, registration, profile completion
│   ├── (user-page)/            # Customer marketplace, checkout, orders
│   ├── (vendor-page)/          # Store, product, and vendor order pages
│   ├── (delivery-boy)/         # Delivery partner workflow
│   ├── api/                    # Route handlers and backend endpoints
│   ├── components/             # Shared map and location components
│   ├── layout.js
│   └── page.js                 # Role-aware application entry
├── generated/
│   └── prisma/                 # Generated Prisma client
├── hooks/                      # Data-fetching and application hooks
├── lib/
│   ├── validation/             # Shared validation schemas
│   ├── cloudinary.js           # Media upload utilities
│   ├── prisma.js               # Prisma client setup
│   └── seed.js                 # Database seed helpers
├── prisma/
│   ├── migrations/             # Database migration history
│   └── schema.prisma           # Database models and relationships
├── public/                     # Static assets
├── redux/                      # Redux slices and store
├── proxy.js                    # Authentication and route access checks
├── next.config.mjs
└── package.json
```

## Getting started

### Prerequisites

Install the following before running the project:

- Node.js (use a version compatible with the installed Next.js release).
- npm.
- A running PostgreSQL database.
- A Cloudinary account for image uploads.
- Google OAuth credentials if you want to enable Google sign-in.
- Gemini and Tavily API credentials if you want to use the AI route.

### 1. Clone the repository

```bash
git clone https://github.com/mujtabaazhar86-lab/my-ecommerce_app.git
cd my-ecommerce_app
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root and add the variables described in [Environment variables](#environment-variables).

### 4. Generate the Prisma client

```bash
npx prisma generate
```

### 5. Apply database migrations

For local development:

```bash
npx prisma migrate dev
```

For an environment where migrations have already been created:

```bash
npx prisma migrate deploy
```

### 6. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Environment variables

Create a `.env` file in the repository root. Never commit real credentials or secrets.

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string used by Prisma |
| `NEXTAUTH_SECRET` | Secret used to sign and encrypt NextAuth session tokens |
| `NEXTAUTH_URL` | Application base URL, commonly `http://localhost:3000` during local development |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |
| `GOOGLE_API_KEY` | Google API key used by the Gemini integration |
| `TAVILY_API_KEY` | Tavily API key used by the AI search tool |

Example template:

```dotenv
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE?schema=public"

NEXTAUTH_SECRET="replace-with-a-long-random-secret"
NEXTAUTH_URL="http://localhost:3000"

GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""

CLOUDINARY_CLOUD_NAME=""
CLOUDINARY_API_KEY=""
CLOUDINARY_API_SECRET=""

GOOGLE_API_KEY=""
TAVILY_API_KEY=""
```

Some integrations are optional for basic local development, but their related features will not work until valid credentials are configured. Keep your production secrets in your deployment provider's environment-variable settings.

## Database setup

The database schema is defined in `prisma/schema.prisma`.

Core models include:

- `User` — accounts and marketplace roles.
- `Store` — vendor storefront information.
- `Category` and `Subcategory` — product classification.
- `Product` — product details, price, stock, and images.
- `Order`, `ShopOrder`, and `OrderItem` — customer orders and per-store order records.
- `Assignment` — delivery assignment and verification data.
- `Comment` and `CommentLike` — product discussion and likes.

After changing the Prisma schema, create and apply a migration:

```bash
npx prisma migrate dev --name describe_your_change
npx prisma generate
```

To inspect the database locally:

```bash
npx prisma studio
```

## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |
| `npx prisma generate` | Generate the Prisma client |
| `npx prisma studio` | Open Prisma Studio |
| `npx prisma migrate dev` | Create and apply a development migration |
| `npx prisma migrate deploy` | Apply existing migrations |

## Application routes

| Route | Purpose |
| --- | --- |
| `/` | Role-aware application entry |
| `/login` | Sign in |
| `/register` | Create an account |
| `/complete-profile` | Complete profile and select a role |
| `/create-edit-store` | Vendor store setup and editing |
| `/create-item` | Create a product listing |
| `/products` | Vendor product management route |
| `/orders` | Vendor order management |
| `/store/[slug]` | Public-facing store page |
| `/[productid]` | Product detail route |
| `/checkout` | Customer checkout |
| `/userorders` | Customer order history |

Route groups in parentheses are Next.js organizational groups and do not become URL segments.

## Architecture notes

- **App Router:** UI pages and backend route handlers live under `app/`.
- **Authentication:** NextAuth provides credential and Google sign-in; the application session carries the user's role.
- **Access control:** `proxy.js` redirects unauthenticated users and restricts selected vendor routes.
- **Data access:** Prisma connects application services to PostgreSQL.
- **Client state:** Redux Toolkit stores shared customer, vendor, and delivery state.
- **Media:** Cloudinary handles uploaded product and store images.
- **Order model:** A customer order can be split into separate store orders, allowing each vendor's part to be tracked independently.

## Current scope and limitations

This README describes the repository as it exists; it does not imply that every planned marketplace capability is production-ready.

- The repository does not currently show a payment-provider integration. The checkout flow should not be described as supporting online card payments until one is implemented.
- An `ADMIN` role exists in the Prisma schema, but a complete admin dashboard is not documented as an implemented application workflow here.
- The AI route and its integrations are present, but the final product-facing AI experience may still be under development.
- Configure and test authentication, delivery verification, database permissions, and environment secrets before deploying to production.

## Contributing

Contributions and improvements are welcome.

1. Fork the repository.
2. Create a feature branch: `git checkout -b feature/your-feature`.
3. Make your changes and run the relevant checks.
4. Commit your work: `git commit -m "describe your change"`.
5. Push the branch and open a pull request.

Please avoid committing `.env` files, API keys, database credentials, or generated secrets.

## License

No license file is currently present in the repository. Unless a license is added, the project should be treated as having all rights reserved; check with the repository owner before redistributing or reusing the code.
