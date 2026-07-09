# CI/CD

Monorepo CI installs dependencies, lints, checks formatting, and tests shared packages and contracts.
Service CI runs per-service lint and tests. Contract tests validate shared event/API contracts before
deployment. Docker build workflow builds, scans, emits SBOMs, and signs images when Cosign secrets
exist. Staging deploy runs smoke tests and optional DAST. Production deploy requires environment
approval and release tags or manual dispatch.
