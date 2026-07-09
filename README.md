# ecommerce-microservices-devsecops

Production-grade e-commerce microservices backend using Node.js, Express, MongoDB, Redis, BullMQ,
Docker, GitHub Actions, Jest, OpenAPI, Saga orchestration, outbox publishing, idempotency, and
DevSecOps gates.

## Architecture

```mermaid
flowchart LR
  Client --> Gateway[API Gateway]
  Gateway --> Auth[Auth Service]
  Gateway --> Product[Product Service]
  Gateway --> Cart[Cart Service]
  Gateway --> Order[Order Service]
  Gateway --> Payment[Payment Service]
  Gateway --> Admin[Admin APIs]
  Cart --> Product
  Order --> Cart
  Order --> Product
  Order --> Inventory[Inventory Service]
  Order --> Payment
  Order --> Broker[(Redis BullMQ)]
  Payment --> Broker
  Inventory --> Broker
  Broker --> Notification[Notification Service]
  Auth --> AuthDb[(auth_db)]
  Product --> ProductDb[(product_db)]
  Cart --> CartDb[(cart_db)]
  Inventory --> InventoryDb[(inventory_db)]
  Order --> OrderDb[(order_db)]
  Payment --> PaymentDb[(payment_db)]
  Notification --> NotificationDb[(notification_db)]
```

## Services

- `apps/api-gateway`: public entry point, JWT verification, rate limiting, correlation IDs, proxying.
- `services/auth-service`: users, bcrypt passwords, JWTs, refresh token rotation, RBAC primitives.
- `services/product-service`: catalog, categories, cache-aside reads, admin CRUD.
- `services/cart-service`: user carts and price snapshots verified through Product Service.
- `services/inventory-service`: stock, atomic reservations, release, deduct, inventory logs.
- `services/order-service`: checkout Saga, order state machine, idempotency, outbox, payment events.
- `services/payment-service`: mock payments, webhook signature validation, refunds, audit logs, outbox.
- `services/notification-service`: async event consumer, notification jobs, dead-letter records.

## Local Setup

```bash
npm install
npm test
npm run docker:up
```

The gateway runs on `http://localhost:8080`. Each service has its own `.env.example`; copy values
to real environment variables or secret managers in deployed environments. Do not commit `.env`.

The web console runs on `http://localhost:5173` when started through Docker Compose or:

```bash
npm run dev:web
```

For local bootstrap, the first registered user receives `admin` and `customer` roles when
`FIRST_USER_ADMIN=true` in the Auth Service environment. Use that first session to access the admin
panels for catalog, inventory, orders, payments, users, and notifications.

## Docker Compose

`infra/docker-compose.yml` starts the gateway, all services, MongoDB, and Redis. A single local
MongoDB container is used, but each service connects to a separate database name: `auth_db`,
`product_db`, `cart_db`, `inventory_db`, `order_db`, `payment_db`, and `notification_db`.

The same Compose stack also starts `apps/web`, a React operational console for registration/login,
catalog browsing, cart management, inventory updates, checkout Saga testing, mock payment actions,
admin reads, gateway health, and metrics.

## API Docs

Each service owns an `openapi.yaml`. The gateway exposes docs at `/docs` and forwards public routes
under `/api/v1`.

## Event Catalog

Events are versioned in `packages/contracts`. Every event includes `eventId`, `eventType`,
`version`, `correlationId`, `causationId`, `occurredAt`, `producer`, and `data`.

## Checkout Saga

Order Service orchestrates checkout: read cart, recalculate prices, create order, reserve inventory,
create mock payment, consume payment result, deduct or release inventory, and publish order outcome
events through outbox.

## DevSecOps

GitHub Actions include monorepo CI, per-service CI, contract tests, security scans, Docker build,
container scanning, SBOM generation, image signing hook, staging deploy, production deploy, and
rollback. See `docs/devsecops.md` and `docs/ci-cd.md`.

## Testing Strategy

Unit tests cover validators, utilities, state machines, idempotency, and event contracts.
Integration tests are designed for service APIs, MongoDB, Redis queues, and outbox publishers.
Contract and E2E folders capture cross-service checkout and gateway-to-service expectations.

## Deployment and Rollback

Deployment docs describe staging and production promotion with signed images and smoke tests.
Rollback is per service by selecting a previous image tag and verifying health through the gateway.

## Observability

Every service exposes `/health`, `/live`, `/ready`, and `/metrics`, logs structured JSON with service
name and correlation IDs, and propagates `x-request-id` and `x-correlation-id` across REST/events.

## Portfolio Value

This project demonstrates real distributed-system trade-offs: database-per-service ownership,
REST plus async events, Saga compensation, outbox publishing, idempotency, event validation,
secure defaults, CI/CD gates, SBOMs, image signing, and documented failure handling.
