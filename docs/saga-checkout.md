# Checkout Saga

```mermaid
sequenceDiagram
  participant C as Client
  participant G as Gateway
  participant O as Order
  participant Cart
  participant Product
  participant Inv as Inventory
  participant Pay as Payment
  participant N as Notification
  C->>G: POST /api/v1/orders
  G->>O: POST /orders
  O->>Cart: GET /cart
  O->>Product: Recalculate prices
  O->>O: Create pending order
  O->>Inv: Reserve stock
  O->>Pay: Create mock payment
  Pay-->>O: PAYMENT_SUCCEEDED event
  O->>Inv: Deduct reserved stock
  O-->>N: ORDER_CONFIRMED event
```

Inventory failure marks the order failed and publishes `ORDER_FAILED`. Payment failure marks the
order failed, releases inventory, and publishes `ORDER_FAILED`. Duplicate webhooks are skipped by
stored provider event IDs. Duplicate order requests replay the original idempotent response.
