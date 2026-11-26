# FasalCart — Product Requirements Document (PRD)

**Version:** 1.0  
**Project:** FasalCart  
**Purpose:** Smart digital agricultural marketplace for farmers/FPOs, buyers, and logistics partners  
**Primary use case:** SIH MVP / college-level prototype  
**Current frontend:** Google AI Studio-generated web application  
**Planned backend:** Node.js server + MongoDB Atlas  
**Document status:** Development-ready specification

---

## 1. Product Overview

### 1.1 Product Name

**FasalCart**

### 1.2 Tagline

**From Farm to Family**

### 1.3 Product Vision

FasalCart is a digital agricultural marketplace that connects farmers/Farmer Producer Organizations (FPOs) directly with buyers and bulk purchasers.

The platform is designed to reduce unnecessary intermediaries, improve price transparency, enable demand-based selling, reduce post-harvest losses through pre-orders and demand forecasting, and improve supply-chain efficiency through logistics coordination.

### 1.4 Problem Statement

Farmers often face:

- Dependence on multiple intermediaries.
- Limited visibility into buyer demand.
- Uncertain selling prices.
- Difficulty finding suitable bulk buyers.
- Post-harvest losses when produce remains unsold.
- Inefficient transportation and logistics.
- Limited transparency regarding the final buyer price and farmer realization.

Buyers can face:

- Difficulty sourcing produce directly from farmers/FPOs.
- Fragmented supply.
- Uncertain availability and quality.
- Higher prices caused by multiple intermediaries.
- Difficulty coordinating bulk orders and logistics.

### 1.5 Proposed Solution

FasalCart provides a single digital platform where:

1. Farmers/FPOs list available produce.
2. Buyers browse available produce or create demand requests.
3. The platform matches supply with demand.
4. A pricing engine considers relevant price and logistics factors.
5. Buyers place orders.
6. Logistics information is coordinated.
7. Farmers/FPOs can track orders and expected realization.
8. Administrators monitor the complete ecosystem.

---

# 2. Goals and Objectives

## 2.1 Primary Goals

- Create a functional digital marketplace connecting agricultural supply and demand.
- Enable farmers/FPOs to digitally list produce.
- Enable buyers to discover and purchase produce.
- Enable buyers to create demand requests.
- Provide supply-demand matching.
- Provide transparent price calculations.
- Track orders and logistics.
- Provide an administrator dashboard.
- Persist application data using MongoDB Atlas.
- Keep the current FasalCart frontend design intact while adding backend functionality.

## 2.2 Secondary Goals

- Provide AI-assisted demand forecasting.
- Provide route/logistics optimization.
- Reduce unsold inventory.
- Improve farmer price realization.
- Provide useful analytics for administrators.

## 2.3 Non-Goals for Initial MVP

The first backend-connected MVP does NOT require:

- Full banking/payment settlement infrastructure.
- Government API integration unless available and approved.
- Real-world GPS fleet tracking.
- Production-grade nationwide logistics integration.
- Complex machine-learning infrastructure.
- Native Android/iOS applications.
- Advanced financial accounting.

These can be added later.

---

# 3. Target Users

## 3.1 Farmer

A farmer can:

- Create an account.
- Maintain a profile.
- Associate with an FPO where applicable.
- Add produce.
- Specify quantity, quality, harvest date, location, and asking price.
- View listed inventory.
- View buyer demands.
- View matched opportunities.
- Accept/reject relevant orders.
- Track order status.
- View estimated farmer realization.

## 3.2 FPO

An FPO can:

- Create/manage its organization profile.
- Manage associated farmers.
- Aggregate produce.
- List bulk quantities.
- Monitor inventory.
- View buyer demands.
- Manage orders.
- Coordinate with logistics.
- View organization-level performance.

## 3.3 Buyer

A buyer can:

- Create a buyer account.
- Maintain a business profile.
- Browse available produce.
- Filter/search produce.
- View produce details.
- Create demand requests.
- Specify quantity and target price.
- Place orders.
- Track order and delivery status.

## 3.4 Administrator

An administrator can:

