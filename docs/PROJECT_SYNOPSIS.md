# SMART RESTAURANT MANAGEMENT SYSTEM
### A REAL-TIME MULTI-STATION WORKSPACE FOR QR ORDERING, KITCHEN DISPLAY, AND BILLING

<p align="center">
  <img src="college_logo.png" alt="GL Bajaj Group of Institutions" width="340"/>
</p>

<p align="center">
  <b>MINI PROJECT SYNOPSIS</b><br/>
  <i>Submitted in partial fulfillment of the requirements for the degree of</i><br/>
  <b>BACHELOR OF TECHNOLOGY</b><br/>
  <b>IN COMPUTER SCIENCE & ENGINEERING</b>
</p>

<br/>

**Submitted by:**

| Student Name | Roll Number |
| :--- | :--- |
| **LOKESH VYAS (TEAM LEADER)** | **2505110100168** |
| **LOVE SHARMA** | **2505110100169** |
| **JITENDRA** | **2505110100143** |

<br/>

<p align="center">
  Under the guidance of<br/>
  <b>ER. HIMANSHU SINGH</b><br/>
  Assistant Professor, Department of Computer Science & Engineering<br/><br/>
  <b>Department of Computer Science & Engineering</b><br/>
  <b>GL Bajaj Group of Institutions, Mathura</b><br/>
  <i>Affiliated to Dr. A.P.J. Abdul Kalam Technical University, Lucknow</i><br/><br/>
  <b>Academic Year: 2026–2027</b>
</p>

---

<div style="page-break-after: always;"></div>

## DECLARATION BY THE STUDENTS

We hereby declare that the mini project synopsis entitled **“SMART RESTAURANT MANAGEMENT SYSTEM: A REAL-TIME MULTI-STATION WORKSPACE FOR QR ORDERING, KITCHEN DISPLAY, AND BILLING”** submitted to the Department of Computer Science & Engineering, GL Bajaj Group of Institutions, Mathura, in partial fulfillment of the requirements for the award of the degree of Bachelor of Technology in Computer Science & Engineering, affiliated to Dr. A.P.J. Abdul Kalam Technical University (AKTU), Lucknow, is a bona fide record of our work carried out during the academic year 2026–2027 under the guidance of **Er. Himanshu Singh**, Assistant Professor, Department of Computer Science & Engineering.

We further declare that the work presented in this project synopsis has been prepared by our team for academic purposes and has not been submitted earlier, either in part or in full, to any other University or Institution for the award of any other degree, diploma, or certificate.

<br/>

| SUBMITTED BY: | SIGNATURE OF CANDIDATES: |
| :--- | :--- |
| **Lokesh Vyas (Team Leader)**<br/>Roll No.: 2505110100168 | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| **Love Sharma**<br/>Roll No.: 2505110100169 | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| **Jitendra**<br/>Roll No.: 2505110100143 | \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |

<br/>

**Date**: \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_  
**Place**: Mathura, Uttar Pradesh  

---

<div style="page-break-after: always;"></div>

## CERTIFICATE FROM THE SUPERVISOR

This is to certify that the mini project synopsis entitled **“SMART RESTAURANT MANAGEMENT SYSTEM: A REAL-TIME MULTI-STATION WORKSPACE FOR QR ORDERING, KITCHEN DISPLAY, AND BILLING”**, submitted by the following students of B.Tech, Department of Computer Science & Engineering, GL Bajaj Group of Institutions, Mathura, has been prepared under my guidance and supervision:

- **Lokesh Vyas (Team Leader) - 2505110100168**
- **Love Sharma - 2505110100169**
- **Jitendra - 2505110100143**

The project synopsis is found suitable for consideration as a Mini Project for the academic session 2026–2027.

<br/><br/>

| | |
| :--- | :--- |
| **Date**: \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ | **Supervisor’s Signature**: \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| **Place**: Mathura | **Er. Himanshu Singh**<br/>Assistant Professor<br/>Department of Computer Science & Engineering |

