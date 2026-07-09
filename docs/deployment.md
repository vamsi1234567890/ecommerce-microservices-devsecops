# Deployment

Build one image per service, scan it, generate an SBOM, sign it, push it to the registry, and deploy
only changed services. Staging receives `develop`; production receives approved release tags.
Secrets must come from the platform secret manager, not files baked into images.
