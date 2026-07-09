# Threat Model

## Spoofing

JWT verification protects user identity. Internal service tokens protect private APIs; production
should use mTLS/service mesh.

## Tampering

Webhook signatures, idempotency hashes, validation, and server-side price calculation reduce request
tampering risk.

## Repudiation

Audit logs, request IDs, correlation IDs, payment logs, and inventory logs support investigations.

## Information Disclosure

Secrets and tokens are redacted from logs. Services return safe errors and avoid secrets in events.

## Denial of Service

Rate limits, request size limits, queue retry limits, and health checks reduce blast radius.

## Elevation of Privilege

RBAC protects admin APIs. CI/CD uses least privilege and protected environments.

Covered components: API Gateway, Auth, Payment, Inventory, event broker, CI/CD, Docker images,
GitHub secrets, and service-to-service communication.
