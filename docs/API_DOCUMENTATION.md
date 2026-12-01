# AURA RESTAURANT OS — Complete REST & Socket.IO API Documentation

> **Version 10.0.0 Enterprise API Specification**  
> Base URL: `http://localhost:5000` | Protocol: `HTTP/1.1` & `WebSocket (WSS)` | Currency: `INR (₹)` | Auth: `Bearer <JWT>`

---

## 1. Authentication Endpoints (`/api/auth`)

### 1.1 User Login
- **Endpoint**: `POST /api/auth/login`
- **Access**: Public
- **Request Body**:
```json
{
  "emailOrUsername": "admin@restaurant.com",
  "password": "Admin@123"
}
```
- **Response (200 OK)**:
```json
{
  "success": true,
  "message": "Login successful.",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "cmwuylr2p0000ug000t7g2t51",
      "email": "admin@restaurant.com",
      "username": "admin_marco",
      "role": "ADMIN",
      "staffProfile": {
        "employeeId": "EMP-001",
        "firstName": "Marco",
        "lastName": "Rossi",
        "position": "General Manager & Executive Admin"
      }
    }
  }
}
```

---

## 2. Table Management (`/api/v1/tables`)
**Access**: Authenticated (`ADMIN`, `MANAGER`, `WAITER`, `CASHIER`)

| Method | Endpoint | Description | Permitted Roles |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/tables` | List all tables with capacity & coordinates | All Personnel |
| `GET` | `/api/v1/tables/:id` | Get single table details | All Personnel |
| `GET` | `/api/v1/tables/stats` | Occupancy telemetry & seating metrics | All Personnel |
| `POST` | `/api/v1/tables` | Create new dining table | `ADMIN`, `MANAGER` |
| `PUT` | `/api/v1/tables/:id` | Update table capacity, section, note | `ADMIN`, `MANAGER` |
| `PATCH`| `/api/v1/tables/:id/status` | Quick status change (`AVAILABLE`, `CLEANING`, etc.) | `ADMIN`, `MANAGER`, `WAITER` |
| `DELETE`| `/api/v1/tables/:id` | Delete table (**Blocked if active order exists**) | `ADMIN`, `MANAGER` |

---

## 3. Menu Administration (`/api/v1/menu`)
**Access**: Authenticated (`ADMIN`, `MANAGER`, `KITCHEN`)

| Method | Endpoint | Description | Permitted Roles |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/menu/items` | List menu items with category filter & search | All Personnel |
| `GET` | `/api/v1/menu/categories` | List culinary categories | All Personnel |
| `GET` | `/api/v1/menu/stats` | Menu engineering metrics & 86'd count | All Personnel |
| `POST` | `/api/v1/menu/items` | Create new dish (INR pricing & Veg indicator) | `ADMIN`, `MANAGER` |
| `PUT` | `/api/v1/menu/items/:id` | Update dish details & pricing | `ADMIN`, `MANAGER` |
| `PATCH`| `/api/v1/menu/items/:id/availability` | 86-stockout toggle (`isAvailable`) | `ADMIN`, `MANAGER`, `KITCHEN` |
| `DELETE`| `/api/v1/menu/items/:id` | Delete menu item | `ADMIN`, `MANAGER` |

---

## 4. Customer Digital Dining (`/api/v1/customer`)
**Access**: Public (Table QR Scanned by Diner)

### 4.1 Generate Table QR Code
- **Endpoint**: `GET /api/v1/customer/qr/:tableId`
- **Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "tableId": "cmwuylt6j000mug00z0qrt9mq",
    "tableNumber": 1,
    "menuUrl": "http://localhost:5173/menu/cmwuylt6j000mug00z0qrt9mq",
    "qrDataUrl": "data:image/png;base64,iVBORw0KGgoAAAANSU..."
  }
}
```

### 4.2 Fetch Customer Digital Menu
- **Endpoint**: `GET /api/v1/customer/menu/:tableId`
- **Response (200 OK)**: Returns restaurant branding, categories, and available culinary items with INR prices.

### 4.3 Place Dining Order
- **Endpoint**: `POST /api/v1/customer/order`
- **Request Body**:
```json
{
  "tableId": "cmwuylt6j000mug00z0qrt9mq",
  "customerName": "Siddharth Roy",
  "customerPhone": "+91 98200 11223",
  "specialNotes": "Less spicy",
  "items": [
    { "menuItemId": "cmwuyltup001jug00g0m01470", "quantity": 2, "specialNotes": "No garlic" },
    { "menuItemId": "cmwuyltup001kug00b7j5eef0", "quantity": 1 }
  ]
}
```
- **Response (201 Created)**: Emits `order:new` via Socket.IO, updates table to `OCCUPIED`.

### 4.4 Submit Customer Dining Feedback
- **Endpoint**: `POST /api/v1/customer/feedback`
- **Request Body**:
```json
{
  "tableId": "cmwuylt6j000mug00z0qrt9mq",
  "orderId": "cmwvkvrzv0001ugpgd0ln8zf0",
  "customerName": "Siddharth Roy",
  "customerPhone": "+91 98200 11223",
  "foodRating": 5,
  "serviceRating": 5,
  "overallRating": 5,
  "writtenReview": "Exquisite dining experience!"
}
```
- **Validation**: `foodRating`, `serviceRating`, `overallRating` strictly constrained to $[1, 5]$.

---

## 5. Kitchen Display System (`/api/v1/kitchen`)
**Access**: Authenticated (`ADMIN`, `MANAGER`, `KITCHEN`)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/v1/kitchen/orders` | Active kitchen order pipeline |
| `GET` | `/api/v1/kitchen/stats` | Prep timer telemetry & delayed tickets |
| `PATCH` | `/api/v1/kitchen/orders/:id/status` | Update order progression (`ACCEPTED`, `PREPARING`, `READY`) |

