# FasalCart — Full-Stack Development Instructions

**Source:** Full-Stack Project Blueprint & Prompt Sheet, Version 2.2  
**Purpose:** Convert the existing FasalCart MVP into a secure, maintainable full-stack application while preserving its existing UI.

## 1. Core Objective

Build:

```text
Existing FasalCart Frontend
          |
       REST API
          v
   Node.js + Express
          |
          v
      MongoDB Atlas
```

Support four roles:

- FARMER
- FPO
- BUYER
- ADMIN

The existing FasalCart UI is the source of truth for the user experience. Backend work must be added underneath it.

---

## 2. Critical UI Preservation Rule

Before changing code:

1. Inspect the complete existing project.
2. Identify its framework, routes, components, forms, dependencies and mock data.
3. Preserve the existing logo, colors, typography, navigation, cards, buttons, icons, spacing and responsive behavior.
4. Do not rebuild working screens unnecessarily.
5. Replace mock/static data progressively with API calls.
6. Do not remove existing working functionality.

If a backend requirement conflicts with the existing UI, make the smallest practical UI change.

---

## 3. Technology Direction

Preferred backend:

- Node.js
- Express
- TypeScript
- MongoDB Atlas
- Mongoose
- Zod
- JWT or secure server-side session authentication
- bcryptjs
- Helmet
- CORS with an explicit origin allowlist
- express-rate-limit

Optional later:

- Socket.io
- node-cron
- Nodemailer/Resend
- Sentry

Do not install unnecessary dependencies.

### Version safety

Before modifying `package.json`:

1. Verify the current Node.js Active LTS release.
2. Verify the current stable version of every dependency.
3. Search current security advisories/CVEs.
4. Prefer the newest patched stable release.
5. Use `^` ranges unless an exact pin is justified.
6. Run `npm audit`.
7. Resolve high/critical vulnerabilities before shipping.

Never copy old version numbers from this document.

---

## 4. Project Structure

Use the existing structure when practical. A suitable target is:

```text
ProjectRoot/
├── backend/
│   ├── src/
│   │   ├── server.ts
│   │   ├── app.ts
│   │   ├── config/
│   │   ├── middleware/
│   │   ├── modules/
│   │   │   ├── auth/
│   │   │   ├── users/
│   │   │   ├── farmers/
│   │   │   ├── fpos/
│   │   │   ├── buyers/
│   │   │   ├── produce/
│   │   │   ├── demands/
│   │   │   ├── matches/
│   │   │   ├── orders/
│   │   │   ├── logistics/
│   │   │   └── notifications/
│   │   ├── services/
│   │   ├── utils/
│   │   └── types/
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
├── frontend/
├── docs/
│   ├── PRD.md
│   └── INSTRUCTIONS.md
└── README.md
```

TypeScript strict mode should be enabled. Avoid `any` unless explicitly justified.

---

## 5. Environment Variables

Use server-side environment variables. Never expose secrets in frontend code.

Example:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=
JWT_ACCESS_SECRET=
JWT_REFRESH_SECRET=
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
CLIENT_URL=
CORS_ORIGINS=
GEMINI_API_KEY=
```

Only include variables for features actually implemented.

Never commit:

```text
.env
.env.local
.env.production
```

Commit `.env.example` only.

---

## 6. MongoDB Atlas

Use MongoDB Atlas as the cloud database.

The MongoDB connection string must remain server-side.

Never put `MONGODB_URI` in client-side JavaScript.

Create a dedicated database connection module and fail clearly at startup if required database configuration is invalid.

---

## 7. Core Database Models

### Users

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

Roles:

```text
FARMER
FPO
BUYER
ADMIN
```

### Farmers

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

### FPOs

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

### Buyers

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

### Produce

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

### Demands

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

### Orders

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

### Logistics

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

### Notifications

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

## 8. Authentication

Required:

```text
POST /api/v1/auth/register
POST /api/v1/auth/login
POST /api/v1/auth/logout
GET  /api/v1/auth/me
```

Rules:

- Never store plaintext passwords.
- Hash passwords securely.
- Protect private endpoints.
- Enforce roles on the server.
- Never return `passwordHash`.
- Prefer short-lived access tokens with secure refresh handling.

Admin accounts should not be publicly creatable.

---

## 9. Authorization

Server-side authorization is mandatory.

### Farmer

Can manage:

- Own profile
- Own produce
- Own orders
- Relevant matches

### FPO

Can manage:

- FPO profile
- Associated farmers where authorized
- Aggregated inventory
- FPO orders
- Relevant logistics

### Buyer

Can manage:

- Own profile
- Marketplace browsing
- Own demands
- Own orders

### Admin

Can manage:

- Users
- FPO verification
- Inventory monitoring
- Demands
- Orders
- Deliveries
- Alerts
- Platform analytics

Never trust a frontend role check alone.

---

## 10. API Structure

Use:

```text
/api/v1
```

Core modules:

```text
/auth
/users
/farmers
/fpos
/buyers
/produce
/demands
/matches
/orders
/logistics
/notifications
/admin
```

### Produce

```text
GET    /api/v1/produce
GET    /api/v1/produce/:id
POST   /api/v1/produce
PATCH  /api/v1/produce/:id
DELETE /api/v1/produce/:id
```

### Demands

```text
GET    /api/v1/demands
GET    /api/v1/demands/:id
POST   /api/v1/demands
PATCH  /api/v1/demands/:id
DELETE /api/v1/demands/:id
```

### Matching

```text
GET  /api/v1/matches
POST /api/v1/matches/run
```

### Orders

```text
GET   /api/v1/orders
GET   /api/v1/orders/:id
POST  /api/v1/orders
PATCH /api/v1/orders/:id/status
```

### Logistics

```text
GET   /api/v1/logistics
GET   /api/v1/logistics/:id
POST  /api/v1/logistics
PATCH /api/v1/logistics/:id/status
```

### Admin

```text
GET /api/v1/admin/dashboard
GET /api/v1/admin/users
GET /api/v1/admin/fpos
GET /api/v1/admin/orders
GET /api/v1/admin/deliveries
GET /api/v1/admin/alerts
```

---

## 11. API Response Format

Success:

```json
{
  "success": true,
  "data": {}
}
```

Error:

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable message"
  }
}
```

