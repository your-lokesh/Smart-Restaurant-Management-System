# AURA RESTAURANT OS | Version 10.0.0 (Master Release)
> **Enterprise Smart Restaurant Management Platform** — Real-Time Multi-Station Architecture, QR Contactless Mobile Ordering, Interactive Kitchen Display System (KDS), Floor Waiter Station & Service Dispatch, Tax Invoicing & POS Settlement, Indian 5% GST (2.5% CGST + 2.5% SGST), Split Checks, Cash & Simulated UPI, Customer Feedback Hub, Executive Analytics with Recharts, 3 CSV Data Exporters, Multi-Role RBAC Security, Prisma ACID Relational Database.

![Version](https://img.shields.io/badge/version-10.0.0--v10_Production_Master-orange?style=flat-square)
![Stack](https://img.shields.io/badge/stack-React_18_•_TypeScript_•_Vite_•_TailwindCSS_•_Node.js_•_Express_•_SQLite_•_Prisma_•_Socket.IO_•_Recharts-black?style=flat-square)
![Test Coverage](https://img.shields.io/badge/tests-9_Automated_Suites_•_100%25_PASS-emerald?style=flat-square)
![RBAC](https://img.shields.io/badge/security-5_Role_RBAC_•_Bcrypt_•_JWT-blue?style=flat-square)
![Currency](https://img.shields.io/badge/currency-INR_(₹)_•_5%25_GST_•_Rounding-orange?style=flat-square)

---

## 🍽️ Complete Restaurant Workflow

```
 [1. QR Code Scan] ──► [2. Customer Menu] ──► [3. Cart & Modifiers] ──► [4. Transactional Order]
                                                                                   │
                                                                                   ▼
 [8. Simulated UPI / Cash] ◄── [7. 5% GST Invoice] ◄── [6. Waiter Serves] ◄── [5. KDS Progression]
            │
            ▼
 [9. 1-5★ Guest Review] ──► [10. Executive Analytics & CSV Export]
```

AURA RESTAURANT OS delivers a seamless, end-to-end dining experience across every station:
1. **QR Scan**: Diners scan high-contrast, table-specific QR codes generated dynamically on the floor table layout.
2. **Customer Digital Menu**: Opens a clean mobile interface displaying culinary categories, INR prices (`₹`), FSSAI green-dot vegetarian indicators, preparation times, and dish descriptions.
3. **Cart & Customization**: Diners adjust quantities, add dietary instructions ("Less oil", "Medium spice"), and review real-time subtotal calculations.
4. **Order Placement**: Orders are submitted and persisted in SQLite via **Prisma ACID transactions** (`prisma.$transaction`), calculating authoritative 5% GST, assigning unique tracking numbers (`#ORD-XXXX`), and dynamically updating table status to `OCCUPIED`.
5. **Kitchen Display System (KDS)**: Ticket arrives instantly over **Socket.IO WebSockets** with sound notification. Culinary chefs bump tickets through 4 status stages: `NEW → ACCEPTED → PREPARING → READY`.
6. **Floor Waiter Station**: Waiters receive ready-to-serve chimes, handle customer service requests (`WATER`, `CALL_WAITER`, `BILL`), acknowledge/resolve calls, and mark orders as `SERVED`.
7. **Billing & Tax Invoices**: Cashiers generate formal tax invoices with configurable discounts (percentage or flat), optional service charges (5%), Indian standard **5% GST** (2.5% CGST + 2.5% SGST), and mathematical rupee rounding.
8. **POS Payment Settlement**: Cashiers settle checks via **Physical Cash** (with tendered change calculation) or **Simulated UPI QR** (with dynamic NPCI string and sandbox demo warnings). Includes split bill capability (2 to 10 guests) and strict duplicate billing/payment guards.
9. **Customer Dining Feedback**: Diners rate **Food Quality** (1-5★), **Service Hospitality** (1-5★), and **Overall Experience** (1-5★) with written reviews from their mobile menu.
10. **Executive Analytics & Reports**: Executives analyze live SQLite metrics (Daily, Weekly, Monthly revenue, AOV, Table Occupancy, Best/Least Selling food velocity, Payment tender shares) with **Recharts Area & Donut charts**, and download **Sales CSV**, **Dishes CSV**, and **Reviews CSV** reports.

---

## 🛡️ Verification Checklist & Invariants (100% Passed)

- [x] **Every Button Works**: Navigation pills, bump orders, service acknowledge, bill generate, split check, settle cash/UPI, CSV download, and review submit.
- [x] **Every Form Works**: Table modal, menu dish editor, order placement, discount inputs, cash tendered calculator, feedback stars, and settings form.
- [x] **Every API Works**: 100% route availability across Auth, Tables, Menu, Customer, KDS, Waiter, Billing, Settings, Staff, and Analytics.
- [x] **Database Records Persist**: Full relational SQLite persistence with Prisma schema migrations and seed scripts.
- [x] **Authentication is Secure**: Passwords hashed with `bcryptjs` (cost 10); stateless JWT bearer token extraction.
- [x] **Role Permissions Work (RBAC)**: Strict role boundaries verified for `ADMIN`, `MANAGER`, `WAITER`, `KITCHEN`, `CASHIER`.
- [x] **Real-Time Updates Work**: Low-latency Socket.IO event broadcasting for tickets, bump updates, service requests, and payments.
- [x] **Billing Calculations Correct**: Authoritative server math for food subtotal, discounts, 2.5% CGST + 2.5% SGST, service charge, and rounding.
- [x] **No Duplicate Orders or Payments**: Enforced via `@unique` Prisma indexes and backend validation guards.
- [x] **No Broken Navigation**: All 10 navigation views are live, interactive, and connected to the real SQLite database.
- [x] **Mobile Responsiveness**: Adaptive layouts for mobile phones (customer menu), tablets (KDS/Waiter station), and desktop screens.

---

## 🚀 Quick Start: Run Locally in One Command

### 1. Prerequisites
- **Node.js**: `v18.0.0` or higher (`v20.x` recommended)
- **npm**: `v9.0.0` or higher

### 2. Installation & Setup
From the repository root:

```powershell
# 1. Install all dependencies across root, server, and client
npm install

# 2. Initialize database schema & seed demo data
npm run seed

# 3. Start both Backend (Port 5000) & Frontend (Port 5173) concurrently
npm run dev
```

The system will start concurrently:
- **Staff Enterprise Station**: [http://localhost:5173](http://localhost:5173)
- **Customer Mobile Menu**: [http://localhost:5173/menu/:tableId](http://localhost:5173/menu/cmwuylt6j000mug00z0qrt9mq)
- **Backend API & WebSockets**: [http://localhost:5000](http://localhost:5000)
- **API Health Check**: [http://localhost:5000/api/health](http://localhost:5000/api/health)

---

## 🔑 Demo Login Credentials

The seed script (`npm run seed`) populates 5 role-specific demo accounts:

| Role | Email | Password | Name | Position & Responsibilities |
| :--- | :--- | :--- | :--- | :--- |
| **`ADMIN`** | `admin@restaurant.com` | `Admin@123` | Marco Rossi | General Manager & Executive Admin (Full System Access) |
| **`MANAGER`** | `manager@restaurant.com` | `Manager@123` | Sarah Jenkins | Floor Operations Manager (Analytics, Tables, Roster, Billing) |
| **`CASHIER`** | `cashier@restaurant.com` | `Cashier@123` | Emily Wong | Lead POS Cashier (Billing, GST Invoices, Cash/UPI, Split Checks) |
| **`WAITER`** | `waiter@restaurant.com` | `Waiter@123` | Liam Vance | Floor Captain (Assigned Tables, Service Calls, Serve Orders) |
| **`KITCHEN`** | `kitchen@restaurant.com` | `Kitchen@123` | Carlos Mendez | Executive Head Chef (KDS Pipeline, Order Bump, 86'd Stockout) |

---

## 🧪 Comprehensive Automated Test Suites

All 9 automated test suites can be executed with a single command:

```powershell
cd server

# Run Master End-to-End Workflow Integration Test
npm.cmd run test:e2e

# Run Complete Regression Suite Across All 9 Modules (100% Pass)
npm.cmd run test:all
```

Individual test suites:
```powershell
npm.cmd run test:auth       # Multi-Role Authentication & RBAC (Version 2)
npm.cmd run test:tables     # Table Management & Active Order Deletion Guard (Version 3)
npm.cmd run test:menu       # Menu Administration & 86-Stockouts (Version 4)
npm.cmd run test:order      # Customer QR Ordering & ACID Transactions (Version 5)
npm.cmd run test:kds        # Real-Time KDS & WebSockets (Version 6)
npm.cmd run test:waiter     # Waiter Station & Service Dispatch (Version 7)
npm.cmd run test:billing    # Billing, GST Calculations & Split Checks (Version 8)
npm.cmd run test:analytics  # Live Analytics Engine & Customer Reviews (Version 9)
npm.cmd run test:e2e        # Master E2E Complete Workflow (Version 10)
```

---

## 📚 Project Documentation Hub

Complete, in-depth architectural and developer documentation is available in the `docs/` directory:
- [docs/ARCHITECTURE.md](file:///c:/Users/Lokesh/Desktop/Smart%20Restaurant%20management%20System/docs/ARCHITECTURE.md) — Multi-tier architecture, component subsystems, security model, and fiscal tax rules.
- [docs/ER_DIAGRAM.md](file:///c:/Users/Lokesh/Desktop/Smart%20Restaurant%20management%20System/docs/ER_DIAGRAM.md) — Complete visual Mermaid ER diagram, schema relationships, foreign keys, and indexes.
- [docs/API_DOCUMENTATION.md](file:///c:/Users/Lokesh/Desktop/Smart%20Restaurant%20management%20System/docs/API_DOCUMENTATION.md) — Exhaustive REST endpoint specification, request/response payloads, and Socket.IO event dictionary.
- [docs/TESTING_REPORT.md](file:///c:/Users/Lokesh/Desktop/Smart%20Restaurant%20management%20System/docs/TESTING_REPORT.md) — Quality assurance report, test execution logs, assertion metrics, and invariant verification.

---

## 🏛️ System Navigation & Modules

All 10 navigation views are live and fully functional with real database connectivity:
1. **Dashboard** (`/`): Real-time executive KPIs, hourly revenue charts, table occupancy gauge, and recent orders feed.
2. **Waiter Station & Orders** (`live-orders`): Assigned floor tables, active dining orders, ready-to-serve chimes, and customer assistance queue.
3. **Table Management** (`table-layout`): Interactive floor plan grid with section filters, table CRUD, QR code modals, and active order deletion protection.
4. **Kitchen Display (KDS)** (`kitchen-kds`): Real-time culinary order board with preparation timers, delayed ticket alerts, and 4-stage bump actions.
5. **Billing & POS Settlement** (`billing`): Tax invoice generation, GST calculations, percentage/flat discounts, split checks, cash change, and simulated UPI QR codes.
6. **Menu & Recipes** (`menu-catalog`): Culinary catalog, category filters, veg/non-veg flags, prep times, pricing, and 86-stockout controls.
7. **Inventory & Stock** (`inventory`): Pantry stock readiness gauge, in-stock vs. 86'd sold out filters, and one-click restock/deplete actions.
8. **Staff & Shifts** (`staff-management`): Staff directory with role badges, shifts (Morning/Evening/Night), hourly wages, contact info, and role filters.
9. **Analytics & Reports** (`analytics`): Executive business intelligence, revenue velocity AreaChart, category revenue share, tender breakdown, customer review feed, and 3 CSV exports.
10. **Restaurant Settings** (`settings`): Brand profile, branch, address, contact, GSTIN, FSSAI license, tax rate, service charge toggle, rounding policy, and receipt footers.
