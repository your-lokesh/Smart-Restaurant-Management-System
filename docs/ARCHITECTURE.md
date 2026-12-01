# AURA RESTAURANT OS — System Architecture & Design Specification

> **Version 10.0.0 — Production-Ready Enterprise Release**  
> High-performance, low-latency Smart Restaurant Management Platform built on a real-time reactive architecture with server-authoritative calculations, role-based security, and transactional database integrity.

---

## 1. Executive Architecture Overview

AURA RESTAURANT OS is structured as a decoupled, multi-tier distributed application designed for multi-station restaurant environments:
- **Client Presentation Layer**: Responsive single-page application built with React 18, TypeScript, TailwindCSS, Lucide Icons, and Recharts. Divided cleanly into the **Staff Enterprise Station** (Admin, Manager, Cashier, Waiter, Kitchen) and the **Customer Digital Dining Interface** (mobile QR menu, ordering cart, order confirmation, and review submission).
- **Application Server Layer**: Node.js & Express RESTful API engine supporting structured routes, centralized error middleware, JWT cryptographic authentication, role-based authorization guards, and dynamic CSV data streams.
- **Real-Time Communication Layer**: Dual-directional WebSocket gateway powered by Socket.IO with event namespaces and topic-based broadcasting for Kitchen Display Systems, Waiter service alerts, and cashier billing sync.
- **Data Persistence Layer**: SQLite relational database managed through Prisma ORM with strict foreign keys, unique constraint indexes, cascade behaviors, and ACID transactional isolation (`prisma.$transaction`).

---

## 2. Multi-Tier Architecture Diagram

```
+---------------------------------------------------------------------------------------------------------+
|                                        PRESENTATION TIER (CLIENT)                                       |
+---------------------------------------------------------------------------------------------------------+
|  [Customer Mobile Menu & QR]     [Floor Waiter Station]     [Kitchen KDS Terminal]     [Cashier & Admin] |
|   • Digital Category Catalog      • Table Grid Status        • Kanban Order Pipeline    • POS Settlement |
|   • Cart & Special Notes          • Service Request Queue    • 4-Stage Bump Stations    • Split Checks   |
|   • Live Order Tracking           • Ready-to-Serve Alerts    • 86-Stockout Controls     • Executive BI   |
|   • 1-5★ Experience Reviews       • Attendance & Shift       • Delay Warning Chimes     • Fiscal Policy  |
+---------------------------------------------------------------------------------------------------------+
                                 ▲                                            ▲
                 REST HTTP/JSON  │                                            │  Socket.IO (WSS)
                                 ▼                                            ▼
+---------------------------------------------------------------------------------------------------------+
|                                    APPLICATION API GATEWAY (EXPRESS)                                    |
+---------------------------------------------------------------------------------------------------------+
|  [Middleware Pipeline]                                                                                  |
|   • CORS Guard (Credentials, Localhost & Network Origins)                                               |
|   • Request Body Parser (JSON, URL-Encoded, Multipart Multer)                                           |
|   • AuthenticateJWT (Bearer Token Extraction, Signature Validation, Token Expiry Check)                 |
|   • AuthorizeRoles (Role Matrix: ADMIN | MANAGER | CASHIER | WAITER | KITCHEN)                          |
|   • Centralized Error & Exception Handler (AppError, Prisma Error Code Mapper)                          |
+---------------------------------------------------------------------------------------------------------+
                                 │
     +---------------------------+---------------------------+---------------------------+
     │                           │                           │                           │
     ▼                           ▼                           ▼                           ▼
[Auth Service]            [Kitchen & Waiter]          [Billing & Payment]         [Analytics Engine]
 • Bcrypt Passwords        • Order State Machine       • 5% Indian GST Calc        • SQLite Aggregations
 • JWT Token Issuance      • Service Dispatch Queue    • Discounts & Rounding      • Best/Least Selling
 • Staff Shift Directory   • Socket.IO Live Events     • Split Bill Balancing      • Category Distributions
 • Role Authorization      • Table Auto-Occupancy      • Cash Tender Change        • 3 CSV Exporters
                                                       • Simulated UPI QR Engine
     +---------------------------+---------------------------+---------------------------+
                                 │
                                 ▼
+---------------------------------------------------------------------------------------------------------+
|                                  DATA PERSISTENCE TIER (PRISMA & SQLITE)                                |
+---------------------------------------------------------------------------------------------------------+
|  [Relational Models]                                                                                    |
|   • Role & User (RBAC Credentials & Passwords)             • Bill & BillSplit (Tax Invoices & Splits)   |
|   • Staff (Employee Profiles, Shifts, Hourly Wages)        • Payment (Cash Tendered, Simulated UPI)     |
|   • RestaurantTable (Seating Capacity, Floor Status)       • ServiceRequest (Water, Call, Bill)         |
|   • Category & MenuItem (Pricing, Veg/Non-Veg, 86'd)       • CustomerFeedback (1-5★ Ratings & Reviews)   |
|   • Order & OrderItem (Line items, Notes, Preparation)     • RestaurantSettings (GSTIN, FSSAI, Tax)     |
+---------------------------------------------------------------------------------------------------------+
```

