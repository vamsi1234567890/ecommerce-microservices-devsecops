# Event Catalog

All events use the shared envelope in `packages/contracts`.

| Event | Producer | Consumers | Retry | Idempotency |
| --- | --- | --- | --- | --- |
| USER_REGISTERED | Auth | Notification | Queue retry | eventId |
| PRODUCT_CREATED | Product | Search/Notification future | Queue retry | eventId |
| PRODUCT_UPDATED | Product | Search/Cache future | Queue retry | eventId |
| CART_CHECKED_OUT | Cart | Order future | Queue retry | eventId |
| ORDER_CREATED | Order | Notification | Outbox retry | eventId |
| ORDER_PENDING_PAYMENT | Order | Notification/future | Outbox retry | eventId |
| INVENTORY_RESERVED | Inventory | Order/Notification | Queue retry | eventId |
| INVENTORY_RESERVATION_FAILED | Inventory | Order | Queue retry | eventId |
| INVENTORY_RELEASED | Inventory | Order/Notification | Queue retry | eventId |
| INVENTORY_DEDUCTED | Inventory | Order | Queue retry | eventId |
| LOW_STOCK_DETECTED | Inventory | Notification | Queue retry | eventId |
| PAYMENT_CREATED | Payment | Order/Notification | Outbox retry | eventId |
| PAYMENT_SUCCEEDED | Payment | Order, Notification | Outbox retry | eventId |
| PAYMENT_FAILED | Payment | Order, Notification | Outbox retry | eventId |
| PAYMENT_REFUNDED | Payment | Order/Notification | Outbox retry | eventId |
| ORDER_CONFIRMED | Order | Notification | Outbox retry | eventId |
| ORDER_FAILED | Order | Notification | Outbox retry | eventId |
| ORDER_CANCELLED | Order | Notification | Outbox retry | eventId |
| NOTIFICATION_REQUESTED | Notification | Notification | Queue retry | eventId |
| NOTIFICATION_SENT | Notification | Audit future | Queue retry | eventId |
| NOTIFICATION_FAILED | Notification | Audit future | Queue retry | eventId |