- Monitor users.
- Monitor farmers/FPOs/buyers.
- Verify FPOs where required.
- Monitor inventory.
- Monitor demands.
- Monitor orders.
- Monitor deliveries.
- Review alerts.
- View platform-level analytics.
- Manage problematic or invalid records.

---

# 4. Product Architecture

The target architecture is:

```text
                    FASALCART
                        |
          +-------------+-------------+
          |                           |
      Frontend                    Backend
  Existing AI Studio UI        Node.js Server
          |                           |
          |       REST APIs           |
          +------------->-------------+
                                      |
                               MongoDB Atlas
                                      |
             +------------------------+----------------------+
             |          |          |          |             |
           Users      Produce    Demands    Orders      Logistics
             |
       Farmers / FPOs / Buyers / Admin
```

## 4.1 Frontend

The existing FasalCart frontend must be preserved.

The backend integration must NOT unnecessarily redesign:

- Logo
- Colors
- Typography
- Sidebar
- Navigation
- Cards
- Buttons
- Icons
- Spacing
- Existing page layouts
- Existing Farmer/FPO/Buyer/Admin modules

Existing pages should remain visually consistent.

## 4.2 Backend

Preferred initial backend:

- Node.js
- Server-side API layer
- REST API architecture
- MongoDB driver or Mongoose
- Environment variables for secrets

The exact backend framework can be selected based on the existing AI Studio project structure.

## 4.3 Database

Use:

**MongoDB Atlas**

The database must be remotely accessible by the deployed backend.

---

# 5. User Roles and Access Control

The system must support four primary roles:

```text
FARMER
FPO
BUYER
ADMIN
```

## 5.1 Farmer Permissions

Can:

- Read own profile.
- Update own profile.
- Create produce listings.
- Read own produce.
- Update own produce.
- Delete/deactivate own produce.
- View matching demands.
- View own orders.
- View relevant logistics status.

Cannot:

- Access other users' private information.
- Access admin functions.
- Modify another farmer's inventory.

## 5.2 FPO Permissions

Can:

- Manage FPO profile.
- Manage associated farmers where authorized.
- Create/manage aggregated produce listings.
- View relevant demands.
- Manage FPO orders.
- View logistics.

## 5.3 Buyer Permissions

Can:

- Manage own profile.
- Browse available produce.
- Create demands.
- Update/cancel eligible demands.
- Create orders.
- View own orders.
- View delivery status.

## 5.4 Admin Permissions

Can:

- View platform-wide information.
- Manage users.
- Review FPO verification.
- Monitor inventory.
- Monitor demands.
- Monitor orders.
- Monitor logistics.
- View analytics.
- Manage alerts.

---

# 6. Authentication and Authorization

## 6.1 Registration

The system must support role-based registration:

- Farmer
- FPO
- Buyer

Admin accounts should not be publicly created.

## 6.2 Login

Login should authenticate:

- Email/phone
- Password

The backend must verify credentials.

## 6.3 Password Security

Passwords must never be stored as plain text.

Use a secure password hashing mechanism such as bcrypt/argon2.

## 6.4 Session / Token

Use a secure authentication mechanism such as JWT or an equivalent server-side session approach.

## 6.5 Protected Routes

Examples:

```text
/api/farmer/*
/api/fpo/*
/api/buyer/*
/api/admin/*
```

The backend must verify the authenticated user's role before allowing protected operations.

---

# 7. Database Design

## 7.1 users Collection

Fields:

```text
_id
name
email
phone
passwordHash
role
location
profileImage
isActive
createdAt
updatedAt
```

Role values:

```text
FARMER
FPO
BUYER
ADMIN
```

---

## 7.2 farmers Collection

Fields:

```text
_id
userId
fpoId
farmLocation
farmSize
verificationStatus
createdAt
updatedAt
```

---

## 7.3 fpos Collection

Fields:

```text
_id
userId
name
registrationNumber
location
contact
verificationStatus
createdAt
updatedAt
```

---

## 7.4 buyers Collection

Fields:

```text
_id
userId
businessName
businessType
location
contact
createdAt
updatedAt
```

---

## 7.5 produce Collection

Fields:

