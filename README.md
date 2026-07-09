# ecommerce-microservices-devsecops

Production-style e-commerce platform built as a Node.js microservices monorepo with a React
operations UI, API Gateway, MongoDB database-per-service ownership, Redis/BullMQ events, Saga
checkout orchestration, outbox publishing, idempotency, Docker, GitHub Actions, tests, and
DevSecOps documentation.

This README is intentionally detailed. The project has many moving parts, so treat this file as the
map you can return to when you forget what was built, why it exists, and how to run or modify it.

## Table Of Contents

- [What This Project Is](#what-this-project-is)
- [What Was Built](#what-was-built)
- [Architecture](#architecture)
- [Repository Layout](#repository-layout)
- [Technology Stack](#technology-stack)
- [Local Prerequisites](#local-prerequisites)
- [Quick Start](#quick-start)
- [Running With Docker Compose](#running-with-docker-compose)
- [Using The Web UI](#using-the-web-ui)
- [First User Admin Bootstrap](#first-user-admin-bootstrap)
- [Service Responsibilities](#service-responsibilities)
- [Database Per Service](#database-per-service)
- [API Gateway](#api-gateway)
- [Important API Examples](#important-api-examples)
- [Checkout Saga](#checkout-saga)
- [Outbox Pattern](#outbox-pattern)
- [Idempotency](#idempotency)
- [Events](#events)
- [Security Model](#security-model)
- [Observability](#observability)
- [Testing](#testing)
- [DevSecOps And CI/CD](#devsecops-and-cicd)
- [Deployment And Rollback](#deployment-and-rollback)
- [Common Troubleshooting](#common-troubleshooting)
- [How To Keep Working On This Project](#how-to-keep-working-on-this-project)
- [Portfolio Talking Points](#portfolio-talking-points)
- [Detailed Docs](#detailed-docs)

## What This Project Is

This is not a single Express app pretending to be microservices. It is a monorepo containing
independently runnable services. Each service owns its own data model, exposes its own HTTP API, and
communicates with other services through REST calls or domain events.

The business domain is a simplified e-commerce backend:

1. Users register and log in.
2. Admins create products and inventory.
3. Customers browse products.
4. Customers add products to cart.
5. Customers create orders.
6. Order Service orchestrates checkout.
7. Inventory Service reserves stock.
8. Payment Service simulates mock payment success or failure.
9. Order Service confirms or fails the order.
10. Notification Service consumes events asynchronously.

## What Was Built

Main application pieces:

- API Gateway for public access and route forwarding.
- React web UI for operating the system from a browser.
- Auth Service for users, password hashing, JWTs, refresh token rotation, RBAC basics.
- Product Service for catalog, categories, brands, image metadata, cache-aside reads.
- Cart Service for user cart state and price snapshots.
- Inventory Service for stock, reservations, release, deduct, and inventory logs.
- Order Service for checkout Saga orchestration, order state machine, idempotency, outbox.
- Payment Service for mock payments, webhook signature validation, refunds, audit logs, outbox.
- Notification Service for async event handling, retry-friendly jobs, dead-letter records.
- Shared package for logging, validation, errors, security, HTTP clients, observability,
  idempotency, events, outbox, MongoDB and Redis helpers.
- Contracts package for event schemas, DTOs, and shared validation contracts.
- Docker Compose for local distributed runtime.
- GitHub Actions for CI, tests, security scanning, Docker builds, SBOM, signing hooks, deploy, rollback.
- Documentation for architecture, DevSecOps, threat model, Saga, outbox, observability, ADRs.

## Architecture

```mermaid
flowchart LR
  User[Browser / API Client] --> Web[React Web UI]
  Web --> Gateway[API Gateway]
  User --> Gateway

  Gateway --> Auth[Auth Service]
  Gateway --> Product[Product Service]
  Gateway --> Cart[Cart Service]
  Gateway --> Inventory[Inventory Service]
  Gateway --> Order[Order Service]
  Gateway --> Payment[Payment Service]
  Gateway --> Notification[Notification Service]

  Cart --> Product
  Order --> Cart
  Order --> Product
  Order --> Inventory
  Order --> Payment

  Order --> Broker[(Redis / BullMQ)]
  Payment --> Broker
  Inventory --> Broker
  Broker --> Notification

  Auth --> AuthDb[(auth_db)]
  Product --> ProductDb[(product_db)]
  Cart --> CartDb[(cart_db)]
  Inventory --> InventoryDb[(inventory_db)]
  Order --> OrderDb[(order_db)]
  Payment --> PaymentDb[(payment_db)]
  Notification --> NotificationDb[(notification_db)]
```

Important rule: services do not directly read another service database. Cross-service work happens
through APIs or events.

## Repository Layout

```text
apps/
  api-gateway/        Public entry point for all browser/API traffic
  web/                React + Vite web console

services/
  auth-service/
  product-service/
  cart-service/
  inventory-service/
  order-service/
  payment-service/
  notification-service/

packages/
  shared/             Common runtime utilities
  contracts/          Event and DTO contracts

infra/
  docker-compose.yml
  docker-compose.test.yml
  docker-compose.observability.yml
  k8s/
  nginx/
  terraform/

docs/
  architecture.md
  system-design.md
  devsecops.md
  threat-model.md
  saga-checkout.md
  outbox-pattern.md
  adr/

tests/
  contract/
  e2e/
  security/
  performance/
```

## Technology Stack

Backend:

- Node.js 20
- Express.js
- MongoDB
- Mongoose
- Redis
- BullMQ
- Zod validation
- Pino structured logging
- JWT
- bcrypt

Frontend:

- React
- Vite
- lucide-react icons
- CSS dashboard design system

Testing and DevOps:

- Jest
- Supertest
- Docker
- Docker Compose
- GitHub Actions
- CodeQL
- Semgrep
- Gitleaks
- Trivy
- SBOM generation
- Cosign signing hook

## Local Prerequisites

Install:

- Node.js 20+
- npm 10+
- Docker
- Docker Compose
- Git
- GitHub CLI, optional but useful

Check versions:

```bash
node -v
npm -v
docker --version
docker compose version
git --version
gh --version
```

## Quick Start

Install dependencies:

```bash
npm install
```

Run tests:

```bash
npm test
```

Run lint:

```bash
npm run lint
```

Build the web UI:

```bash
npm run build:web
```

Start everything:

```bash
npm run docker:up
```

Open:

```text
Web UI:      http://localhost:5173
API Gateway: http://localhost:8080
Swagger:     http://localhost:8080/docs
Health:      http://localhost:8080/health
Metrics:     http://localhost:8080/metrics
```

Stop everything:

```bash
npm run docker:down
```

## Running With Docker Compose

The main Compose file is:

```text
infra/docker-compose.yml
```

It starts:

- `web`
- `api-gateway`
- `auth-service`
- `product-service`
- `cart-service`
- `inventory-service`
- `order-service`
- `payment-service`
- `notification-service`
- `mongodb`
- `redis`

Default host ports:

| Component | URL / Port |
| --- | --- |
| Web UI | `http://localhost:5173` |
| API Gateway | `http://localhost:8080` |
| MongoDB host port | `27018` |
| Redis host port | `6380` |

MongoDB and Redis use non-default host ports because your machine may already have local MongoDB or
Redis running on `27017` or `6379`. Inside Docker, services still use:

```text
mongodb:27017
redis:6379
```

Override ports if needed:

```bash
MONGODB_HOST_PORT=27019 REDIS_HOST_PORT=6381 WEB_HOST_PORT=5174 npm run docker:up
```

## Using The Web UI

Open:

```text
http://localhost:5173
```

The UI is an operations console. It lets you exercise the backend without memorizing curl commands.

Main panels:

- Identity: register, login, paste/use admin token.
- Catalog: search products, create category, create product.
- Cart: load cart, add products, clear cart.
- Inventory: set stock and read stock.
- Checkout Saga: create order, trigger mock payment success/failure.
- Admin Operations: list users, inventory, orders, payments, notifications.
- Runtime: check gateway health and metrics.
- Activity: view API responses and errors.

Recommended first flow:

1. Start Docker Compose.
2. Open `http://localhost:5173`.
3. Register the first user.
4. The first user becomes admin locally if `FIRST_USER_ADMIN=true`.
5. Create a product.
6. Refresh catalog.
7. Set inventory for that product.
8. Add product to cart.
9. Create order.
10. Copy or use payment ID from the created order.
11. Click mock payment success.
12. Refresh orders.

## First User Admin Bootstrap

For local development, Auth Service includes:

```text
FIRST_USER_ADMIN=true
```

When this is enabled, the first registered user receives:

```json
["admin", "customer"]
```

Why this exists:

- You need an admin user to create products and inventory.
- This is easier than manually editing MongoDB during local development.
- It should be disabled or replaced with a proper admin provisioning process in production.

If you registered a customer before this feature was added, that existing user will not magically
become admin. Reset local data if you want a fresh first admin:

```bash
npm run docker:down
docker volume prune
npm run docker:up
```

Be careful: `docker volume prune` deletes unused Docker volumes on your machine.

## Service Responsibilities

### API Gateway

Location:

```text
apps/api-gateway
```

Responsibilities:

- Public entry point.
- Verify JWT on protected routes.
- Enforce rate limits.
- Add request ID and correlation ID.
- Forward requests to downstream services.
- Add internal service token header.
- Hide internal service failures behind safe gateway responses.
- Expose Swagger docs.

The gateway should not contain business logic.

### Web UI

Location:

```text
apps/web
```

Responsibilities:

- Browser interface for the platform.
- Calls only the API Gateway.
- Stores session tokens in local storage for development convenience.
- Provides operational workflows for catalog, cart, inventory, order, payment, admin, and runtime.

### Auth Service

Location:

```text
services/auth-service
```

Owns:

- users
- refresh tokens
- login attempts
- roles
- password reset token concept
- email verification token concept

Security behavior:

- bcrypt password hashing
- JWT access token
- refresh token rotation
- refresh token hash storage
- account lockout after repeated failed logins
- role information in JWT claims

### Product Service

Location:

```text
services/product-service
```

Owns:

- products
- categories
- brands
- image metadata

Design:

- Read-heavy service.
- Redis cache-aside pattern.
- Cache invalidation after product writes.
- Does not own stock.

### Cart Service

Location:

```text
services/cart-service
```

Owns:

- carts
- cart items
- cart expiry

Important rule:

Cart Service calls Product Service to verify product information. It does not trust client-supplied
prices.

### Inventory Service

Location:

```text
services/inventory-service
```

Owns:

- stock
- reservations
- inventory logs

Design:

- Atomic reserve operation.
- Prevents negative stock.
- Releases stock when payment fails.
- Deducts reserved stock when payment succeeds.
- Publishes inventory events.

### Order Service

Location:

```text
services/order-service
```

Owns:

- orders
- checkout orchestration
- order events
- outbox events
- idempotency keys

Design:

- Main Saga orchestrator.
- Calls Cart, Product, Inventory, and Payment services.
- Reacts to payment events.
- Handles compensation.

### Payment Service

Location:

```text
services/payment-service
```

Owns:

- payments
- webhook events
- refunds
- idempotency keys
- payment audit logs

Important:

This project does not use real payment providers. Payment Service is intentionally a mock provider
for portfolio and testing purposes.

### Notification Service

Location:

```text
services/notification-service
```

Owns:

- notification jobs
- notification templates
- dead-letter records

Design:

- Consumes async events.
- Stores jobs.
- Mock-sends notifications.
- Records dead letters for failed handling.

## Database Per Service

Each service owns a separate MongoDB database:

| Service | Database |
| --- | --- |
| Auth | `auth_db` |
| Product | `product_db` |
| Cart | `cart_db` |
| Inventory | `inventory_db` |
| Order | `order_db` |
| Payment | `payment_db` |
| Notification | `notification_db` |

The local environment may run one MongoDB container, but service ownership is still separate because
each service connects to its own database name.

Strict rule:

```text
Do not directly query another service database.
```

Correct examples:

- Cart Service calls Product Service to get product details.
- Order Service calls Inventory Service to reserve stock.
- Notification Service consumes events from Redis/BullMQ.

Incorrect examples:

- Order Service reading `cart_db` directly.
- Cart Service reading `product_db` directly.
- Payment Service updating `order_db` directly.

## API Gateway

Gateway base URL:

```text
http://localhost:8080
```

Public routes include:

```text
POST /api/v1/auth/register
POST /api/v1/auth/login
POST /api/v1/auth/refresh-token
GET  /api/v1/products
GET  /api/v1/products/:id
GET  /api/v1/categories
GET  /api/v1/inventory/:productId
POST /api/v1/payments/webhook
```

Protected customer routes include:

```text
GET    /api/v1/cart
POST   /api/v1/cart/items
PATCH  /api/v1/cart/items/:productId
DELETE /api/v1/cart/items/:productId
DELETE /api/v1/cart
POST   /api/v1/orders
GET    /api/v1/orders
GET    /api/v1/orders/:id
POST   /api/v1/orders/:id/cancel
POST   /api/v1/payments/mock/success
POST   /api/v1/payments/mock/fail
```

Admin routes include:

```text
POST  /api/v1/admin/products
PATCH /api/v1/admin/products/:id
POST  /api/v1/admin/categories
PATCH /api/v1/admin/inventory/:productId
GET   /api/v1/admin/inventory
GET   /api/v1/admin/orders
GET   /api/v1/admin/payments
GET   /api/v1/admin/users
GET   /api/v1/admin/notifications
```

## Important API Examples

Register:

```bash
curl -X POST http://localhost:8080/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@example.com","password":"StrongPassword123!"}'
```

Login:

```bash
curl -X POST http://localhost:8080/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@example.com","password":"StrongPassword123!"}'
```

Save a token:

```bash
TOKEN="paste-access-token-here"
```

Create product as admin:

```bash
curl -X POST http://localhost:8080/api/v1/admin/products \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "sku":"SKU-001",
    "name":"Saga Hoodie",
    "slug":"saga-hoodie",
    "price":4999,
    "currency":"USD",
    "brand":"Circuit Commerce",
    "imageMetadata":[]
  }'
```

List products:

```bash
curl http://localhost:8080/api/v1/products
```

Set inventory:

```bash
PRODUCT_ID="paste-product-id-here"

curl -X PATCH "http://localhost:8080/api/v1/admin/inventory/$PRODUCT_ID" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"available":25,"lowStockThreshold":5}'
```

Add to cart:

```bash
curl -X POST http://localhost:8080/api/v1/cart/items \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"productId":"'"$PRODUCT_ID"'","quantity":2}'
```

Create order:

```bash
curl -X POST http://localhost:8080/api/v1/orders \
  -H "Authorization: Bearer $TOKEN" \
  -H "Idempotency-Key: order-demo-001" \
  -H "Content-Type: application/json" \
  -d '{"currency":"USD"}'
```

Mock payment success:

```bash
PAYMENT_ID="paste-payment-id-here"

curl -X POST http://localhost:8080/api/v1/payments/mock/success \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"paymentId":"'"$PAYMENT_ID"'"}'
```

## Checkout Saga

Checkout is a distributed workflow. One database transaction cannot cover Cart, Product, Inventory,
Order, Payment, and Notification because each service owns separate data.

So the system uses a Saga.

Happy path:

```mermaid
sequenceDiagram
  participant U as User
  participant G as API Gateway
  participant O as Order Service
  participant C as Cart Service
  participant P as Product Service
  participant I as Inventory Service
  participant Pay as Payment Service
  participant N as Notification Service

  U->>G: POST /api/v1/orders
  G->>O: POST /orders
  O->>C: GET /cart
  O->>P: Recalculate product prices
  O->>O: Create pending order
  O->>I: Reserve stock
  I-->>O: Reservation created
  O->>Pay: Create mock payment
  Pay-->>O: PAYMENT_SUCCEEDED event
  O->>I: Deduct reserved stock
  O->>O: Mark order confirmed
  O-->>N: ORDER_CONFIRMED event
```

Inventory failure path:

1. Inventory reservation fails.
2. Order becomes `failed`.
3. Order Service publishes `ORDER_FAILED`.
4. Notification Service can notify the user.

Payment failure path:

1. Payment fails.
2. Payment Service publishes `PAYMENT_FAILED`.
3. Order Service marks order `failed`.
4. Order Service asks Inventory Service to release reservation.
5. Notification Service can notify the user.

## Outbox Pattern

Problem:

If a service updates its database and then crashes before publishing an event, other services never
hear about the change.

Solution:

Store the business change and the event-to-publish in the same database boundary. A background job
later publishes pending outbox events.

Implemented in:

- Order Service
- Payment Service

Outbox fields:

```text
eventId
eventType
payload
status: pending | published | failed
attempts
lastError
createdAt
publishedAt
```

## Idempotency

Idempotency prevents duplicate side effects when a client retries a request.

Example:

```bash
curl -X POST http://localhost:8080/api/v1/orders \
  -H "Authorization: Bearer $TOKEN" \
  -H "Idempotency-Key: checkout-abc-123" \
  -H "Content-Type: application/json" \
  -d '{"currency":"USD"}'
```

If the same key and same body are sent again, the service returns the same response.

If the same key is reused with a different body, the service rejects it.

Implemented for:

- order creation
- payment creation
- payment refunds
- webhook/event processing concepts

## Events

Events live in:

```text
packages/contracts/src/events
```

Every event has this envelope:

```json
{
  "eventId": "evt_123",
  "eventType": "PAYMENT_SUCCEEDED",
  "version": 1,
  "correlationId": "req_123",
  "causationId": "evt_122",
  "occurredAt": "2026-07-09T10:00:00.000Z",
  "producer": "payment-service",
  "data": {
    "orderId": "ord_123",
    "paymentId": "pay_123",
    "amount": 4999
  }
}
```

Important event types:

- `ORDER_CREATED`
- `ORDER_PENDING_PAYMENT`
- `INVENTORY_RESERVED`
- `INVENTORY_RELEASED`
- `INVENTORY_DEDUCTED`
- `PAYMENT_CREATED`
- `PAYMENT_SUCCEEDED`
- `PAYMENT_FAILED`
- `ORDER_CONFIRMED`
- `ORDER_FAILED`
- `ORDER_CANCELLED`
- `LOW_STOCK_DETECTED`
- `NOTIFICATION_SENT`
- `NOTIFICATION_FAILED`

## Security Model

Application security:

- bcrypt password hashing.
- JWT access tokens.
- refresh token rotation.
- refresh tokens stored as hashes.
- account lockout after repeated failed login.
- RBAC-style admin checks.
- Zod request validation.
- request size limits.
- security headers.
- CORS allowlist.
- internal service token header.
- safe error responses.
- no real payment provider.
- webhook signature validation concept.
- no secrets in event payloads.
- no `.env` committed.

Service-to-service security:

- The gateway forwards `x-internal-service-token`.
- Internal services validate that token on private routes.
- Production should use mTLS or a service mesh instead of relying only on a shared token.

CI/CD security:

- secret scanning
- SAST
- dependency audit
- container scanning
- SBOM generation
- image signing hooks
- protected production deployment

## Observability

Every service exposes:

```text
GET /health
GET /live
GET /ready
GET /metrics
```

Every request gets:

```text
x-request-id
x-correlation-id
```

Why this matters:

- In a checkout failure, you can follow one correlation ID across Gateway, Order, Inventory, Payment,
  and Notification logs.
- The shared runtime package gives services consistent logging and metrics behavior.

## Testing

Run all tests:

```bash
npm test
```

Run lint:

```bash
npm run lint
```

Run format check:

```bash
npm run format:check
```

Run focused groups:

```bash
npm run test:unit
npm run test:contract
npm run test:e2e
npm run test:security
```

Current test examples include:

- shared event envelope creation
- idempotency replay behavior
- webhook signature behavior
- gateway auth rejection
- product validation
- cart validation
- inventory validation
- order state machine
- event contract validation
- security middleware behavior

## DevSecOps And CI/CD

GitHub workflows live in:

```text
.github/workflows
```

Workflows:

- `ci-monorepo.yml`: install, lint, format check, package tests.
- `service-ci.yml`: per-service CI strategy.
- `contract-tests.yml`: API/event contract checks.
- `security.yml`: audit, CodeQL, Semgrep, Gitleaks.
- `docker-build.yml`: per-service Docker build, Trivy scan, SBOM, signing hook.
- `staging-deploy.yml`: staging deployment placeholder and smoke tests.
- `production-deploy.yml`: production deployment with approval concept.
- `rollback.yml`: manual rollback workflow.

Security gates documented:

- secret finding blocks merge
- critical SAST issue blocks merge
- critical dependency vulnerability blocks merge
- critical container vulnerability blocks deployment
- contract failure blocks deployment
- smoke test failure blocks deployment
- production requires approval

## Deployment And Rollback

Deployment concept:

1. Detect changed services.
2. Build changed service images.
3. Run tests.
4. Scan images.
5. Generate SBOMs.
6. Sign images when credentials exist.
7. Deploy to staging.
8. Run smoke tests.
9. Promote to production with approval.

Rollback concept:

```text
service_name + image_tag + environment
```

Rollback one service at a time, then verify:

```bash
curl http://localhost:8080/health
curl http://localhost:8080/ready
```

## Common Troubleshooting

### Port 27017 already allocated

This means local MongoDB is already using the default Mongo port.

This project maps Docker MongoDB to host port `27018` by default. If needed:

```bash
MONGODB_HOST_PORT=27019 npm run docker:up
```

### Port 6379 already allocated

Redis is already running locally.

This project maps Docker Redis to host port `6380` by default. If needed:

```bash
REDIS_HOST_PORT=6381 npm run docker:up
```

### Port 5173 already allocated

The web UI port is busy.

```bash
WEB_HOST_PORT=5174 npm run docker:up
```

### UI cannot call API

Check gateway:

```bash
curl http://localhost:8080/health
```

Check UI environment:

```text
apps/web/.env.example
VITE_API_BASE_URL=http://localhost:8080
```

### Admin actions fail with Forbidden

Your token probably does not include `admin`.

For local development, reset data and register the first user again:

```bash
npm run docker:down
docker volume prune
npm run docker:up
```

Then register through the UI.

### Lint sees generated web files

Generated output is ignored:

```text
apps/web/dist/**
```

If you still see lint errors from `dist`, delete the generated folder:

```bash
rm -rf apps/web/dist
```

### Docker stack feels stale

Rebuild:

```bash
npm run docker:down
npm run docker:up
```

For a deeper reset:

```bash
npm run docker:down
docker volume prune
npm run docker:up
```

## How To Keep Working On This Project

### Normal Git Flow

Clone on another machine:

```bash
git clone git@github.com:vamsi1234567890/ecommerce-microservices-devsecops.git
cd ecommerce-microservices-devsecops
npm install
```

Create a branch:

```bash
git checkout -b feature/my-change
```

Make changes, then verify:

```bash
npm test
npm run lint
npm run build:web
```

Commit:

```bash
git add -A
git commit -m "Describe my change"
```

Push:

```bash
git push -u origin feature/my-change
```

Open PR:

```bash
gh pr create --fill
```

### If You Work Directly On Main

For solo learning projects, you may choose to work directly on `main`:

```bash
git checkout main
git pull
# edit files
npm test
npm run lint
git add -A
git commit -m "Update project"
git push
```

Branches are cleaner, but direct `main` commits are common while learning.

### Where To Add Features

Add a new backend route:

1. Add validation in `services/<service>/src/validations`.
2. Add controller logic in `services/<service>/src/controllers`.
3. Add model/repository code if needed.
4. Add route in `services/<service>/src/routes`.
5. Expose route through `apps/api-gateway/src/routes/index.js` if public.
6. Add tests.
7. Update OpenAPI docs.
8. Update README if it changes user workflow.

Add a new UI feature:

1. Edit `apps/web/src/main.jsx`.
2. Add styling in `apps/web/src/styles/app.css`.
3. Call the API Gateway, not internal services.
4. Run `npm run build:web`.
5. Test through `http://localhost:5173`.

Add a new event:

1. Add event type in `packages/contracts/src/events/index.js`.
2. Add payload schema.
3. Add producer code.
4. Add consumer code.
5. Add idempotency handling.
6. Add event catalog docs.
7. Add tests.

## Portfolio Talking Points

Use these when explaining the project:

- This is a monorepo, but services are independently runnable and testable.
- Each service owns its own MongoDB database.
- The API Gateway handles public routing, JWT checks, correlation IDs, and safe downstream errors.
- Cart stores price snapshots but Order recalculates prices server-side during checkout.
- Inventory prevents overselling with atomic reservation updates.
- Checkout uses a Saga because one transaction cannot span multiple services.
- Order and Payment use the outbox pattern so important events are not lost.
- Idempotency protects duplicate checkout/payment operations.
- Payment is a mock provider by design, avoiding real payment risk.
- Notification is async and event-driven so checkout is not blocked by notification delivery.
- DevSecOps is included through CI, security scanning, SBOMs, image signing hooks, and deployment gates.
- The React UI is an operations console for demonstrating the complete platform.

## Detailed Docs

More focused documentation:

- [Architecture](docs/architecture.md)
- [System Design](docs/system-design.md)
- [Service Boundaries](docs/service-boundaries.md)
- [API Gateway](docs/api-gateway.md)
- [Event Catalog](docs/event-catalog.md)
- [Checkout Saga](docs/saga-checkout.md)
- [Outbox Pattern](docs/outbox-pattern.md)
- [Database Per Service](docs/database-per-service.md)
- [DevSecOps](docs/devsecops.md)
- [CI/CD](docs/ci-cd.md)
- [Threat Model](docs/threat-model.md)
- [Observability](docs/observability.md)
- [Deployment](docs/deployment.md)
- [Rollback](docs/rollback.md)
- [ADRs](docs/adr)
