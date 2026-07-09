# ADR 0001: Use Microservices

Status: Draft

The platform uses microservices to make service boundaries, independent data ownership, and
per-service delivery explicit. This increases operational complexity, so later phases add gateway,
observability, contract tests, Docker Compose, and CI/CD automation to keep that complexity visible
and testable.
