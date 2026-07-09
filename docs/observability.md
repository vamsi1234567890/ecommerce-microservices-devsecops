# Observability

Every service exposes `/health`, `/live`, `/ready`, and `/metrics`. Logs are structured JSON with
service name, request ID, correlation ID, method, path, status, and duration. Metrics include request
counts and errors; queue metrics are ready to extend in workers.

OpenTelemetry can be added at the shared runtime boundary so all services get traces consistently.
To debug checkout, search logs by correlation ID across Gateway, Order, Cart, Product, Inventory,
Payment, and Notification.
