# Human Decision — pds-3-review (Phase 3: Release pipeline)

Recorded by the orchestrator from the main-thread transcript (2026-10-05).

Human responses (verbatim):

> code fix all
> lessons and templates approve

The human did not answer the four Phase-3 sign-off points explicitly. The orchestrator applied the reviewer's read for each (none of which changes code, the allowlist or the wiring beyond what "fix all" already routes) and surfaced them to the human for override.

## Decision 1: Code Findings

decision: REQUEST_CHANGES
scope: fix all — H1, M1, L1, L2, L3, L4, L5 (every severity, including Low)

- H1: add a CLI-side `source-parity` rule to `scripts/check-package.mjs` (kept tracked set via the exported `classifyTrackedPaths` over `git ls-files -- site/web/app/plugins/section-editor-kit`, args-array `execFileAsync`; non-`dist/`, non-`vendor/` file set + bytes equal; `vendor/section-editor-kit/sek-core/src` byte-equal to `packages/sek-core/src`), a pure exported compare function with Vitest cases (missing, extra, changed byte, sek-core drift); update the header subprocess claim, `commands.json` note, `release-pipeline.md`, and document the new co-firing.
- M1: widen `placeholder-urls` scope to every text file outside third-party `vendor/` (same scope as Tier B); add Vitest cases for `starter/*.yml` and `demo-content/*.json` hits; update diagram + `commands.json` note.
- L1: ignore `vite.svg` / `sprites/test-icons.svg` on the fresh-build side only; report them artifact-side as extra (stripped by package:free); split the `check-package.test.ts:587` test.
- L2: wrap the `docker image ls` call in `package-free.mjs` with a named "Docker is not reachable" error; entry point prints `err.message` for named errors.
- L3: reorder `release-pipeline.md` chain (snapshot start → CLASSIFY → BUILD/FDIST → STAGE … → snapshot end) + changelog line; reflect H1/M1 in the rules node and key points.
- L4: flip `[pds-3-1 → pds-3-2]` (`session-016.md:70`) to `(closed: phase-3-review)` with a resolution clause; the new `[pds-3-review → pds-5-2]` note (check-package token exits 1 until pds-6-1; pds-5-2 runs with `--allow-placeholder-urls` and asserts the BYPASSED hit list is exactly `section-editor-kit.php:31`) is emitted in this review's session by the documentation step.
- L5: add `src`, `public`, `build-profiles`, `vite.config.ts`, `package.json`, `package-lock.json` to the packager's status-snapshot paths.

### Sign-off points (orchestrator default = reviewer's read; human may override)

1. **Allowlist contents**: approve as is — all seven entries kept (four PHP Pro-detection guards, the `admin-chrome.css:11` comment unchanged, the two bundle placeholder shapes).
2. **`--allow-placeholder-urls` until pds-6-1**: keep the loud bypass for pds-5-2's loop; pds-5-2 asserts the BYPASSED hit list is exactly `section-editor-kit.php:31` (recorded via L4's new note). No rule-behaviour change.
3. **Release wiring**: keep `package:free` and `check:package` as separate steps sequenced by the Phase 6 runbook. Coordination-note addition (documentation step): add a `release:free` script (package then check, no flag) at pds-6-1 when it can be green — appended to / emitted alongside `[pds-3-2 → pds-6-1]`.
4. **Tier A freshness**: accept the 64-name snapshot. Coordination note (documentation step) to pds-6-2: a runbook step to re-derive pro-minus-free by pds-1-2's method at each release where Pro gained features and review new names into `TIER_A_IDENTIFIERS`.

## Decision 2: Lessons

decision: Approve all (Section 2 Suggested Actions 1–6)

1. New platform lesson `composer-path-repo-install-follows-the-lock` (weight 2), cross-referenced from `host-vs-container-path-discipline` — Approve
2. Sharpen `schema-generation-invariant` with the gitignored-artefact facet; weight 3 → 4 — Approve
3. Sharpen `host-vs-container-path-discipline` with the bind-mount preflight facet — Approve
4. Sharpen `enumerate-then-reconcile-for-completeness-contracts` with the gate-scope facet — Approve
5. No new lessons for the two remaining candidates (routed to templates) — Approve
6. Weights: keep `fixture-isolation-for-round-trip-tests` 5, `handoff-runtime-read` 5, `detector-must-not-contain-its-own-token` 3; raise `subprocess-injection-via-args-array` 3 → 4 — Approve

## Decision 3: Template Catalogue

decision: Approve all (Section 3 Recommendations 1–5)

## Routing

next_step: review-fix