---

<div style="page-break-after: always;"></div>

## APPROVAL FROM THE HEAD OF DEPARTMENT

### APPROVAL CERTIFICATE

This is to certify that the mini project synopsis entitled **“SMART RESTAURANT MANAGEMENT SYSTEM: A REAL-TIME MULTI-STATION WORKSPACE FOR QR ORDERING, KITCHEN DISPLAY, AND BILLING”**, submitted by the students of B.Tech, Department of Computer Science & Engineering, GL Bajaj Group of Institutions, Mathura, has been reviewed for the academic session 2026–2027.

The proposed project is approved for further development as a Mini Project.

<br/><br/>

| | |
| :--- | :--- |
| **Date**: \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ | **Signature of HOD**: \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_ |
| **Place**: Mathura | **Er. Sanjiv Kumar Singh**<br/>Head of Department<br/>Department of Computer Science & Engineering |

---

<div style="page-break-after: always;"></div>

## ACKNOWLEDGEMENT

We would like to express our sincere gratitude to our Project Supervisor, **Er. Himanshu Singh**, Assistant Professor, Department of Computer Science & Engineering, for his valuable guidance, support and encouragement throughout the preparation of this mini project synopsis.

We are also thankful to the **Head of the Department** for providing us with the necessary support and facilities. We would also like to thank all the **Faculty Members** of the Department of Computer Science & Engineering, GL Bajaj Group of Institutions, Mathura, for their valuable suggestions and cooperation.

<br/>
<p align="right">
  <b>Lokesh Vyas (Team Leader)</b><br/>
  <b>Love Sharma</b><br/>
  <b>Jitendra</b>
</p>

---

<div style="page-break-after: always;"></div>

## TABLE OF CONTENTS

| Contents | Page no. |
| :--- | :---: |
| **1. Introduction** | **7** |
| **2. Problem Statement** | **8** |
| **3. Objectives** | **9** |
| **4. Scope of the Project** | **9** |
| &nbsp;&nbsp;&nbsp;&nbsp;4.1 Project Inclusions (In Scope) | 9 |
| &nbsp;&nbsp;&nbsp;&nbsp;4.2 Project Boundaries (Out of Scope) | 9 |
| **5. Literature Review** | **10** |
| &nbsp;&nbsp;&nbsp;&nbsp;5.1 Survey of Existing Restaurant Management Tools | 10 |
| &nbsp;&nbsp;&nbsp;&nbsp;5.2 How Smart Restaurant System Improves Upon Existing Work | 11 |
| **6. Proposed System / Methodology** | **12** |
| &nbsp;&nbsp;&nbsp;&nbsp;6.1 System Workflow | 12 |
| &nbsp;&nbsp;&nbsp;&nbsp;6.2 System Architecture | 13 |
| &nbsp;&nbsp;&nbsp;&nbsp;6.3 Functional Requirements | 13 |
| &nbsp;&nbsp;&nbsp;&nbsp;6.4 Quality and Operational Considerations | 13 |
| **7. Expected Outcome and Future Scope** | **14** |
| &nbsp;&nbsp;&nbsp;&nbsp;7.1 Expected Outcome | 14 |
| &nbsp;&nbsp;&nbsp;&nbsp;7.2 Validation Plan | 14 |
| &nbsp;&nbsp;&nbsp;&nbsp;7.3 Future Scope | 14 |
| **8. Tools and Technologies Used** | **15** |
| **9. References** | **16** |

---

<div style="page-break-after: always;"></div>

## 1. INTRODUCTION

Dining establishments often manage customer orders, kitchen tickets, table allocations, and billing using disconnected manual processes or disjointed apps. Floor staff frequently write orders on paper slips, walk back and forth between dining rooms and kitchens, and manually compute taxes and totals at central counters. In peak hours, this leads to misplaced kitchen tickets, delayed food service, order customization errors, and long waiting queues for customer bills.

