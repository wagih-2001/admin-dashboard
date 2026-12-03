# E-commerce Admin Dashboard

A modern, responsive administration dashboard for managing an e-commerce store. Built with React, TypeScript, Vite, Tailwind CSS v4, and shadcn/ui.

> Frontend repository: [wagih-2001/admin-dashboard](https://github.com/wagih-2001/admin-dashboard)  
> Backend repository: [wagih-2001/E-commerce-nest](https://github.com/wagih-2001/E-commerce-nest)

## Overview

The dashboard provides an administrative interface for the store's operational workflows. It connects to the NestJS backend through a shared Axios client and uses TanStack Query for server-state management and Zustand for client-side authentication state.

The application is organized by feature so that pages, hooks, API services, schemas, and types remain grouped by business domain.

## Features

- **Authentication** – Admin sign-in, protected application routes, persisted authentication state, and profile initialization.
- **Dashboard Overview** – Operational summary based on available backend data.
- **Products** – Create, view, update, and manage product information and images.
- **Categories** – Manage product categories.
- **Brands** – Manage product brands.
- **Orders** – Review orders, inspect order details, and perform supported order actions.
- **Coupons** – Manage discount coupons and their configuration.
- **Reviews** – View customer product reviews.
- **Inventory** – Monitor product stock and update stock quantities.
- **Settings** – View account information, update the profile picture, and choose the application theme.
- **Light and Dark Themes** – Theme selection persisted between visits.
- **Responsive Layout** – Dashboard navigation and pages adapt to different screen sizes.

Feature availability and actions depend on the endpoints and permissions implemented by the backend.

## Tech Stack

| Category | Technologies |
| --- | --- |
| UI | React 19, TypeScript |
| Build tooling | Vite |
| Styling | Tailwind CSS v4 |
| Components | shadcn/ui (Base UI / Nova preset) |
| Routing | React Router |
| Server state | TanStack Query |
| Client state | Zustand |
| HTTP | Axios |
| Forms | React Hook Form, Zod |
| Charts | Recharts |
| Icons | Lucide React |
| Notifications | Sonner |

## Architecture

The codebase follows a feature-oriented structure:

```text
src/
├── assets/
├── components/
│   ├── ui/
│   └── shared/
├── features/
│   ├── auth/
│   ├── dashboard/
│   ├── products/
│   ├── categories/
│   ├── brand/
│   ├── orders/
│   ├── coupons/
│   ├── reviews/
│   ├── inventory/
│   └── settings/
├── hooks/
├── layouts/
├── lib/
├── locales/
├── providers/
├── routes/
├── services/
└── store/
```

Each feature can contain its own components, hooks, pages, schemas, services, and types. Shared infrastructure such as the Axios instance, providers, layouts, and UI primitives lives outside individual features.

## Getting Started

### Prerequisites

- Node.js (use a current LTS release)
- npm
- Access to the E-commerce NestJS API

### 1. Clone the repository

```bash
git clone https://github.com/wagih-2001/admin-dashboard.git
cd admin-dashboard
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a local `.env` file in the project root:

```env
VITE_API_URL=https://e-commerce-nest-pfu9.onrender.com
```

Set `VITE_API_URL` to the base URL of your running backend.

Do not commit `.env` files, credentials, tokens, or private keys. Only expose values prefixed with `VITE_` that are intentionally safe to be included in the browser bundle. Never place server-side secrets in frontend environment variables.

### 4. Start the development server

```bash
npm run dev
```

Vite will print the local development URL in the terminal (typically `http://localhost:5173`).

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Run TypeScript project checks and create a production build |
| `npm run lint` | Run ESLint |
| `npm run preview` | Preview the production build locally |

## Backend Integration

This frontend is designed to work with the [E-commerce NestJS backend](https://github.com/wagih-2001/E-commerce-nest).

The API base URL is configured through `VITE_API_URL`. Requests are sent through the shared Axios instance, which attaches the authenticated access token where available. Feature-level API services and TanStack Query hooks are responsible for communicating with backend resources and refreshing affected queries after mutations.

Before changing an API service or its TypeScript types, verify the relevant backend controller, service, DTO, model, guards, and global response interceptor. The backend implementation is the source of truth for:

- Endpoint paths and HTTP methods
- Request payloads and query parameters
- Authentication and role requirements
- Multipart upload field names
- Response envelopes and pagination
- Supported state transitions and business rules

The dashboard must not assume that an endpoint or capability exists unless it is implemented by the backend.

## Design

The interface uses a professional dashboard visual system built around deep navy surfaces, muted gold accents, neutral backgrounds, Geist typography, and Lucide icons. Light and Dark themes are supported through the application's theme provider and Tailwind's dark variant.

## Security Notes

- Keep local environment files out of Git.
- Rotate any credential that has been accidentally committed.
- Never put backend secrets, database connection strings, JWT signing secrets, or Cloudinary secrets in frontend code.
- Frontend route guards improve navigation UX but do not replace backend authorization. The backend must enforce access control on protected endpoints.

## Current Scope and Limitations

The dashboard reflects the capabilities exposed by the connected backend. Features such as customer administration, advanced analytics, payment processing, or other workflows must not be considered available unless their corresponding backend endpoints and business logic are implemented.

For payment-related operations, distinguish order status from payment status. An order action must not be treated as proof of successful payment unless the backend confirms payment through a verified payment integration.

## Contributing

1. Create a feature branch.
2. Keep changes scoped to the relevant feature.
3. Update API types and services when backend contracts change.
4. Run the build and lint checks before opening a pull request.

```bash
npm run build
npm run lint
```

## License

No license has been specified for this repository. All rights are reserved unless a license is added by the repository owner.

---

**Built by [Wagih Ahmed](https://github.com/wagih-2001).**
