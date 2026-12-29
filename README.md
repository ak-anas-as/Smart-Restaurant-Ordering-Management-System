# 🍽️ QR Restaurant Ordering System

A full-stack, real-time **dine-in ordering platform**. Guests scan the QR code on their table, log in with their mobile number, browse the menu, place orders and view their bill, all from their own phone. The kitchen receives every order **instantly** on a live board, and the owner manages tables, menu, bills and sales from an admin panel.

> **Roles:** Customer · Kitchen · Admin
> **Stack:** React + TypeScript + Tailwind CSS · Node.js + Express · MongoDB · Socket.io

---

## Table of Contents

1. [Overview](#overview)
2. [Key Features](#key-features)
3. [How It Works](#how-it-works)
4. [Tech Stack](#tech-stack)
5. [System Architecture](#system-architecture)
6. [Project Structure](#project-structure)
7. [Security Design](#security-design)
8. [Real-Time Events](#real-time-events)
9. [Database Models](#database-models)
10. [API Reference](#api-reference)
11. [Getting Started](#getting-started)
12. [Environment Variables](#environment-variables)
13. [Demo Walkthrough](#demo-walkthrough)
14. [Docker (Optional)](#docker-optional)
15. [Known Limitations](#known-limitations)
16. [Roadmap](#roadmap)

---

## Overview

Traditional restaurant ordering depends on waiters, paper menus and manual billing. This project replaces that flow with a contactless one:

- Every table has a **unique QR code** carrying a **secret token**.
- The guest scans it, verifies their phone number with an **OTP** and orders directly.
- Orders reach the **kitchen in real time**, and the guest sees the **status of their food live**.
- Orders placed on the same table are merged into **one bill** with GST, which the admin closes at the counter.

It started as a basic food-delivery website (HTML, CSS, Node.js, MongoDB) and was rebuilt into a dine-in system with a new React + TypeScript frontend.

---

## Key Features

### 👤 Customer (mobile-first)
- **QR landing**: scanning verifies the table number and its secret token with the server.
- **Phone + OTP login** (6-digit OTP, 5-minute expiry, limited attempts).
- **Menu** with category chips, search, photos and a *Sold out* state.
- **Cart** with quantity controls and a live GST breakdown.
- **Place order** (pay at counter). Several orders on one table are allowed.
- **Live order tracker**: Placed → Preparing → Ready → Served, updated instantly.
- **Bill page**: all unpaid orders of the table merged into one receipt with 5% GST.
- Automatic logout and redirect when the session expires.

### 👨‍🍳 Kitchen
- **Live order board** with three columns: *New*, *Preparing*, *Ready*.
- New orders appear **without refreshing** (Socket.io), with a running timer per order.
- Orders older than 10 minutes are flagged *Running late*.
- One-click status progression, validated on the server (no skipping steps).

### 🛠️ Admin
- **Dashboard**: today's orders and revenue, busy tables, average order value, 7-day sales chart, top-selling items, recent orders. Updates live.
- **Tables & QR**: create tables, enable/disable them, view, **print** or copy each table's QR.
- **Menu management**: add, edit, delete items, toggle availability, preview photos.
- **Bills**: pending and paid tabs, table-wise merged bills, **Mark as Paid**, **Print bill**.

---

## How It Works

```
Guest scans table QR
        │
        ▼
  /?table=3&token=ab12…  ──►  Server verifies table + token
        │
        ▼
  Phone number ──► OTP ──► Customer JWT (12 h)
        │
        ▼
  Menu ──► Cart ──► Place order  (price is read from the database)
        │
        ├──► Socket.io "order:new" ──► Kitchen board  (room: panel)
        │
        ▼
  Kitchen moves order: Placed → Preparing → Ready → Served
        │
        └──► Socket.io "order:updated" ──► Guest tracker (room: table:3) + Admin
        │
        ▼
  Admin marks the table's bill as Paid  ──►  Table is clean for the next guest
```

---

## Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Frontend** | React 19, TypeScript, Vite | Component-based, type-safe UI with fast builds |
| **Styling** | Tailwind CSS | Responsive, consistent blue & white design system |
| **Routing** | React Router | Customer, kitchen and admin routes with role guards |
| **HTTP client** | Axios | API calls with token interceptors and auto-logout |
| **Real-time (client)** | socket.io-client | Live kitchen board, live order tracker, live dashboard |
| **QR codes** | qrcode.react | Per-table QR generation and printing |
| **Backend** | Node.js, Express 5 | REST API |
| **Real-time (server)** | Socket.io | Room-based event broadcasting (`panel`, `table:N`) |
| **Database** | MongoDB, Mongoose | Document storage, TTL index for OTP expiry |
| **Auth** | JSON Web Tokens, bcrypt | Separate customer and admin/kitchen tokens, hashed passwords |
| **SMS (optional)** | Fast2SMS | Real OTP delivery (demo mode shows OTP on screen) |
| **DevOps (optional)** | Docker, nginx | Containerised backend and static frontend |

---

## System Architecture

```
┌─────────────────────┐        HTTPS / REST         ┌──────────────────────┐
│  React + TypeScript │ ──────────────────────────► │  Express API         │
│  (Customer, Kitchen,│                             │  - Auth middlewares  │
│   Admin)            │ ◄────────────────────────── │  - Controllers       │
│                     │        WebSocket            │  - Socket.io server  │
└─────────────────────┘      (Socket.io events)     └──────────┬───────────┘
                                                               │ Mongoose
                                                    ┌──────────▼───────────┐
                                                    │      MongoDB         │
                                                    └──────────────────────┘
```

- **Two independent auth systems:** customers (phone OTP, `CUSTOMER_JWT_SECRET`) and admin/kitchen (email + password, `ACCOUNT_JWT_SECRET`).
- **Socket rooms:** staff join `panel`; each guest joins only `table:<number>` for their own table.

---

## Project Structure

```
Food-Delevery/
├── Backend/
│   └── src/
│       ├── index.js                 # Entry: DB connect + HTTP server + Socket.io
│       ├── app.js                   # Express app and route mounting
│       ├── socket.js                # Socket.io auth, rooms, emit helpers
│       ├── db/                      # MongoDB connection
│       ├── models/                  # Table, Customer, Otp, TableOrder, Food, Account
│       ├── controllers/             # Business logic per feature
│       ├── routers/                 # Route definitions
│       ├── middlewares/             # verifyCustomer, verifyAccount (role guard)
│       ├── utils/sendSms.js         # OTP delivery (Fast2SMS / test mode)
│       └── scripts/seedAccounts.js  # Creates the admin and kitchen accounts
│
└── frontend/
    ├── public/images/               # Food photos
    └── src/
        ├── api/                     # Axios client and API functions
        ├── components/              # FoodCard, CartBar, RequireRole
        ├── context/                 # Auth, Cart and Table state
        ├── pages/
        │   ├── customer/            # QrLanding, Login, Menu, Cart, Orders, Bill
        │   └── panel/               # PanelLogin, Kitchen, Admin (Dashboard, Tables, Menu, Bills)
        ├── utils/                   # Account session helpers
        ├── socket.ts                # Socket.io client helpers
        ├── config.ts                # Restaurant name, GST rate
        └── types/                   # Shared TypeScript types
```

---

## Security Design

| Concern | How it is handled |
|---|---|
| **Fake table orders** | Every QR carries a random per-table token. Table number alone is useless; the server re-verifies number + token on every order and bill request. |
| **Price tampering** | The client sends only `foodId` and `quantity`. **Prices are read from the database** on the server. Quantity is limited to 1–20. |
| **OTP safety** | OTPs are stored as a SHA-256 hash, expire after 5 minutes (MongoDB TTL index), are single-use and locked after 5 wrong attempts. |
| **Role-based access** | JWT carries the role. `verifyAccount("admin")` / `verifyAccount("kitchen", "admin")` protect every staff route. Kitchen cannot open admin APIs or pages. |
| **Passwords** | Hashed with bcrypt. Login errors never reveal whether the email or the password was wrong. |
| **Status integrity** | Order status can only move one step forward (Placed → Preparing → Ready → Served), validated on the server. |
| **Live data isolation** | Sockets are authenticated. A guest can only join the room of the table they verified; staff sockets require a valid staff token. |
| **Session expiry** | Tokens last 12 hours. An expired token triggers automatic logout and redirect. |
| **Secrets** | All secrets live in `.env` (never committed). Admin/kitchen accounts are created by a seed script, not an open signup. |

---

## Real-Time Events

| Event | Emitted when | Received by |
|---|---|---|
| `order:new` | A guest places an order | Room `panel` and room `table:<n>` |
| `order:updated` | Kitchen changes an order's status | Room `panel` and room `table:<n>` |
| `bill:paid` | Admin marks a table's bill as paid | Room `panel` and room `table:<n>` |

Connection auth (Socket.io handshake):
- **Staff:** `{ token }` (account JWT)
- **Guest:** `{ kind: "customer", token, tableNumber, qrToken }`

---

## Database Models

| Model | Key fields |
|---|---|
| **Table** | `tableNumber` (unique), `qrToken` (unique, random), `isActive` |
| **Customer** | `phone` (unique), `name` |
| **Otp** | `phone`, `otpHash`, `attempts`, `expiresAt` (TTL) |
| **Food** | `name`, `description`, `price`, `image`, `category`, `isAvailable` |
| **TableOrder** | `tableNumber`, `customer`, `items[]` (name, price, quantity snapshot), `subtotal`, `status`, `paymentMethod`, `paymentStatus`, `paidAt` |
| **Account** | `name`, `email` (unique), `password` (hashed), `role` (`admin` / `kitchen`) |

Item name and price are **snapshotted** into each order, so later menu price changes never alter past bills.

---

## API Reference

Base URL: `/api/v1`. 🔓 public · 👤 customer token · 🛠️ admin · 👨‍🍳 kitchen or admin.

**Tables**

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/tables/verify?table=&token=` | 🔓 | Validate a scanned QR |
| GET | `/tables` | 🛠️ | List tables |
| POST | `/tables/add` | 🛠️ | Create a table (token auto-generated) |
| PATCH | `/tables/:tableNumber/toggle` | 🛠️ | Enable / disable a table |
| GET | `/tables/qr/:tableNumber` | 🛠️ | QR link and image |

**Customer auth**

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/customer-auth/send-otp` | 🔓 | Send OTP to a phone number |
| POST | `/customer-auth/verify-otp` | 🔓 | Verify OTP and receive a customer token |

**Menu**

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/foods`, `/foods/:id` | 🔓 | Read the menu |
| POST | `/foods` | 🛠️ | Add an item |
| PUT | `/foods/:id` | 🛠️ | Edit an item |
| PATCH | `/foods/:id/availability` | 🛠️ | Toggle available / sold out |
| DELETE | `/foods/:id` | 🛠️ | Delete an item |

**Orders and bill (customer)**

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/table-orders/place` | 👤 | Place an order |
| GET | `/table-orders/orders?tableNumber=&token=` | 👤 | Unpaid orders of the table |
| GET | `/table-orders/bill?tableNumber=&token=` | 👤 | Merged bill with GST |

**Kitchen**

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/kitchen/orders` | 👨‍🍳 | Active orders |
| PATCH | `/kitchen/orders/:id/status` | 👨‍🍳 | Move an order to the next status |

**Admin: bills and analytics**

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/account-auth/login` | 🔓 | Admin / kitchen login |
| GET | `/bills` | 🛠️ | Pending and paid-today bills |
| PATCH | `/bills/table/:tableNumber/pay` | 🛠️ | Mark a table's bill as paid |
| GET | `/dashboard` | 🛠️ | Dashboard statistics |

> The legacy routes of the original delivery website (`/users`, `/cart`, `/orders`, `/payment`) are still mounted but are not used by the dine-in flow.

---

## Getting Started

### Prerequisites
- Node.js 20.19+ (22 recommended)
- A MongoDB database (MongoDB Atlas free tier works)

### 1. Backend

```bash
cd Backend
npm install
```

Create a `.env` file (see [Environment Variables](#environment-variables)), then:

```bash
# Create the admin and kitchen accounts (run once)
node -r dotenv/config src/scripts/seedAccounts.js

# Start the API with auto-reload
npm run dev
```

You should see `MONGODB IS CONNECTED` and the server port.

### 2. Frontend

```bash
cd frontend
npm install
```

Create `frontend/.env`:

```
VITE_API_URL=http://localhost:8000/api/v1
```

```bash
npm run dev
```

Open `http://localhost:5173`.

### 3. First-time setup (as admin)

1. Log in at `/admin-login` (Admin tab).
2. **Tables & QR**: add your tables.
3. **Menu**: add food items (photos go in `frontend/public/images`, use the path `/images/<file>`).
4. Open a table's QR link (**Copy link**) as a guest.

---

## Environment Variables

**Backend (`Backend/.env`)**

| Variable | Description |
|---|---|
| `PORT` | API port (e.g. `8000`) |
| `MONGO_URI` | MongoDB connection string |
| `CUSTOMER_JWT_SECRET` | Secret for guest tokens |
| `ACCOUNT_JWT_SECRET` | Secret for admin / kitchen tokens (use a different value) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Admin account created by the seed script (8+ characters) |
| `KITCHEN_EMAIL`, `KITCHEN_PASSWORD` | Kitchen account created by the seed script (8+ characters) |
| `SHOW_DEMO_OTP` | `true` shows the OTP on the login screen instead of sending an SMS (demo only) |
| `FAST2SMS_API_KEY` | Optional. Enables real SMS when demo mode is off |

The original delivery site's variables (access-token secrets, payment keys) are still needed only if its legacy routes are used.

**Frontend (`frontend/.env`)**

| Variable | Description |
|---|---|
| `VITE_API_URL` | Base URL of the API, e.g. `http://localhost:8000/api/v1` |

---

## Demo Walkthrough

1. **Admin:** show *Tables & QR* (print a QR), then *Menu*.
2. **Guest:** open the table link, enter a mobile number, use the on-screen demo OTP, add items, review GST in the cart, **Place Order**.
3. **Kitchen** (separate browser or incognito window): the order appears instantly; press **Start Preparing**.
4. **Guest:** open *Orders*; the tracker updates live. Kitchen presses **Mark Ready**.
5. **Admin:** *Dashboard* numbers update; open *Bills*, **Mark as Paid**, **Print bill**.
6. **Guest:** the bill is now empty, ready for the next customer.

> Admin and kitchen store their login in the same browser key, so use two different browsers (or an incognito window) to keep both logged in at once.

---

## Docker (Optional)

Dockerfiles for the backend (Node) and the frontend (multi-stage build served by nginx) plus a `docker-compose.yml` are included in the repository.

```bash
docker compose up --build
```

- Frontend: `http://localhost:3000`
- API: `http://localhost:8000`

The backend reads its configuration from `Backend/.env`; the frontend's API URL is passed as a build argument.

---

## Known Limitations

- **OTP runs in demo mode** by default (shown on screen). Real SMS needs the Fast2SMS key and wallet balance.
- **Online payment is not enabled.** The cart shows *Pay online* as "Coming soon"; payment is collected at the counter and marked paid by the admin.
- QR codes encode the address the admin page is opened from. For real guests, deploy the app and print QR codes from the deployed admin panel (a `localhost` QR works only on the same computer).
- Customer and admin sessions use `localStorage` tokens with a 12-hour lifetime.

---

## Roadmap

- [ ] Online payments (Razorpay) with automatic *Paid* status
- [ ] Production SMS OTP provider
- [ ] Deployment (frontend + API + managed MongoDB) with HTTPS
- [ ] Order cancellation and item-level notes (e.g. "less spicy")
- [ ] Staff management screen and audit log
- [ ] Rate limiting on OTP and login endpoints
- [ ] Automated tests (API and UI)

---

## Author

Built by **[ANAS KHAN]**