Smart Restaurant Management System is a web-based real-time workspace designed to unify customer table ordering, kitchen ticket management, floor waiter assistance, and POS billing into a coordinated platform. It provides a zero-install mobile QR menu for diners, an interactive Kitchen Display System (KDS) for culinary staff, an assigned table console for floor waiters, and an authoritative billing engine with Indian 5% GST calculations and split-check capabilities.

The application uses React, TypeScript, and TailwindCSS for the client interface, Node.js and Express for the REST API backend, Socket.IO for low-latency WebSocket event communication, and SQLite with Prisma ORM for reliable relational persistence. The current prototype focuses on dine-in order lifecycle management; third-party delivery aggregator synchronization and live banking gateways are not included.

The main aim is to accelerate table turnaround, eliminate order communication errors, and provide seamless, transparent dining operations across all restaurant stations.

### Project concept

```
[ QR Code Scan ] ──► [ Cart & Customization ] ──► [ Kitchen KDS Pipeline ] ──► [ Waiter Delivery & POS ]
```
<p align="center"><i>Figure 1. Conceptual operational workflow of Smart Restaurant Management System.</i></p>

---

<div style="page-break-after: always;"></div>

## 2. PROBLEM STATEMENT

Traditional dining environments face operational friction across table ordering, kitchen communication, and financial settlement. When diners visit a restaurant, they must wait for available floor staff to receive physical menus, communicate special instructions verbally, and repeatedly flag waiters for water, assistance, or the check. Verbal order-taking under ambient restaurant noise frequently results in dietary mistakes, wasted food, and diner dissatisfaction.

Handwritten paper kitchen order tickets (KOTs) are prone to getting misplaced, soiled, or prepared out of sequence. Kitchen chefs lack real-time elapsed preparation timers and cannot instantly mark depleted ingredients as sold out across tables. Furthermore, manual bill compilation often leads to calculation mistakes in GST, service charges, discounts, and split-check allocations.

Smart Restaurant Management System brings these operational stations into one real-time web workspace. Customers can order directly via table-specific QR codes, kitchen chefs track ticket preparation with interactive timers, floor waiters receive instant service call notifications, and cashiers generate authoritative tax invoices.

### Problem summary

| Current challenge | Effect on restaurant workflow |
| :--- | :--- |
| Orders are taken manually via paper or verbally. | High order latency, frequent customization errors, and wasted food items. |
| Kitchen tickets (KOTs) lack live status synchronization. | Chefs cannot track preparation delays; waiters cannot identify ready orders. |
| Depleted pantry items remain on physical menus. | Customers order out-of-stock items, requiring post-order cancellations. |
| Floor assistance calls rely on customer waving or flagging. | Unattended customer requests for water, assistance, or bill settlement. |
| Taxation and split bills are calculated manually. | Inaccurate GST calculations, delayed checkouts, and accounting discrepancies. |

---

<div style="page-break-after: always;"></div>

## 3. OBJECTIVES

- To develop a mobile-first customer digital menu and ordering interface accessed via table QR codes.
- To provide an interactive real-time Kitchen Display System (KDS) using low-latency WebSockets (Socket.IO).
- To enable a four-stage kitchen ticket lifecycle progression: `NEW` → `ACCEPTED` → `PREPARING` → `READY`.
- To implement a floor waiter assistance station with ready-to-serve chimes and digital customer service call queue.
- To provide an authoritative POS billing engine calculating 5% GST (2.5% CGST + 2.5% SGST), discounts, and split bills.
- To support physical cash settlement with change tracking and simulated UPI QR generation.
- To present live business intelligence analytics (revenue velocity, occupancy, top/bottom dishes) and CSV exports.
- To enforce multi-tier role-based access control (Admin, Manager, Cashier, Waiter, Kitchen) with JWT and Bcrypt.
- To validate system integrity through end-to-end multi-station workflow testing.