Validation errors may include field-specific information.

Never expose stack traces, database credentials, password hashes or internal secrets.

---

## 12. Validation

Validate on both frontend and backend.

Use Zod or an equivalent validation system.

Validate:

- Required fields
- Quantity > 0
- Price >= 0
- Valid dates
- Valid email
- Valid role
- Valid MongoDB IDs
- Supported status values

Backend validation is mandatory even when frontend validation exists.

---

## 13. Security

Use appropriate middleware:

- Helmet
- Explicit CORS allowlist
- Rate limiting
- Request-size limits
- NoSQL injection protection
- Input validation
- Secure password hashing
- JWT/session verification
- Role guards
- Central error handling

Do not use wildcard CORS with credentials.

Never log:

- Passwords
- Secrets
- JWT tokens
- MongoDB connection strings

---

## 14. Health Endpoints

Add:

```text
GET /health
```

It should return success when the server process is alive.

Optionally add:

```text
GET /ready
```

which can verify MongoDB readiness.

---

## 15. Matching Engine

Start with deterministic rules.

Potential match requirements:

```text
Crop matches
AND
Quality is compatible
AND
Available quantity > 0
AND
Price is compatible
AND
Delivery is feasible
```

Example score:

```text
Crop       40%
Quality    20%
Price      20%
Quantity   10%
Location   10%
```

Keep weights configurable.

Do not make AI responsible for the core transaction until the deterministic engine is stable.

---

## 16. Price Engine

Conceptual FasalCart calculation:

```text
Relevant Market/Mandi Price
+
Buyer/Negotiated Price
-
Estimated Logistics Cost
=
Estimated Farmer Net Realization
```

For the MVP:

- Use seed/demo market prices or manually supplied values.
- Clearly label simulated values.
- Do not claim live mandi/e-NAM data without a real verified integration.

---

## 17. Order and Inventory Rules

Before creating an order:

1. Authenticate the buyer.
2. Verify the produce exists.
3. Verify it is available.
4. Validate quantity.
5. Ensure requested quantity does not exceed available quantity.
6. Validate price.
7. Create the order.
8. Update inventory safely.
9. Notify the farmer/FPO.

Example:

```text
Initial inventory: 500 kg
Order:              200 kg
Remaining:          300 kg
```

Reject an order if it exceeds current inventory.

The backend must protect against concurrent order attempts.

---

## 18. Logistics

Support:

- Pickup location
- Delivery location
- Vehicle
- Driver
- Status
- Estimated delivery
- Delay status

For the SIH MVP, route optimization may be simulated or rule-based.

Do not claim real-time GPS tracking without a real tracking integration.

---

## 19. Admin Dashboard

Connect the existing Admin Dashboard to real database-derived values.

KPIs may include:

```text
Farmers
FPOs
Buyers
Inventory
Active Orders
Active Deliveries
Open Demands
Transaction Value
```

Demo seed values can be retained for demonstrations, but must not be presented as real-world statistics.

---

## 20. Frontend Integration

Progressively replace:

```text
Frontend → Mock data
```

with:

```text
Frontend → API → Backend → MongoDB
```

Recommended order:

