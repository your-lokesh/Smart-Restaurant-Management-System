# AURA RESTAURANT OS — Entity-Relationship (ER) Data Model

> **Version 10.0.0 Relational Database Schema**  
> Engine: SQLite 3 | ORM: Prisma 6.4 | Architecture: Strongly Typed Relational ACID Transactions

---

## 1. Visual Entity-Relationship Diagram

```mermaid
erDiagram
    ROLE ||--o{ USER : assigns
    USER ||--o| STAFF : profiles
    STAFF ||--o{ RESTAURANT_TABLE : manages
    STAFF ||--o{ SERVICE_REQUEST : resolves
    STAFF ||--o{ PAYMENT : settles

    RESTAURANT_TABLE ||--o{ ORDER : hosts
    RESTAURANT_TABLE ||--o{ SERVICE_REQUEST : triggers
    RESTAURANT_TABLE ||--o{ BILL : bills
    RESTAURANT_TABLE ||--o{ CUSTOMER_FEEDBACK : receives

    CATEGORY ||--o{ MENU_ITEM : categorizes
    MENU_ITEM ||--o{ ORDER_ITEM : ordered_as

    ORDER ||--o{ ORDER_ITEM : contains
    ORDER ||--o| BILL : billed_into
    ORDER ||--o{ CUSTOMER_FEEDBACK : reviewed_by

    BILL ||--o{ PAYMENT : settled_by
    BILL ||--o{ BILL_SPLIT : divided_into

    ROLE {
        string id PK
        string name UK "ADMIN | MANAGER | CASHIER | WAITER | KITCHEN"
        string displayName
        string description
        string permissions "JSON array of permission keys"
        datetime createdAt
        datetime updatedAt
    }

    USER {
        string id PK
        string email UK
        string username UK
        string passwordHash "Bcrypt hashed"
        string roleId FK
        boolean isActive
        datetime lastLoginAt
        datetime createdAt
        datetime updatedAt
    }

    STAFF {
        string id PK
        string userId FK,UK
        string employeeId UK "e.g. EMP-001"
        string firstName
        string lastName
        string phone
        string position
        string shift "MORNING | EVENING | NIGHT | FLEXIBLE"
        float hourlyRate
        datetime hireDate
        string status "ACTIVE | ON_LEAVE | TERMINATED"
        datetime createdAt
        datetime updatedAt
    }

    RESTAURANT_TABLE {
        string id PK
        int tableNumber UK
        string name
        int capacity "Seating capacity 1-12"
        string section "MAIN_DINING | PATIO | VIP_LOUNGE | BAR"
        string status "AVAILABLE | OCCUPIED | RESERVED | CLEANING"
        int floorPlanX "Floor plan coordinate"
        int floorPlanY "Floor plan coordinate"
        int currentGuestCount
        datetime occupiedSince
        string assignedStaffId FK
        string activeOrderId FK
        datetime createdAt
        datetime updatedAt
    }

    CATEGORY {
        string id PK
        string name UK "e.g. Starters, Main Course"
        string description
        int displayOrder
        boolean isActive
        datetime createdAt
        datetime updatedAt
    }

    MENU_ITEM {
        string id PK
        string name
        string description
        float price "INR Currency (₹)"
        string categoryId FK
        boolean isVeg "FSSAI Green Dot indicator"
        boolean isVegan
        boolean isGlutenFree
        boolean isSpicy
        int prepTimeMinutes "Preparation target"
        boolean isAvailable "86-stockout toggle"
        string imageUrl
        int calories
        string allergens
        int displayOrder
        datetime createdAt
        datetime updatedAt
    }

    ORDER {
        string id PK
        string orderNumber UK "e.g. ORD-1052"
        string tableId FK
        string customerName "Diner guest name"
        string customerPhone
        string status "NEW | ACCEPTED | PREPARING | READY | SERVED | COMPLETED | CANCELLED"
        string orderType "DINE_IN | TAKEAWAY"
        string specialNotes
        float subtotal "INR (₹)"
        float tax "5% Indian GST"
        float total "INR (₹)"
        int estimatedMinutes
        datetime acceptedAt
        datetime preparedAt
        datetime servedAt
        datetime completedAt
        datetime createdAt
        datetime updatedAt
    }

    ORDER_ITEM {
        string id PK
        string orderId FK
        string menuItemId FK
        string name
        float price "Price at time of order"
        int quantity
        string specialNotes "Modifier instructions"
        string status "PENDING | PREPARING | READY"
        datetime createdAt
        datetime updatedAt
    }

    SERVICE_REQUEST {
        string id PK
        string tableId FK
        string requestType "CALL_WAITER | WATER | BILL | GENERAL"
        string status "PENDING | ACKNOWLEDGED | RESOLVED | CANCELLED"
        string notes
        string assignedStaffId FK
        datetime resolvedAt
        datetime createdAt
        datetime updatedAt
    }

    BILL {
        string id PK
        string invoiceNumber UK "e.g. INV-1001"
        string orderId FK,UK "1-to-1 Prevents duplicate billing"
        string tableId FK
        float foodSubtotal
        string discountType "NONE | PERCENTAGE | FLAT"
        float discountRate
        float discountAmount
        string discountReason
        float taxableAmount
        float gstRate "5% Indian standard GST"
        float cgstAmount "2.5% Central GST"
        float sgstAmount "2.5% State GST"
        float totalGst
        float serviceChargeRate
        float serviceChargeAmount
        float roundingAdjustment "Nearest Rupee adjustment"
        float finalAmount "Authoritative Net Payable"
        float balanceAmount "Remaining Due"
        string status "PENDING | PARTIALLY_PAID | PAID"
        boolean isSplit
        int splitCount
        datetime createdAt
        datetime updatedAt
    }

    BILL_SPLIT {
        string id PK
        string billId FK
        int splitNumber "1 to N"
        float shareAmount
        string status "PENDING | PAID"
        datetime createdAt
        datetime updatedAt
    }

    PAYMENT {
        string id PK
        string billId FK
        string billSplitId FK
        string orderId FK
        string paymentMethod "CASH | SIMULATED_UPI | CARD"
        float amount
        float amountTendered "Physical cash handed"
        float changeReturned "Calculated change back"
        string transactionRef "UPI-SIM-XXXXXX or CASH-TXN"
        boolean isSimulated "Sandbox simulation indicator"
        string status "COMPLETED | REFUNDED | FAILED"
        string cashierId FK
        string notes
        datetime createdAt
        datetime updatedAt
    }

    CUSTOMER_FEEDBACK {
        string id PK
        string tableId FK
        string orderId FK
        string customerName
        string customerPhone
        int foodRating "1 to 5 Stars"
        int serviceRating "1 to 5 Stars"
        int overallRating "1 to 5 Stars"
        string writtenReview
        datetime createdAt
    }

    RESTAURANT_SETTINGS {
        string id PK
        string restaurantName "Aura Grand Bistro"
        string tagline
        string branchName
        string address
        string phone
        string email
        string currency "INR"
        string currencySymbol "₹"
        float taxRate "5% GST"
        float serviceChargeRate "5%"
        boolean enableServiceCharge
        boolean enableRounding
        string gstNumber "GSTIN"
        string fssaiLicense "FSSAI License"
        string timezone "Asia/Kolkata"
        string openingHours
        string receiptFooter
        int tableCount
        datetime createdAt
        datetime updatedAt
    }
```

---

## 2. Relational Integrity Rules

1. **Duplicate Prevention**:
   - `Order.orderNumber` (`@unique`): Enforces unique tracking numbers across floor stations.
   - `Bill.orderId` (`@unique`): Strictly prevents duplicate invoice generation on the same dining order.
   - `Bill.invoiceNumber` (`@unique`): Fiscal serial invoice indexing (`INV-XXXX`).
   - `Staff.employeeId` (`@unique`): Internal staff identifier mapping.
2. **Cascades & Deletion Guards**:
   - `Category → MenuItem` (`onDelete: Cascade`): Deleting a category purges member items.
   - `Order → OrderItem` (`onDelete: Cascade`): Deleting an order cascades to its item lines.
   - `Bill → Payment` (`onDelete: Cascade`): Settlement ledger links.
   - `RestaurantTable Deletion Guard`: Deleting a table with an `activeOrderId` is blocked at API level with `HTTP 400 Bad Request`.
3. **Database Transactions**:
   - Order placement, bill generation, split calculations, and payment settlements execute inside `prisma.$transaction()` to guarantee all-or-nothing atomicity.