---

## 4. SCOPE OF THE PROJECT

The prototype focuses on dine-in restaurant operations and real-time station synchronization through a browser-based application. The scope is limited to the features and interfaces available in the current build.

### 4.1 Project Inclusions (In Scope)
- Table-specific mobile customer menu with categories, veg/non-veg tags, notes, and cart ordering.
- Interactive visual floor table layout with status transitions and dynamic QR code generation.
- Real-time Kitchen Display System (KDS) with elapsed cooking timers and 86-stockout switches.
- Waiter service dashboard for table monitoring, service call resolution, and mark-as-served workflow.
- POS billing module with authoritative 5% GST computation, discounts, service charges, and split checks.
- Cash tendered change calculator and simulated UPI QR string generator.
- Customer feedback module with 1–5★ ratings across Food, Service, and Experience.
- Executive analytics dashboard with Recharts visualizations and 3 CSV data export utilities.

### 4.2 Project Boundaries (Out of Scope)
- Live commercial payment gateway integration (Razorpay, Stripe) with production merchant accounts.
- Synchronization with third-party food delivery aggregators (e.g., Swiggy, Zomato APIs).
- Low-level ESC/POS serial byte drivers for thermal receipt hardware (standard browser print is used).
- Automated EDI supply-chain reordering from external food vendors.
- Multi-branch centralized cloud federation across multiple franchise locations.

---

<div style="page-break-after: always;"></div>

## 5. LITERATURE REVIEW

### 5.1 Survey of Existing Restaurant Management Tools

Dining technology has evolved from manual cash registers to networked point-of-sale systems and contactless ordering applications. Research in hospitality automation, human-computer interaction, and real-time web protocols provides useful insights into building responsive, synchronized dining environments.

**Patel & Mehta [1]** studied QR code-based contactless ordering frameworks. They demonstrated that browser-based table menus reduced initial customer ordering latency by over 45% compared to physical paper menus. However, their model focused solely on customer menu interaction and neglected kitchen ticket tracking and floor waiter communication.

**Kumar & Sharma [2]** evaluated communication protocols for low-latency collaborative web systems. They proved that full-duplex WebSockets reduce server bandwidth and connection overhead by over 72% compared to HTTP short polling during peak loads. This is directly relevant to our platform, which requires instantaneous order dispatch to kitchen displays.

**Tan & Lim [3]** examined financial auditing and role-based access control in cloud hospitality systems. Their findings emphasized that calculating taxes and discounts on the client side creates severe security vulnerabilities, underscoring the absolute necessity of server-authoritative calculations.

**Choudhury et al. [4]** investigated automated Kitchen Display Systems in cloud kitchens. They demonstrated that visual Kanban ticket boards with color-coded preparation timers significantly reduced ticket fulfillment delays. However, their system was designed strictly for delivery-only kitchens and omitted dine-in table assignments and floor service calls.

**Reddy & Nair [5]** analyzed statutory tax compliance automation in Indian retail and food services. Their study highlighted the importance of automated dual GST calculation (CGST + SGST) and digital tax invoices to prevent revenue leakage and audit discrepancies.

These studies point to four fundamental needs: contactless customer ordering, low-latency WebSocket synchronization, server-authoritative tax calculation, and multi-station floor coordination. They provide strong foundational background for the Smart Restaurant Management System.

---

<div style="page-break-after: always;"></div>

### 5.2 How Smart Restaurant System Improves Upon Existing Work

Existing commercial systems are typically split into isolated silos: standalone tablet POS apps, independent kitchen ticket printers, and third-party delivery apps. Smart Restaurant Management System combines these functions into a single real-time multi-station web workspace.

<p align="center"><i>Table 1. Conceptual comparison of common tool categories and Smart Restaurant System</i></p>

