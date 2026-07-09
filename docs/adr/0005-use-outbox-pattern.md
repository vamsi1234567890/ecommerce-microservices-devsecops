# ADR 0005: Use Outbox Pattern

Status: Accepted

Order and Payment events are important enough that state changes and publish intent must be stored
together before asynchronous publication.
