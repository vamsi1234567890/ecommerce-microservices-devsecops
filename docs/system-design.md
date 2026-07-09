# System Design

## Functional Requirements

Users register, authenticate, browse products, manage carts, check out, simulate payments, and
receive async notifications. Admins manage catalog, inventory, orders, payments, and notifications.

## Non-Functional Requirements

Security, independent deployability, observability, testability, rollback, rate limiting, supply
chain controls, and eventual consistency are first-class requirements.

## Capacity Assumptions

Reads are product-heavy. Checkout volume is lower but higher risk. Product reads can be cached;
inventory reservation must stay strongly consistent for a product stock record.

## Communication Patterns

REST is used for request/response operations that need immediate answers. Events are used for
notifications and order/payment/inventory side effects where eventual consistency is acceptable.

## Consistency

Inventory reservation uses atomic MongoDB updates to prevent negative stock. Saga orchestration uses
compensating actions for payment failure and inventory failure. Outbox publishing avoids losing
important domain events after state changes.

## Scaling Plan

Scale API Gateway and read-heavy services horizontally. Partition queues by event category if needed.
Use MongoDB indexes on identity, product, order, and payment fields. Introduce OpenTelemetry traces
and dashboards before production traffic.

## Failure Scenarios

Inventory failure marks the order failed. Payment failure releases reservations. Duplicate webhooks
are ignored by stored provider event IDs. Duplicate order requests replay idempotent responses.
