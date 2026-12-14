# GearUp Frontend

**Rent sports and outdoor gear for your next adventure.**

GearUp is a responsive rental marketplace frontend built with Next.js. Customers can discover gear, book rental dates, pay through Stripe Checkout, track orders, and review returned items. Providers manage listings and incoming orders, while administrators manage users, categories, gear, rentals, and payments.

This repository contains the frontend. It requires the GearUp backend API to provide authentication, marketplace data, rentals, and payment processing.

## Features

### Public marketplace

- Homepage with gear categories and the latest listings.
- Gear browsing with category filtering, search, and infinite scrolling.
- Gear details and rental date selection.
- Loading, empty, and error states for API-driven content.

### Customer

- Registration and sign-in.
- Rental checkout and Stripe Checkout redirect.
- Order history and payment status.
- Reviews for eligible returned rentals.

### Provider

- Add, edit, and deactivate gear listings.
- View incoming rental orders and update their status.

### Administrator

- Manage user account status.
- Browse all gear, rentals, and payments.
- Create, edit, and remove gear categories.

## Roles and access

| Role | Main capabilities |
| --- | --- |
| Customer | Browse gear, create rental orders, pay, view orders, and submit reviews. |
| Provider | Manage gear inventory and process incoming orders. |
| Admin | Manage users and categories, and review marketplace gear, rentals, and payments. |

Dashboard access is checked through the backend authentication API. The navbar only provides navigation; it is not the authorization boundary.

## Application routes

| Route | Purpose |
| --- | --- |
| `/` | Homepage, categories, and latest gear |
| `/gear` | Search and browse gear |
| `/gear/[gearId]` | Gear details and rental form |
| `/gear/[gearId]/checkout` | Review a rental and start payment |
| `/payment` | Confirm a Stripe checkout result |
| `/auth/login` | Sign in |
| `/auth/register` | Create an account |
| `/dashboard/customer/orders` | Customer order history |
| `/dashboard/customer/orders/[orderId]/payment` | View payment details for an order |
| `/dashboard/provider/gear` | Provider gear inventory |
| `/dashboard/provider/gear/add` | Add a gear listing |
| `/dashboard/provider/gear/[gearId]/edit` | Edit a gear listing |
| `/dashboard/provider/orders` | Process incoming orders |
| `/dashboard/admin` | Admin user management |
| `/dashboard/admin/categories` | Manage categories |
| `/dashboard/admin/gears` | Browse all gear |
| `/dashboard/admin/rentals` | Browse all rentals |
| `/dashboard/admin/payments` | Browse payments |

## Backend API integration

The frontend calls the GearUp backend from server actions and server-side data helpers. The API base URL is configured with `BACKEND_API_URL`.

| Feature | Backend API |
| --- | --- |
| Authentication | `/api/auth/register`, `/api/auth/login`, `/api/auth/refresh-token`, `/api/auth/me` |
| Categories | `/api/categories` |
| Gear | `/api/providers/gears` and provider gear-management endpoints |
| Rentals | `/api/rentals` and provider order/status endpoints |
| Payments | `/api/payments/create-checkout-session`, `/api/payments/confirm`, `/api/payments`, `/api/payments/:rentalOrderId` |
| Reviews | `/api/reviews` |
| Admin | `/api/admin` endpoints |

See the [GearUp API collection](https://documenter.getpostman.com/view/55201130/2sBYB2q7Sg) for the backend contract.

## Customer payment flow

```text
Sign in → Browse gear → Choose rental dates → Create rental order
        → Stripe Checkout → Verify checkout session → View order status
```

The backend creates the Stripe session and returns the customer to the frontend with Stripe's checkout session ID. The frontend sends that ID to the backend for confirmation; a success query parameter alone is not treated as proof of payment.

### Provider journey

```text
Sign in → Add gear → Receive a rental order → Confirm the order
        → Customer pays → Mark gear as picked up
```

### Rental order statuses

| Status | Meaning and UI action |
| --- | --- |
| `PLACED` | Provider can confirm the order. |
| `CONFIRMED` | Customer can proceed to payment. |
| `PAID` | Provider can mark the gear as picked up. |
| `PICKED_UP` | Customer has the gear and can mark the rental as returned. |
| `RETURNED` | Customer can leave a review. |
| `CANCELLED` | The rental was cancelled. |

## Run locally

### Prerequisites

- Node.js 20.9 or later.
- pnpm (the repository declares pnpm 12.18.0).
- A running GearUp backend API, either locally or at a reachable URL.

### Install and configure

```bash
git clone <repository-url>
cd gearup-frontend
pnpm install
```

Create a `.env.local` file in the project root:

```env
BACKEND_API_URL=http://localhost:5000
```

Use the URL where your backend is listening. Do not commit `.env.local` or put private values in `NEXT_PUBLIC_` variables.

For local Stripe returns, configure the backend's `APP_URL` to the frontend origin:

```env
APP_URL=http://localhost:3000
```

Start the backend separately, then start the frontend:

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

### Available scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the development server |
| `pnpm lint` | Run ESLint |
| `pnpm build` | Create a production build |
| `pnpm start` | Serve the production build locally |

To check a production build locally:

```bash
pnpm build
pnpm start
```

## Deploy to Vercel

1. Push this repository to GitHub, GitLab, or Bitbucket.
2. In [Vercel](https://vercel.com/new), import the frontend repository.
3. Keep the project root at the repository root. Vercel should detect Next.js and pnpm automatically.
4. In **Project Settings → Environment Variables**, set:

   ```env
   BACKEND_API_URL=https://<your-deployed-backend>
   ```

   Add it to the environments you use (Production, Preview, and Development). Use a publicly reachable backend URL; `localhost` will not work from a Vercel deployment.

5. Deploy the project. Later pushes to the connected branch trigger deployments automatically.
6. Configure the backend's `APP_URL` to the deployed frontend origin (for example, `https://your-project.vercel.app`) so Stripe Checkout returns customers to the correct site. Add the custom domain here too if you use one.
7. Create a new Stripe checkout session after changing the backend return URL; existing sessions retain the URL they were created with.

The frontend uses server-side API requests, so `BACKEND_API_URL` does not need a `NEXT_PUBLIC_` prefix. Keep backend secrets such as Stripe keys in the backend deployment, not in this frontend project.

## Tech stack

- Next.js 16 App Router and React
- TypeScript
- Tailwind CSS
- Radix UI and Lucide icons
- Server Actions for backend mutations
- Stripe Checkout through the GearUp backend
