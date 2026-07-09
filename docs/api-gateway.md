# API Gateway

The gateway is the public entry point. It verifies JWTs for protected routes, enforces global rate
limits, applies security headers, creates correlation IDs, forwards request IDs to downstream
services, adds an internal service token, and converts downstream failures into safe responses.

Business logic stays inside services.