```text
_id
farmerId
fpoId
crop
variety
quantity
availableQuantity
unit
quality
harvestDate
askingPrice
location
status
description
images
createdAt
updatedAt
```

Example:

```json
{
  "crop": "Tomato",
  "quantity": 500,
  "availableQuantity": 500,
  "unit": "kg",
  "quality": "A",
  "askingPrice": 28,
  "status": "AVAILABLE"
}
```

Possible status values:

```text
AVAILABLE
PARTIALLY_SOLD
SOLD
EXPIRED
INACTIVE
```

---

## 7.6 demands Collection

Fields:

```text
_id
buyerId
crop
variety
quantity
unit
quality
targetPrice
deliveryLocation
deadline
status
createdAt
updatedAt
```

Possible status:

```text
OPEN
MATCHED
PARTIALLY_MATCHED
FULFILLED
CANCELLED
EXPIRED
```

---

## 7.7 orders Collection

Fields:

```text
_id
buyerId
farmerId
fpoId
produceId
demandId
quantity
pricePerUnit
totalAmount
status
paymentStatus
deliveryStatus
createdAt
updatedAt
```

Possible order status:

```text
PENDING
CONFIRMED
PROCESSING
READY_FOR_PICKUP
IN_TRANSIT
DELIVERED
CANCELLED
```

---

## 7.8 logistics Collection

Fields:

```text
_id
orderId
pickupLocation
deliveryLocation
vehicle
driver
driverContact
status
estimatedDelivery
actualDelivery
route
createdAt
updatedAt
```

Possible status:

```text
PENDING
ASSIGNED
PICKED_UP
IN_TRANSIT
DELIVERED
DELAYED
CANCELLED
```

---

## 7.9 notifications Collection

Fields:

```text
_id
userId
title
message
type
isRead
createdAt
```

---

# 8. Core Marketplace Workflow

## 8.1 Farmer Supply Flow

```text
Farmer Login
     ↓
Dashboard
     ↓
Sell Produce
     ↓
Enter Produce Details
     ↓
Submit
     ↓
Backend Validation
     ↓
MongoDB
     ↓
Inventory Updated
```

## 8.2 Buyer Purchase Flow

```text
Buyer Login
     ↓
Marketplace
     ↓
Search / Filter Produce
     ↓
View Produce
     ↓
Select Quantity
     ↓
Place Order
     ↓
Backend Validation
     ↓
Order Created
     ↓
Farmer/FPO Notified
```

## 8.3 Buyer Demand Flow

```text
Buyer
  ↓
Create Demand
  ↓
Crop + Quantity + Quality + Target Price
  ↓
MongoDB
  ↓
Matching Engine
  ↓
Potential Supply Matches
```

---

# 9. Matching Engine

The matching engine should connect buyer demand with available agricultural supply.

## 9.1 Matching Inputs

Consider:

- Crop
- Variety
- Required quantity
- Available quantity
- Quality
- Price
- Location
- Delivery deadline
- Availability status

## 9.2 Basic Matching Logic

A supply can be considered a potential match when:

```text
crop matches
AND
quality is compatible
AND
available quantity > 0
AND
price is compatible
AND
delivery is feasible
```

## 9.3 Match Score

For the MVP, a simple weighted score can be used.

Example:

```text
Match Score =
Crop Match       40%
Quality Match    20%
Price Match      20%
Quantity Match   10%
Location         10%
```

The exact weights should be configurable.

The system must not claim that the score represents an official market standard.

---

# 10. Price Engine

The price engine should provide a transparent estimated transaction price.

Conceptual model:

```text
Relevant Market/Mandi Price
        +
Buyer Price / Negotiated Price
        -
Estimated Logistics Cost
        =
Estimated Farmer Net Realization
```

The exact calculation should be documented and visible to users where applicable.

## 10.1 MVP Requirement

For the initial MVP, the engine may use manually supplied or simulated market-price data.

Do not claim live mandi integration unless an actual verified API/data source is connected.

## 10.2 Future Enhancement

Potential future integrations:

- e-NAM data where technically and legally available.
- Government agricultural market datasets.
- Verified market-price APIs.

