# Outbox Pattern

Order and Payment write domain state and an outbox record before publishing. The publisher job scans
pending events, publishes to Redis/BullMQ, marks published events, and retries failures. Permanent
failures remain with `status=failed`, `attempts`, and `lastError` for operations review.

In production, use MongoDB transactions where collections share the same replica set session.