---

## 3. Core Component Subsystems

### 3.1 Authentication & Security Architecture
- **Cryptographic Hashing**: User passwords hashed with `bcryptjs` using a salt work factor of 10.
- **Stateless Tokens**: JWTs signed with `HS256` secret algorithms containing `userId`, `email`, `role`, and `username`.
- **RBAC Matrix**: Express middleware (`authorizeRoles`) intercepts requests and strictly verifies permissions before route execution. Unauthorized requests fail immediately with `HTTP 403 Forbidden`.
- **Client Security**: Token persisted in encrypted browser session context (`AuthContext`) with automatic header injection on outbound fetch requests.

### 3.2 Real-Time Event Architecture (Socket.IO)
- **Order Lifecycle Events**:
  - `order:new`: Broadcast when customer submits order; received instantly by KDS stations.
  - `order:status_updated`: Broadcast when order transitions (`NEW → ACCEPTED → PREPARING → READY → SERVED → COMPLETED`); alerts waiters and floor staff.
- **Service Assistance Events**:
  - `service:request_created`: Triggered when diner requests water, waiter, or bill; received by floor servers.
  - `service:request_updated`: Emitted when waiter acknowledges or resolves request.
- **Billing & Settlement Events**:
  - `billing:bill_created`: Broadcast upon tax invoice generation.
  - `billing:payment_completed`: Broadcast upon payment completion; auto-updates table to `CLEANING`.
- **Customer Experience Events**:
  - `feedback:new`: Broadcast upon customer review submission; triggers executive dashboard badge updates.

### 3.3 Financial & Tax Engine (INR ₹)
- **Authoritative Calculations**: All item subtotaling, discounts, and GST calculations are computed strictly on the backend. Client-submitted prices are discarded.
- **Indian Standard 5% GST**:
  $$\text{Taxable Subtotal} = \text{Food Subtotal} - \text{Discount Amount}$$
  $$\text{CGST (2.5\%)} = \text{Round}(\text{Taxable Subtotal} \times 0.025, 2)$$
  $$\text{SGST (2.5\%)} = \text{Round}(\text{Taxable Subtotal} \times 0.025, 2)$$
  $$\text{Total GST} = \text{CGST} + \text{SGST}$$
- **Hospitality Service Charge**: Optional 5% charge computed on food subtotal before tax.
- **Rupee Mathematical Rounding**: Adjusts final payable amount to the nearest whole integer ($\Delta = \text{Round}(\text{Total}) - \text{Total}$).
- **Split Bill Balancing**: Evenly distributes balances across $N$ diners, placing fractional rupee remainders on Share 1 to guarantee zero rounding deficit.

### 3.4 Resilience & Guard Mechanisms
- **Duplicate Billing Prevention**: 1-to-1 unique foreign key on `orderId` in `Bill` model prevents generating multiple bills for the same order.
- **Overpayment Prevention**: Payment endpoint validates that `amount <= balanceAmount`. Attempts to pay settled bills reject with HTTP 400.
- **Active Order Table Protection**: Deleting a table with an active order is blocked at the database query level with HTTP 400.
- **86-Stockout Rejection**: Orders containing sold-out items are rejected before database transaction execution.
