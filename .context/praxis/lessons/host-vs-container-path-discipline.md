# Host-vs-container path discipline

**What we learned**: When a path-carrying environment variable crosses a Docker container boundary, the path string MUST be valid in the receiving filesystem context — not the sending one. A host-side absolute path like `/data/projects/foo/tests/e2e/fixtures` is meaningless inside the container; the container sees only its own mount tree, e.g. `/var/www/e2e-fixtures`. Verifying that the env var arrives (the propagation layer) is necessary but not sufficient — the value carried by the env var must also resolve in the container's filesystem. The two failure modes are distinct: an unset var produces an empty `getenv()` result; a host-path-shaped value produces an `is_dir() === false` or `file_put_contents() === false` failure with no propagation diagnostic.

**Origin story**: automated-e2e-tests Phase 6 (e2e-6-1) iter-2 → iter-3. The `WCE_E2E_FIXTURES_PATH` env var propagated cleanly through all three layers (runner `process.env` → docker-compose `environment:` → PHP-FPM pool conf `env[]`) but the path string was the host-side `tests/e2e/fixtures` resolved against the runner's `process.cwd()` — a path that does not exist inside the PHP-FPM container. The mu-plugin's filter override ran, received the env var, attempted `file_put_contents()` against the host-shaped path, and silently returned `false`. Save handoff appeared healthy at the UI layer (the redirect-and-notice fired); the multi-layer Layer-2 on-disk YAML assertion caught the gap because the file was never written. The fix added a Docker volume mount mapping the host path to a container-canonical path (`/var/www/e2e-fixtures`) and updated the env var to carry the container-side path.

**When it applies**:
- Any test or production code that passes a filesystem path through a Docker boundary via env var, command-line arg, or config file.
- Any time the path-carrying mechanism is the same shape on both sides (e.g., a string env var) but the path-resolution semantics differ (host's `process.cwd()` vs container's `WORKDIR`).
- Any time a propagation-layer audit (`docker exec env | grep VAR`) returns a clean result but a downstream filesystem operation fails — the propagation succeeded; the value's tenant validity did not.

**Counter-examples**:
- Pure-data env vars (`DB_NAME`, `WP_HOME`, feature flags) — the value is opaque to the filesystem and either side can interpret it freely.
- Bind-mount-only configurations where the host and container paths are deliberately identical (e.g., `volumes: - .:/app` with `WORKDIR /app`) — but this is itself a path-discipline decision that should be documented as "host-and-container paths are aligned" rather than relied on implicitly.
- Read-side paths the container generates internally (e.g., `wp-content/uploads`) — no host-side paths cross the boundary.

**Briefing-side container-path verification** (sub-discipline): When a static-context briefing (typically `predecessor-output.md` or a similar handoff-derived briefing) names a container-internal path — for example, citing `/var/www/html/tests/fixtures/migrations/parity-cases.json` as "the fixture's container path" — the briefing-author must **live-verify the path inside the container at briefing-authoring time**, not defer to generator-runtime discovery.

The verification step:

```bash
docker exec <container-name> ls -la <briefed-container-path>
# or, when checking the mount topology more broadly:
docker inspect <container-name> --format '{{json .Mounts}}' | jq .
```

A successful `ls -la` confirms the briefed path resolves to the expected file inside the container. A "no such file or directory" failure is a briefing defect — fix the briefing (correct the path, add a missing mount to `docker-compose.yml`, or reframe the claim) before publishing.

The discipline parallels the **Grep-content anchor live-verification discipline** in `cross-source-schema-parity` (weight 5): same shape (verify the anchor against the live source at authoring time), different anchor type (filesystem path vs verbatim string). Both disciplines convert a runtime cost (generator iterates to diagnose) into a briefing-authoring cost (one shell command per anchor) — the briefing-time cost is bounded; the runtime cost compounds across every generator that consumes the briefing.

**When the verification step is mandatory**:
- Any static-context briefing that quotes a container-internal absolute path (`/var/www/...`, `/app/...`, etc.) as load-bearing for the deliverable.
- Any briefing that asserts a host-path is "bind-mounted at" a specific container location.
- Any briefing that names a container's working directory or environment variable that resolves to a filesystem path.

**When the step is optional**:
- The briefing names only host-side paths and explicitly leaves the container-side resolution to the generator's discovery.
- The container is documented as "not bind-mounted; generator must mount or copy" — the briefing is framing the gap, not asserting a path.

**Docker-activation read-side manifestation (ms-6-1, marketing-site Phase 6, A1 validation)**: every prior application was on the WRITE side of a path crossing (a mu-plugin writing to a host-shaped path that did not exist in the container; a briefing asserting a container path that was not mounted). ms-6-1's A1 validation exercised the same distinction on the READ side of a ZIP round-trip: to confirm both packaged themes render, the generator and evaluator unzipped the kit into the bind-mounted HOST themes directory, then — before `wp theme activate` — confirmed the extracted theme was visible INSIDE the container with `docker exec <container> ls`, rather than assuming the host-side extraction path was reachable from the PHP-FPM/WP process's filesystem view. Checking in-container visibility first is what made the render check load-bearing: a host-path false-pass (extraction succeeds on the host, theme invisible in the container) would otherwise read as a mysterious "theme not found" at activation time with no propagation diagnostic — the exact asymmetric failure signature this lesson names. The host-vs-container boundary is the same; only the direction (read vs write) differs.

**Bind-mount preflight facet (plugin-directory-submission pds-3-1, `scripts/package-free.mjs`)**: when a host script runs a tool inside a container against a host directory, mount a throwaway staging directory (`mkdtempSync`) explicitly at a **container-canonical** path (`-v <staging>:/package`), and pass only container-canonical paths as container arguments (`--working-dir=/package`, the rewritten Composer `dist.url` `/var/www/packages/sek-core`). Before trusting the container step, run a preflight listing that must name a known file (`ls -la /package` must list `composer.json`). If it does not, throw a mount-naming error and never fall back: a missing mount is a topology defect, not a runner failure. Fall back to the alternate runner (`docker run` with the built image, after `docker compose run`) only when the runner itself fails. If both runners fail because the daemon is down, raise one named "Docker is not reachable" error rather than the raw subprocess error (pds-3-review L2). This worked first time on both the compose path and the rehearsed fallback path. Cross-reference: `composer-path-repo-install-follows-the-lock` is the other half of the same Composer step (which input file Composer honours).

**Validation**: Three applications across three phases. Phase 6 of `automated-e2e-tests` (e2e-6-1 iter-2 → iter-3) established the `__DIR__` + realpath() pattern and the "diagnose, don't propagate" stance for host-vs-container path mismatches. Phase 5 of `inactive-fields-and-migrations` (ifm-5-2) re-confirmed the discipline holds when a briefing's container-path anchor is wrong — the generator correctly diagnosed the mount topology, created a deviation record, and applied the pattern cleanly. Phase 6 of `marketing-site` (ms-6-1) applied it on the read side of a ZIP-extract → `docker exec ls` → `wp theme activate` cycle, confirming in-container visibility of a host-extracted theme before activation. The briefing-side verification sub-discipline is added as a preventative companion so future briefings catch the same class of defect at authoring time. Distinct from `docker-runner-env-var-propagation-is-three-layers` (which covers the var arriving at all three layers, not the value being meaningful in the receiving filesystem). Promoted to weight 3 after Phase 5 of `inactive-fields-and-migrations` to reflect two clean applications across two phases with zero regression; weight unchanged at ms-6-review (third clean application). Fourth application (pds-3-1, the bind-mount preflight facet above), weight unchanged at pds-3-review.