1. Authentication
2. Farmer produce
3. Buyer marketplace
4. Buyer demands
5. Matching
6. Orders
7. Inventory
8. Logistics
9. Admin dashboard

Use a central API client if the existing project has one.

---

## 21. UI States

Every backend-connected screen must support:

### Loading

```text
Loading...
```

### Empty

```text
No produce available at the moment.
```

### Error

```text
Unable to load data.
Please try again.
```

### Success

```text
Produce listed successfully.
```

Do not show raw server errors to normal users.

---

## 22. Seed Data

Create reproducible demo data for:

- Farmers
- FPOs
- Buyers
- Produce
- Demands
- Orders
- Logistics
- Admin alerts

Demo data should be clearly distinguishable from real user data where necessary.

---

## 23. SIH End-to-End Demonstration

Use this scenario:

```text
Farmer logs in
    ↓
Adds 500 kg Grade-A Tomato at ₹28/kg
    ↓
MongoDB stores produce
    ↓
Buyer logs in
    ↓
Creates demand for 200 kg Tomato
    ↓
Matching engine finds compatible supply
    ↓
Buyer places order for 200 kg
    ↓
Backend validates order
    ↓
Inventory becomes 300 kg
    ↓
Farmer/FPO sees order
    ↓
Logistics record is created
    ↓
Admin dashboard reflects order/inventory/delivery
```

This is the primary proof that the backend is genuinely connected.

---

## 24. AI Features — Add Later

After the transactional system is stable, add:

### Demand Forecasting

Use:

- Historical demand
- Historical orders
- Crop
- Location
- Season
- Time period

Clearly label outputs as predictions/estimates.

### AI Matching

Use historical transactions and demand data to improve the deterministic matching engine.

### Route Optimization

Optimize:

- Distance
- Time
- Logistics cost

AI should enhance the system, not replace the core transaction logic.

---

## 25. Testing

### Authentication

Test:

- Registration
- Login
- Invalid login
- Unauthorized access
- Role restrictions

### Produce

Test:

- Create
- Read
- Update
- Deactivate/delete
- Invalid quantity
- Invalid price

### Demand

Test:

- Create
- Update
- Cancel
- Matching

### Orders

Test:

- Successful order
- Excess quantity
- Inventory update
- Status changes
- Cancellation

### Admin

Test:

- Dashboard
- Users
- FPO verification
- Orders
- Deliveries
- Alerts

---

## 26. Development Milestones

### Milestone 1 — Inspect

Do not change code until you understand:

- Framework
- Project structure
- Routes
- Components
- Mock data
- Existing dependencies
- Existing backend pieces

### Milestone 2 — Backend Foundation

Implement:

- Server
- Express app
- MongoDB connection
- Environment validation
- `/health`
- Central error handling
- Secure CORS

### Milestone 3 — Authentication

Implement:

- Registration
- Login
- Logout
- Current user
- Password hashing
- Token/session handling
- Role guards

### Milestone 4 — Produce

Implement:

- Produce model
- Farmer CRUD
- Marketplace

### Milestone 5 — Demand + Matching

Implement:

- Buyer demands
- Rule-based matching

### Milestone 6 — Orders

Implement:

- Order creation
- Inventory validation
- Inventory update
- Order status

### Milestone 7 — Logistics

Implement:

- Logistics records
- Delivery status

### Milestone 8 — Admin

Connect:

- KPIs
- Users
- Inventory
- Orders
- Alerts

### Milestone 9 — AI

Only after the transactional backend works:

- Forecasting
- AI matching
- Route optimization

---

## 27. Git and Secret Rules

Never commit:

```text
.env
node_modules/
dist/
build/
*.pem
*.key
```

Commit:

```text
package.json
package-lock.json
.env.example
README.md
docs/
source code
```

Before pushing:

```bash
git status
```

Verify secrets are not staged.

---

## 28. AI Coding Agent Rules

When using Google AI Studio or another coding assistant:

1. Read `PRD.md` and `INSTRUCTIONS.md` before coding.
2. Inspect the existing project first.
3. Do not redesign the UI.
4. Do not rewrite the whole application unnecessarily.
5. Work in small milestones.
6. Run the build after major changes.
7. Check TypeScript/runtime errors.
8. Do not invent integrations.
9. Do not claim an integration works until it has been tested.
10. Do not expose secrets.
11. Do not silently remove working features.
12. If the existing architecture differs from this document, adapt rather than destroy it.
13. Verify dependency versions before changing `package.json`.
14. Run `npm audit` after installing dependencies.
15. Keep the application runnable after every major milestone.

---

## 29. First Prompt to Give AI Studio

Use this after placing `PRD.md` and `INSTRUCTIONS.md` in the project:

