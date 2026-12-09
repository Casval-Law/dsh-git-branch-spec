# Security Policy

## Reporting a vulnerability
Please do **not** open public issues for security problems. Instead, report them
privately to the maintainers (e.g. via a GitHub security advisory once a remote
exists, or by direct contact). Include steps to reproduce and affected versions.

## Scope
This plugin runs a local Rust sidecar that executes `git` and reads/writes a
repository. It performs no telemetry and makes no forge/network API calls for its
local branch-model operations. The panel and agent tool call a **local** HTTP route
(GET, query params), intended for the local desktop single-user context; point it
only at trusted repositories on a trusted machine.

## Supported versions
Pre-release (unpublished). Security fixes target `main`.