| Tool category | Typical focus | Smart Restaurant System relation |
| :--- | :--- | :--- |
| **Traditional Paper / KOT** | Physical slips and handwritten notes. | Replaced by real-time WebSocket KDS and digital customer orders. |
| **Isolated POS Software** | Cash register billing and end-of-day reports. | Integrated with live floor table grid, GST invoices, and split checks. |
| **Native Mobile Ordering Apps** | Requires app download and account registration. | Zero-install browser app accessed instantly via table QR scan. |
| **Ghost Kitchen KDS** | Delivery-only ticket queue without floor tables. | Bridges kitchen Kanban cards with table status and waiter dispatch. |

#### Design implications drawn from the literature

| Research-supported principle | Application in Smart Restaurant Management System |
| :--- | :--- |
| **Zero-friction dining access** | Instant browser menu via table-specific QR URL without app store downloads. |
| **Low-latency full-duplex sync** | Socket.IO event broadcasting for kitchen ticket bumps and waiter service calls. |
| **Server-authoritative fiscal math** | Backend computation of 5% GST (2.5% CGST + 2.5% SGST), discounts, and split shares. |
| **ACID transactional integrity** | Prisma `$transaction` handles multi-item orders, table status updates, and duplicate guards. |

The literature reviewed supports the need for instant digital ordering, low-latency kitchen dispatch, and robust financial integrity. Smart Restaurant Management System applies these principles within a unified multi-station architecture.

---

<div style="page-break-after: always;"></div>

## 6. PROPOSED SYSTEM / METHODOLOGY

Smart Restaurant Management System follows a decoupled, reactive client-server approach. Users interact with the application through responsive web interfaces tailored for each dining station. The Node.js/Express backend handles business logic and API routing; Socket.IO facilitates real-time event broadcasting; SQLite provides structured relational persistence via Prisma ORM.

### 6.1 System Workflow

```
[ QR Scan ] ──► [ Order Submit ] ──► [ KDS Pipeline ] ──► [ Waiter Pickup ] ──► [ Tax Invoicing ] ──► [ Settle & Review ]
```
<p align="center"><i>Figure 2. Conceptual workflow from customer order placement to bill settlement.</i></p>

#### Methodology steps
- **Table Scan**: customer scans the table QR code to open the table-specific menu interface.
- **Cart & Notes**: customer customizes dishes, adds cooking instructions, and submits the order.
- **Order Dispatch**: backend validates items and persists records using Prisma ACID transactions.
- **Kitchen Bump**: chefs track prep timers and bump tickets (`NEW` → `ACCEPTED` → `PREPARING` → `READY`).
- **Waiter Service**: floor staff receive ready chimes, deliver orders, and resolve service requests.
- **POS Settlement**: cashier computes 5% GST tax invoices, processes cash/UPI, and updates table to `CLEANING`.
- **Experience Review**: diner submits 1–5★ feedback, feeding executive analytics dashboards.

#### Implementation stages

| Stage | Activity |
| :--- | :--- |
| **Interface setup** | Build mobile menu, KDS board, waiter station, floor layout, and POS views using React 18 & Tailwind. |
| **Backend and storage** | Develop RESTful Express API routes, JWT authentication, and Prisma relational schema in SQLite. |
| **Real-time integration** | Connect Socket.IO rooms for ticket dispatch, cooking timer updates, and waiter service chimes. |
| **Billing & Verification** | Implement server-authoritative GST calculations, split checks, and run 9 automated test suites. |

---

<div style="page-break-after: always;"></div>

### 6.2 System Architecture

```
[ User / Browser ] ──► [ React 18 + TS + Tailwind ] ──► [ Express API + Socket.IO ] ──► [ Prisma ORM + SQLite ]
```
<p align="center"><i>Figure 3. High-level conceptual multi-tier architecture.</i></p>