> Read `PRD.md` and `INSTRUCTIONS.md` completely before making changes.
>
> Inspect the existing FasalCart project first. Do not redesign or replace the existing frontend.
>
> The goal is to convert the current FasalCart MVP into a full-stack application using the existing frontend, Node.js/Express, and MongoDB Atlas.
>
> First report:
>
> 1. Current frontend framework.
> 2. Current project structure.
> 3. Existing routes.
> 4. Existing mock/static data.
> 5. Existing package dependencies.
> 6. Existing backend functionality, if any.
> 7. What needs to be added.
>
> Do not modify code until this inspection is complete.

---

## 30. First Implementation Prompt

After inspection:

> Implement only Milestone 2 from `INSTRUCTIONS.md`: the backend foundation.
>
> Keep the existing frontend unchanged.
>
> Add:
>
> - Backend server
> - MongoDB Atlas connectivity
> - Environment validation
> - `GET /health`
> - Central error handling
> - Secure CORS
> - Appropriate security middleware
>
> Do not implement authentication, marketplace logic, orders, or AI yet.
>
> Do not install unnecessary dependencies.
>
> Verify dependency versions before modifying package.json.
>
> Run the build/tests after implementation.
>
> At the end, report exactly which files changed and which commands are required.

---

## 31. Authentication Prompt

> Implement Milestone 3 from `INSTRUCTIONS.md`.
>
> Preserve the existing FasalCart UI.
>
> Add registration, login, logout, current-user, secure password hashing, authentication middleware and role guards for FARMER, FPO, BUYER and ADMIN.
>
> Do not expose password hashes or secrets.
>
> Add validation and tests.
>
> Connect the existing login/register screens without redesigning them.

---

## 32. Marketplace Prompt

> Implement Milestones 4 and 5 from `INSTRUCTIONS.md`.
>
> Connect the existing Farmer and Buyer screens to MongoDB through the backend.
>
> Implement produce CRUD, marketplace listing, buyer demands and rule-based matching.
>
> Add loading, empty and error states.
>
> Preserve all existing UI and visual design.
>
> Do not implement AI matching yet.

---

## 33. Order Prompt

> Implement Milestone 6 from `INSTRUCTIONS.md`.
>
> Connect the existing order screens to the backend.
>
> Implement order creation, inventory validation, inventory updates, order status and Farmer/FPO/Buyer order visibility.
>
> Prevent orders that exceed available inventory.
>
> Test the 500 kg → 200 kg → 300 kg demonstration scenario.

---

## 34. Logistics Prompt

> Implement Milestone 7 from `INSTRUCTIONS.md`.
>
> Preserve the existing logistics UI.
>
> Add logistics records, delivery status, estimated delivery and visibility for Farmer/FPO, Buyer and Admin.
>
> Do not claim real GPS tracking or external route integration unless actually configured.

---

## 35. Admin Prompt

> Implement Milestone 8 from `INSTRUCTIONS.md`.
>
> Connect the existing Admin Dashboard to real MongoDB-derived data.
>
> Replace static KPI values with backend statistics where records exist.
>
> Preserve the existing Admin Dashboard design.
>
> Keep seed/demo data available for SIH demonstration where required, clearly distinguishing it from real records.

---

## 36. Final Definition of Done

The project is ready for the backend-connected MVP when:

- [ ] Existing UI still works.
- [ ] Build succeeds.
- [ ] MongoDB connection works.
- [ ] Environment validation works.
- [ ] Registration works.
- [ ] Login works.
- [ ] Role authorization works.
- [ ] Farmer can add produce.
- [ ] Produce persists in MongoDB.
- [ ] Buyer can view produce.
- [ ] Buyer can create demand.
- [ ] Matching works.
- [ ] Buyer can place an order.
- [ ] Inventory updates correctly.
- [ ] Farmer/FPO sees orders.
- [ ] Logistics works.
- [ ] Admin dashboard uses backend data.
- [ ] Loading/empty/error states exist.
- [ ] Secrets are not exposed.
- [ ] `.env` is ignored.
- [ ] `node_modules` is ignored.
- [ ] Dependency vulnerabilities have been reviewed.
- [ ] SIH end-to-end demonstration works.

---

## 37. Final Principle

Do not make FasalCart unnecessarily complex.

The target is:

```text
Stable Existing UI
        +
Secure Backend
        +
MongoDB Atlas
        +
Real Marketplace Data
        +
Reliable Core Workflow
        +
Optional AI Layer
```

Build the transactional core first. Add AI and advanced integrations only after the core marketplace is reliable.

The primary technical demonstration is:

```text
Farmer
  ↓
Produce
  ↓
Marketplace
  ↓
Buyer Demand
  ↓
Matching
  ↓
Order
  ↓
Inventory Update
  ↓
Logistics
  ↓
Admin Dashboard
```