---

# 11. Inventory Management

Inventory must update automatically after successful order operations.

Example:

```text
Initial:
500 kg

Order:
200 kg

Remaining:
300 kg
```

The backend must prevent users from purchasing more than the currently available quantity.

The system should handle concurrent order attempts safely.

---

# 12. Order Management

## 12.1 Order Creation

Before creating an order, the backend must verify:

- User is authenticated.
- User is authorized as a buyer.
- Produce exists.
- Produce is available.
- Requested quantity is valid.
- Requested quantity does not exceed available quantity.
- Relevant price is valid.

## 12.2 Order State

```text
PENDING
    ↓
CONFIRMED
    ↓
PROCESSING
    ↓
READY_FOR_PICKUP
    ↓
IN_TRANSIT
    ↓
DELIVERED
```

Cancellation must only be allowed during permitted states.

---

# 13. Logistics Module

The logistics module should support:

- Pickup location.
- Delivery location.
- Vehicle details.
- Driver information.
- Delivery status.
- Estimated delivery.
- Delay status.

## 13.1 Route Optimization

For the SIH MVP, route optimization may be represented through a simulated or rule-based implementation.

A future production version can integrate mapping/routing APIs.

Do not expose private driver information unnecessarily.

---

# 14. AI Features

AI features are optional for the first backend-connected milestone but should be architecturally supported.

## 14.1 Demand Forecasting

Use historical demand data to estimate future demand for crops.

Possible inputs:

- Crop
- Location
- Historical orders
- Historical demand
- Season
- Quantity
- Time period

Output:

```text
Predicted demand for Tomato:
XXXX kg
```

The UI must clearly indicate that predictions are estimates.

## 14.2 Smart Matching

AI can later improve the rule-based matching engine by considering:

- Historical transactions.
- Buyer behavior.
- Location.
- Crop seasonality.
- Quality.
- Price patterns.

## 14.3 Route Optimization

AI/optimization methods can later reduce:

- Travel distance.
- Delivery time.
- Logistics cost.

---

# 15. Farmer Dashboard

The existing Farmer Dashboard should be connected to real backend data.

It should show:

- Total produce listed.
- Available inventory.
- Active orders.
- Completed orders.
- Pending demands/matches.
- Estimated earnings.
- Recent activity.

---

# 16. FPO Dashboard

The FPO dashboard should show:

- Number of associated farmers.
- Aggregated inventory.
- Active listings.
- Open demands.
- Active orders.
- Completed orders.
- Logistics activity.
- Organization-level transaction value.

---

# 17. Buyer Dashboard

The Buyer Dashboard should show:

- Active demands.
- Available marketplace produce.
- Active orders.
- Orders in transit.
- Completed purchases.
- Recent activity.

---

# 18. Admin Dashboard

The Admin Dashboard must use real database-derived values once the backend is connected.

### Initial demonstration KPI values

These may be retained as seed/demo data:

```text
Farmers: 12,480
FPOs: 386
Buyers: 2,145
Inventory: 8,420 tonnes
Active Orders: 1,284
Active Deliveries: 342
Open Demands: 526
Transaction Value: ₹2.4 Cr
```

### Attention Section

Initial demo/seed alerts:

```text
12 demands without matches
4 delayed deliveries
7 FPO verification requests
3 inventory quality alerts
```

These values must be clearly treated as demo/seed data until real records exist.

---

# 19. API Requirements

The backend should expose REST endpoints.

## 19.1 Authentication

```text
POST /api/auth/register
POST /api/auth/login
POST /api/auth/logout
GET  /api/auth/me
```

## 19.2 Users

```text
GET    /api/users/me
PATCH  /api/users/me
```

## 19.3 Produce

```text
GET    /api/produce
GET    /api/produce/:id
POST   /api/produce
PATCH  /api/produce/:id
DELETE /api/produce/:id
```

## 19.4 Demands

```text
GET    /api/demands
GET    /api/demands/:id
POST   /api/demands
PATCH  /api/demands/:id
DELETE /api/demands/:id
```

## 19.5 Matching

```text
GET  /api/matches
POST /api/matches/run
```

