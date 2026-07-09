# ADR 0003: Use Database Per Service

Status: Accepted

Each service owns its data and exposes it only through APIs or events. This protects autonomy and
prevents hidden runtime coupling.