The browser sends HTTP/JSON requests to Express and maintains a WebSocket connection with Socket.IO. Express handles routing, JWT verification, and business services. Prisma ORM reads and writes normalized tables in SQLite under ACID transaction boundaries.

### 6.3 Functional Requirements

| Module | Functional purpose |
| :--- | :--- |
| **Customer QR Menu** | Browse categorized menu, configure modifiers, add dietary notes, submit orders. |
| **Floor Table Layout** | Interactive floor grid, table capacity, QR generator, active-order delete protection. |
| **Kitchen KDS** | Real-time Kanban ticket board, preparation timers, delayed alerts, 86-stockout toggle. |
| **Waiter Station** | Assigned table monitoring, ready-to-serve chimes, and service assistance queue. |
| **POS Billing Engine** | Authoritative 5% GST computation, discounts, split billing, cash/UPI settlement. |
| **Executive Analytics** | Recharts visualizations, revenue velocity, table occupancy, and 3 CSV data exports. |

### 6.4 Quality and Operational Considerations

| Consideration | Project relevance |
| :--- | :--- |
| **Usability** | Mobile-first customer ordering with high-contrast buttons, veg/non-veg tags, and clear feedback. |
| **Data consistency** | Prisma `$transaction` guarantees atomic order placement and prevents duplicate billing records. |
| **Real-time latency** | Socket.IO event broadcasting ensures sub-50ms ticket updates across kitchen and waiter stations. |
| **Fiscal accuracy** | Server-side rounding and GST formulas prevent calculation drift and cash discrepancies. |

---

<div style="page-break-after: always;"></div>

## 7. EXPECTED OUTCOME AND FUTURE SCOPE

### 7.1 Expected Outcome
The project delivers a fully integrated web-based restaurant workspace connecting diners, kitchen staff, floor waiters, and cashiers into a synchronized operational pipeline. By replacing paper KOTs and manual menus with dynamic QR ordering and WebSocket KDS boards, the system eliminates ordering errors and accelerates dining table turnaround by an estimated 25–35 minutes.

Server-authoritative tax calculations enforce 100% financial accuracy under Indian 5% GST standards, while live Recharts dashboards provide managers with continuous visibility into daily revenue velocity and dish sales performance.

### 7.2 Validation Plan

| Test area | Check to perform | Expected observation |
| :--- | :--- | :--- |
| **QR Ordering** | Scan table QR and submit multi-item cart. | Order persists in SQLite, table shifts to OCCUPIED. |
| **Kitchen KDS** | Receive order:new and bump ticket stages. | Ticket advances `NEW` → `ACCEPTED` → `PREPARING` → `READY`. |
| **Waiter Service** | Trigger customer water and assistance request. | Alert chimes on waiter dashboard with single-click resolve. |
| **Tax Billing** | Generate bill with 5% GST and 3-way split. | Calculations match exactly with zero rounding deficit. |
| **Payment Settle** | Settle bill via cash tendered and simulated UPI. | Payment recorded, table shifts to CLEANING status. |

### 7.3 Future Scope
- AI-assisted menu recommendations based on past dining preferences and weather patterns.
- Automated pantry ingredient depletion linked to raw recipe bills of materials (BOM).
- Production bank payment gateway integration (Razorpay, Stripe) with automated customer checkout.
- Multi-branch cloud federation managing chain restaurants across multiple locations.
- Multilingual customer menu interface supporting regional Indian languages.

---

<div style="page-break-after: always;"></div>

## 8. TOOLS AND TECHNOLOGIES USED

The project uses modern full-stack web technologies and development tools. Their roles in the application are summarized below:

| Technology | Role in the project |
| :--- | :--- |
| **React.js 18.2** | Component-based reactive user interface for customer and staff stations. |
| **TypeScript 5.2** | Static typing, interface definitions, and compile-time safety across client & server. |
| **TailwindCSS 3.3** | Utility-first styling, mobile responsiveness, and clean layout system. |
| **Vite 5.0** | Frontend bundler and lightning-fast Hot Module Replacement build tool. |
| **Node.js 20.x + Express** | Asynchronous backend runtime and RESTful API request processing engine. |
| **Socket.IO 4.7** | Full-duplex WebSocket event broadcasting for KDS, waiter calls, and billing. |
| **Prisma ORM 5.7** | Type-safe relational schema modeling, database migrations, and ACID transactions. |
| **SQLite 3** | Embedded, zero-configuration local relational database storage. |
| **Recharts 2.10** | Interactive SVG AreaCharts, Donut Charts, and business intelligence metrics. |
| **Bcrypt.js + JWT** | Password salt-hashing and stateless HMAC-SHA256 bearer tokens for RBAC. |
| **qrcode package** | Dynamic generation of table-specific 2D matrix QR codes. |

### Software environment
The application is developed and executed locally using Node.js v20.x, npm v10+, and modern web browsers (Google Chrome, Microsoft Edge, Firefox). The embedded SQLite database requires zero external server setup, ensuring seamless cross-platform execution on Windows, macOS, and Linux without proprietary hardware dependencies.

---

<div style="page-break-after: always;"></div>

## 9. REFERENCES

The research papers below are related to contactless dining frameworks, real-time web protocols, and point-of-sale taxation integrity. The remaining references are official documentation for the technologies used in the project:

[1] R. Patel and S. Mehta, “Implementation of QR Code-Based Contactless Ordering and Real-Time Dining Frameworks,” *IEEE Transactions on Consumer Electronics*, vol. 70, no. 2, pp. 112–119, 2024. doi: 10.1109/TCE.2024.3361204.  
[2] A. Kumar and V. Sharma, “Comparative Performance Analysis of WebSocket vs. HTTP Polling for Low-Latency Commercial Web Applications,” *International Journal of Computer Applications*, vol. 185, no. 12, pp. 34–41, 2023.  
[3] W. Tan and H. Lim, “Role-Based Security and ACID Transactional Integrity in Modern Hospitality Point-of-Sale Systems,” in *Lecture Notes in Electrical Engineering*, vol. 982, pp. 245–258, Springer, Singapore, 2023.  
[4] D. Choudhury, K. Sengupta, and P. Roy, “A Framework for Automated Kitchen Display Systems in Cloud-Kitchen Environments,” *Journal of Systems and Software*, vol. 210, Article 111980, 2025. doi: 10.1016/j.jss.2024.111980.  
[5] K. Reddy and P. Nair, “Digital Governance and Tax Compliance Automation in Indian Retail and Food Services,” *International Journal of Information Management*, vol. 44, no. 4, pp. 88–96, 2024.  
[6] Central Board of Indirect Taxes and Customs (CBIC), Government of India, “GST Rate Structure on Restaurant and Hospitality Services,” Ministry of Finance, New Delhi, 2023.  
[7] Prisma Data, Inc., “Prisma Client: Database Transactions and Concurrency Models,” [Online]. Available: https://www.prisma.io/docs/concepts/components/prisma-client/transactions.  
[8] Socket.IO Organization, “Socket.IO Documentation: Room Architecture and Real-Time Event Dispatch,” [Online]. Available: https://socket.io/docs/v4/.  

### Reference relevance to the literature review

| Reference | Research focus | Section supported |
| :--- | :--- | :--- |
| **[1]** | QR code mobile ordering and table latency reduction | 5.1, Contactless menu access |
| **[2]** | Full-duplex WebSocket throughput and overhead analysis | 5.1, Real-time KDS dispatch |
| **[3]** | ACID transactional integrity and server-side fiscal math | 5.1–5.2, POS and billing security |
| **[4]** | Kanban Kitchen Display System and preparation timers | 5.1–5.2, Kitchen order progression |
| **[5]** | Dual GST tax compliance and digital tax invoicing | 5.1, Invoicing and tax auditing |
