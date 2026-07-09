# DevSecOps

Security shifts left through linting, tests, dependency review, `npm audit`, CodeQL, Semgrep,
Gitleaks, Trivy image scanning, SBOM generation, and optional Cosign signing.

Merge/deploy gates:

- Secret finding blocks merge.
- Critical SAST issue blocks merge.
- Critical dependency vulnerability blocks merge.
- Critical container vulnerability blocks deployment.
- Contract test failure blocks deployment.
- Failed service smoke test blocks deployment.
- Failed checkout E2E blocks production.
- High-risk DAST finding blocks production.
- Missing production approval blocks production.

Supply chain controls include SBOMs per image, signed images, provenance concepts, SLSA alignment,
least-privilege GitHub tokens, protected environments, and audited secrets.