---

## 6. Waiter Station (`/api/v1/waiter`)
**Access**: Authenticated (`ADMIN`, `MANAGER`, `WAITER`, `CASHIER`)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/v1/waiter/tables` | Assigned floor tables & guest status |
| `GET` | `/api/v1/waiter/requests` | Assistance request queue (`WATER`, `CALL_WAITER`, `BILL`) |
| `PATCH` | `/api/v1/waiter/requests/:id` | Acknowledge & resolve assistance request |
| `PATCH` | `/api/v1/waiter/orders/:id/serve` | Mark order as `SERVED` to diners |
| `GET` | `/api/v1/waiter/stats` | Waiter shift turnaround telemetry |

---

## 7. Billing & POS Settlement (`/api/v1/billing`)
**Access**: Authenticated (`ADMIN`, `MANAGER`, `CASHIER`, `WAITER`)

### 7.1 Generate Tax Invoice
- **Endpoint**: `POST /api/v1/billing/generate`
- **Request Body**:
```json
{
  "orderId": "cmwvkvrzv0001ugpgd0ln8zf0",
  "discountType": "PERCENTAGE",
  "discountValue": 10,
  "discountReason": "VIP_GUEST_10",
  "enableServiceCharge": true,
  "serviceChargeRate": 5.0,
  "enableRounding": true
}
```
- **Response (201 Created)**: Generates invoice, computes 5% GST (2.5% CGST + 2.5% SGST), prevents duplicate billing.

### 7.2 Settlement via Cash or Simulated UPI
- **Endpoint**: `POST /api/v1/billing/pay`
- **Request Body**:
```json
{
  "billId": "cmwvkvsbs0008ugpgmx6o6v7l",
  "paymentMethod": "SIMULATED_UPI",
  "amount": 1612.00,
  "tenderedAmount": 1612.00,
  "notes": "Settled via Simulated UPI QR"
}
```
- **Response (200 OK)**: Emits `billing:payment_completed`, transitions bill to `PAID`, order to `COMPLETED`, and table to `CLEANING`.

---

## 8. Executive Analytics & Reports (`/api/v1/analytics`)
**Access**: Authenticated (`ADMIN`, `MANAGER` only; `WAITER`/`KITCHEN`/`CASHIER` receives `HTTP 403`)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/v1/analytics/overview` | Executive telemetry (Daily/Weekly/Monthly Revenue, AOV, Best/Least Selling, Category Share, Cash vs Simulated UPI, Table Occupancy, Review Feed) |
| `GET` | `/api/v1/analytics/export/sales` | Download itemized sales report (`text/csv`) |
| `GET` | `/api/v1/analytics/export/dishes` | Download menu dish performance (`text/csv`) |
| `GET` | `/api/v1/analytics/export/feedback` | Download customer reviews & ratings (`text/csv`) |

---

## 9. Real-Time Socket.IO Event Reference

| Event Name | Direction | Payload | Purpose |
| :--- | :--- | :--- | :--- |
| `order:new` | Server → Client | `{ orderId, orderNumber, tableNumber, items }` | Instantly notifies KDS of incoming tickets |
| `order:status_updated`| Server → Client | `{ orderId, orderNumber, status, tableNumber }` | Broadcasts status transitions across all stations |
| `service:request_created`| Server → Client| `{ id, tableNumber, requestType, notes }` | Alerts waiters of water/call requests |
| `service:request_updated`| Server → Client| `{ id, tableNumber, status }` | Synchronizes request resolution across staff |
| `billing:bill_created`| Server → Client | `{ billId, invoiceNumber, tableNumber, finalAmount }`| Alerts cashier & staff of generated bills |
| `billing:payment_completed`| Server → Client| `{ paymentId, billId, invoiceNumber, amount, method }`| Triggers table cleaning notification |
| `feedback:new` | Server → Client | `{ id, customerName, overallRating, writtenReview }` | Real-time review badge in Analytics dashboard |