## 19.6 Orders

```text
GET  /api/orders
GET  /api/orders/:id
POST /api/orders
PATCH /api/orders/:id/status
```

## 19.7 Logistics

```text
GET  /api/logistics
GET  /api/logistics/:id
POST /api/logistics
PATCH /api/logistics/:id/status
```

## 19.8 Admin

```text
GET /api/admin/dashboard
GET /api/admin/users
GET /api/admin/fpos
GET /api/admin/orders
GET /api/admin/deliveries
GET /api/admin/alerts
```

---

# 20. API Security

The backend must:

- Validate request bodies.
- Authenticate protected endpoints.
- Authorize by role.
- Sanitize inputs.
- Avoid exposing passwords.
- Use environment variables for secrets.
- Restrict database access to the server.
- Handle invalid IDs safely.
- Return appropriate HTTP status codes.
- Avoid leaking stack traces in production.

---

# 21. Environment Variables

Secrets must not be hardcoded into frontend source code.

Example:

```env
MONGODB_URI=
JWT_SECRET=
GEMINI_API_KEY=
```

Only variables actually required by the implementation should be added.

The MongoDB connection string must remain server-side.

---

# 22. Frontend Integration Requirements

The existing frontend must be modified minimally.

Replace mock/static data with API calls where backend functionality is implemented.

Example:

```text
Current:

Frontend
   ↓
Mock data

Target:

Frontend
   ↓
API
   ↓
Backend
   ↓
MongoDB
```

The UI should continue to work even if possible backend errors occur by showing clear user-friendly error states.

---

# 23. Loading and Error States

Every backend-connected page should handle:

### Loading

Show a suitable loading state while waiting for API data.

### Empty State

Example:

```text
No produce available at the moment.
```

### Error State

Example:

```text
Unable to load marketplace data.
Please try again.
```

### Success State

Example:

```text
Produce listed successfully.
```

Do not expose raw server errors to normal users.

---

# 24. Form Validation

Validate both frontend and backend.

Examples:

### Produce

- Crop required.
- Quantity must be greater than zero.
- Price cannot be negative.
- Harvest date must be valid.
- Quality must use supported values.

### Demand

- Crop required.
- Quantity must be greater than zero.
- Target price cannot be negative.
- Deadline must be valid.

### Registration

- Required fields cannot be empty.
- Email/phone format must be validated.
- Password must satisfy minimum security requirements.

Backend validation is mandatory even if frontend validation exists.

---

# 25. Notifications

The system should support basic notifications for:

- New order.
- Order confirmation.
- Order status change.
- Demand match.
- Delivery update.
- FPO verification.
- Admin alerts.

For the MVP, in-app notifications are sufficient.

Email/SMS/WhatsApp notifications can be future enhancements.

---

# 26. Seed / Demo Data

The project should include a controlled seed-data mechanism for SIH demonstrations.

Seed data can include:

- Farmers.
- FPOs.
- Buyers.
- Produce.
- Demands.
- Orders.
- Logistics.
- Admin alerts.

Demo data must be clearly distinguishable from real user-generated records where appropriate.

---

# 27. UI/UX Preservation Requirement

This is a HIGH-PRIORITY requirement.

**Do not redesign the existing FasalCart UI unless explicitly requested.**

Preserve:

- Existing page structure.
- Existing navigation.
- Existing typography.
- Existing color system.
- Existing cards.
- Existing buttons.
- Existing icons.
- Existing spacing.
- Existing role-based modules.
- Existing dashboard layouts.
- Existing responsive behavior.

Backend work should happen underneath the existing interface.

If a backend requirement conflicts with an existing UI component, modify the component minimally.

---

# 28. Performance Requirements

The MVP should:

- Avoid unnecessary API requests.
- Paginate large lists.
- Use MongoDB indexes for frequently queried fields.
- Avoid returning unnecessary fields.
- Handle database connection reuse.
- Show loading states.
- Avoid blocking the entire UI during API requests.

Potential indexes:

```text
users.email
users.role
produce.crop
produce.status
produce.location
demands.crop
demands.status
orders.buyerId
orders.farmerId
orders.status
logistics.orderId
```

