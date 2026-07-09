# Service Boundaries

Auth owns users, refresh tokens, login attempts, roles, reset and verification tokens.
Product owns products, categories, brands, and image metadata.
Cart owns carts and cart items.
Inventory owns stock, reservations, and inventory logs.
Order owns orders, order events, outbox events, and order idempotency keys.
Payment owns payments, webhook events, refunds, idempotency keys, and audit logs.
Notification owns notification jobs, templates, and dead letters.

No service directly reads another service database. Data crosses boundaries only through REST APIs or
events.
