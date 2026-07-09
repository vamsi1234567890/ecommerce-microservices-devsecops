# Rollback

Rollback is per service. Select `service_name`, `image_tag`, and environment in the rollback
workflow. Deploy the previous image, check `/ready`, run gateway smoke tests, and record the rollback
result in the incident or release notes.