---

# 29. Responsive Requirements

The application should remain usable on:

- Desktop.
- Laptop.
- Tablet.
- Mobile browser.

Existing responsive design should not be broken during backend integration.

---

# 30. Deployment Architecture

Recommended conceptual deployment:

```text
                 Internet
                    |
                    v
              FasalCart Web App
                    |
                    v
             Node.js Backend
                    |
                    v
             MongoDB Atlas
```

Optional future services:

```text
AI / Gemini API
Mapping API
Payment Gateway
Market-price API
Cloud Storage
```

These should only be added when required.

---

# 31. Testing Requirements

## 31.1 Authentication Tests

Test:

- Valid registration.
- Invalid registration.
- Valid login.
- Invalid login.
- Unauthorized access.
- Role-based access.

## 31.2 Produce Tests

Test:

- Create produce.
- Read produce.
- Update produce.
- Delete/deactivate produce.
- Invalid quantity.
- Invalid price.
- Insufficient inventory.

## 31.3 Demand Tests

Test:

- Create demand.
- Update demand.
- Cancel demand.
- Matching.
- Invalid demand.

## 31.4 Order Tests

Test:

- Successful order.
- Quantity exceeding inventory.
- Order status changes.
- Cancellation.
- Inventory reduction.

## 31.5 Admin Tests

Test:

- Dashboard statistics.
- User management.
- FPO verification.
- Alerts.
- Orders.
- Deliveries.

---

# 32. Important MVP Acceptance Criteria

The backend-connected MVP is considered functional when the following complete flows work:

## Flow A — Farmer to Marketplace

```text
Farmer logs in
→ Adds produce
→ Produce is saved in MongoDB
→ Produce appears in marketplace
```

## Flow B — Buyer Demand

```text
Buyer logs in
→ Creates demand
→ Demand is saved
→ Matching engine finds compatible supply
```

## Flow C — Order

```text
Buyer selects produce
→ Places order
→ Backend validates quantity
→ Order is stored
→ Inventory decreases
→ Farmer/FPO sees order
```

## Flow D — Logistics

```text
Confirmed order
→ Logistics record created
→ Delivery status updated
→ Buyer and farmer can view status
```

## Flow E — Admin

```text
Admin logs in
→ Dashboard requests database statistics
→ KPIs are calculated from database
→ Admin sees users, orders, inventory, demands and alerts
```

---

# 33. SIH Demonstration Scenario

A recommended live demonstration:

### Step 1

Login as Farmer.

### Step 2

Add:

```text
Crop: Tomato
Quantity: 500 kg
Quality: Grade A
Asking Price: ₹28/kg
```

### Step 3

Login as Buyer.

Create:

```text
Demand:
Tomato
200 kg
Grade A
Target Price: ₹30/kg
```

### Step 4

Matching engine identifies compatible supply.

### Step 5

Buyer confirms an order for 200 kg.

### Step 6

MongoDB updates:

```text
Original inventory = 500 kg
Sold = 200 kg
Remaining = 300 kg
```

### Step 7

Logistics record is created.

### Step 8

Admin dashboard reflects:

- New order.
- Updated inventory.
- Active delivery.

This demonstrates an actual end-to-end digital supply-chain workflow.

---

# 34. Future Roadmap

## Phase 1 — Current MVP

- Existing UI.
- Basic backend.
- MongoDB Atlas.
- Authentication.
- Produce.
- Marketplace.
- Demands.
- Orders.
- Basic logistics.
- Admin dashboard.

## Phase 2

- Better matching engine.
- Price engine.
- Notifications.
- Image uploads.
- Improved analytics.

## Phase 3

- Demand forecasting.
- AI-assisted matching.
- Route optimization.
- Verified market-price integrations.

## Phase 4

- Payment integration.
- Advanced logistics.
- Government/market integrations where available.
- Mobile application.
- Production-grade scaling.

---

# 35. Development Rules for AI Coding Agents

When implementing this PRD with Google AI Studio or another coding agent:

1. **Read the existing project before modifying it.**
2. Do not rebuild the frontend unnecessarily.
3. Preserve the existing FasalCart design system.
4. Implement backend functionality incrementally.
5. Keep secrets server-side.
6. Never hardcode the MongoDB URI into client-side code.
7. Validate data on the server.
8. Use role-based authorization.
9. Do not invent external API integrations.
10. Use demo data only where real data is unavailable.
11. Clearly distinguish simulated AI features from real AI functionality.
12. Do not claim live market-price data unless an actual source is connected.
13. Do not claim real-time GPS tracking unless an actual tracking system is connected.
14. Do not claim real payment processing unless a payment gateway is connected.
15. Keep the application runnable after every major change.
16. Fix build errors before adding unrelated features.
17. Prefer small, testable changes over a complete rewrite.
18. Maintain clean separation between frontend, backend, database, and services.
19. Add comments only where they improve maintainability.
20. Do not remove existing working functionality.

---

# 36. Suggested Project Structure

The exact structure should follow the existing AI Studio project where possible.

A suitable target structure is:

```text
fasalcart/
│
├── app/ or src/
│   ├── components/
│   ├── pages/
│   ├── dashboards/
│   └── ...
│
├── server/
│   ├── routes/
│   ├── controllers/
│   ├── models/
│   ├── middleware/
│   ├── services/
│   └── utils/
│
├── models/
│   ├── User
│   ├── Farmer
│   ├── FPO
│   ├── Buyer
│   ├── Produce
│   ├── Demand
│   ├── Order
│   ├── Logistics
│   └── Notification
│
├── scripts/
│   └── seed
│
├── .env
├── .env.example
├── package.json
└── PRD.md
```

Do not force this exact structure if it conflicts with the framework already used by the existing application.

---

# 37. Definition of Done

The backend integration is complete when:

- [ ] Existing frontend still renders correctly.
- [ ] MongoDB Atlas connection works.
- [ ] Environment variables are configured.
- [ ] User registration works.
- [ ] User login works.
- [ ] Role-based authorization works.
- [ ] Farmer can add produce.
- [ ] Produce persists in MongoDB.
- [ ] Buyer can view produce.
- [ ] Buyer can create demand.
- [ ] Matching works at MVP level.
- [ ] Buyer can place an order.
- [ ] Inventory updates after order.
- [ ] Farmer/FPO can see orders.
- [ ] Logistics status can be updated.
- [ ] Admin dashboard uses backend data.
- [ ] Error/loading/empty states exist.
- [ ] Basic API validation exists.
- [ ] No secrets are exposed to the frontend.
- [ ] Build succeeds.
- [ ] Production/deployment configuration is documented.
- [ ] End-to-end SIH demonstration flow works.

---

# 38. Priority Levels

## P0 — Mandatory

- Existing UI preservation.
- MongoDB connection.
- Authentication.
- Role management.
- Produce.
- Marketplace.
- Demands.
- Orders.
- Inventory updates.
- Admin dashboard.
- Basic logistics.
- API security.

## P1 — Important

- Matching engine.
- Price engine.
- Notifications.
- Seed data.
- Analytics.

## P2 — Future

- AI demand forecasting.
- AI matching.
- Route optimization.
- Payment integration.
- External market-price APIs.
- Advanced logistics tracking.

---

# 39. Final Product Requirement

FasalCart should evolve from a frontend-only SIH prototype into a functional full-stack MVP without losing the existing UI/UX.

The target result is:

```text
                  FARMER / FPO
                       |
                       v
                List Produce
                       |
                       v
                 MongoDB Atlas
                       ^
                       |
              Matching + Pricing
                       |
                       v
                    BUYER
                       |
                  Create Demand
                       |
                       v
                    ORDER
                       |
                       v
                  LOGISTICS
                       |
                       v
                   DELIVERY
                       |
                       v
                    ADMIN
                       |
                 Analytics
```

The system should demonstrate a clear, technically credible flow from **agricultural supply → demand → matching → order → logistics → delivery → platform monitoring**.

The first implementation priority is a stable, database-connected MVP. AI features should be layered on top of reliable transactional data rather than replacing the core marketplace workflow.
