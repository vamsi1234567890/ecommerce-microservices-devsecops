# Architecture

The system uses an API Gateway plus independently deployable services. Public traffic enters through
the gateway. Internal service calls use REST with `x-internal-service-token`, `x-request-id`, and
`x-correlation-id`. Domain events are published through BullMQ-backed Redis queues.

```mermaid
flowchart TD
  Gateway --> Auth
  Gateway --> Product
  Gateway --> Cart
  Gateway --> Order
  Gateway --> Payment
  Order --> Inventory
  Order --> Broker[(Redis)]
  Payment --> Broker
  Broker --> Notification
```

Production should replace shared internal tokens with mTLS or a service mesh.
