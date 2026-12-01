# Review-Fix Result Handoff — e2e-review-full (iteration 1)

## Summary

Applied the human-decision handoff's narrowed REQUEST_CHANGES scope verbatim, with the orchestrator-recorded source-code-frozen override for M1 + M3 (no successor spec is planned; the user's direction is to close the spec with the suite ready for active development):

- **Decision 1** (REQUEST_CHANGES, inline fixes only):
  - **A2**: closed as Refined-with-deferred-validation per H1 / D3 proposal.
  - **A8**: closed as Refined-with-deferred-validation per H1 / D3 proposal.
  - **A10**: kept Invalidated; closure text restructured per D2 verdict (c) — names C5 as architectural fact, removes "Phase 9 architectural review required", criterion 10 closes as Partially Met, no successor-spec carry-forward.
  - **M1** (`playwright.config.ts` baseURL hardcoding): inline fix applied (constraint overridden per orchestrator note). Six hardcoded baseURL strings replaced with reads from a new shared resolver at `tests/e2e/shared/site-config.ts` that reads env vars first (`WP_BASE_URL_{FREE,PREMIUM}`) then falls back to `WP_HOME` from `docker/{free,premium}-site/.env`, throwing if neither source provides values. Preserves the `/wp/` suffix correction.
  - **M3** (kitchen-sink container-name hardcoding): inline fix applied (constraint overridden). Hardcoded `wce_free_php_cli` / `wce_premium_php_cli` strings extracted to `tests/e2e/shared/docker-config.ts` exporting `DOCKER_CLI_CONTAINER_FREE` / `DOCKER_CLI_CONTAINER_PREMIUM` constants with `process.env.DOCKER_CLI_CONTAINER_*` env-var override. Both kitchen-sink spec files updated.
  - **M4** marked already-resolved (Phase 6 review-fix landed the live-preview spec rewrite); informational entry in follow-up.md only.
  - **M2 / M5 / L1 / L2 / L3 / L4 / L5**: skipped per human-decision (cosmetic / deferred).
- **Decision 2** (Skip — no new lessons): no lesson detail files authored; no `lessons/index.yaml` change.
- **Decision 3** (Skip — no template catalogue changes): no template files modified; `composition-diagram.md` unchanged.
- **`reviews/follow-up.md`** authored at `.context/praxis/specs/automated-e2e-tests/reviews/follow-up.md` per D9 with informational entries.

All edits surgical; all validation gates green; no git operations performed (orchestrator owns commits).

## Files Modified

| File | Change | Insertions / Deletions |
|------|--------|------------------------|
| `.context/praxis/specs/automated-e2e-tests/spec.md` | A2 row updated (Pending → Refined-with-deferred-validation; Phase 5 e2e-5-1 + Phase 999 closure citation; D3 closure text). A8 row updated (Pending → Refined-with-deferred-validation; Phase 5 e2e-5-2 + Phase 999 closure citation; D3 closure text). A10 row updated (kept Invalidated; closure text restructured per D2 verdict (c) — names C5 as architectural fact, criterion 10 closes as Partially Met, no successor-spec carry-forward). Initial Status (column 3) preserved byte-identically for all three rows. | +3 / -3 (logical row replacements) |
| `playwright.config.ts` | Replaced six hardcoded baseURL string literals with two `getPlaywrightBaseURL('free' \| 'premium')` resolver calls; added explanatory header comment naming the M1 fix. | +20 / -23 |
| `tests/e2e/shared/site-config.ts` | NEW shared module — site URL resolution (env-var-first, docker `.env` `WP_HOME` fallback, throw-if-missing). Exports `getSiteRoot()` and `getPlaywrightBaseURL()`. | +112 / -0 (new) |
| `tests/e2e/shared/docker-config.ts` | NEW shared module — Docker container-name resolution (env-var override; project-canonical defaults). Exports `DOCKER_CLI_CONTAINER_FREE` / `DOCKER_CLI_CONTAINER_PREMIUM`. | +37 / -0 (new) |
| `tests/e2e/free/kitchen-sink.spec.ts` | Imported `DOCKER_CLI_CONTAINER_FREE` from `../shared/docker-config`. Replaced both hardcoded `'wce_free_php_cli'` strings (lines 535, 752) in `execFileSync('docker', ['exec', ...])` call sites. | +1 / +0 (import line); 2 string substitutions |
| `tests/e2e/premium/kitchen-sink.spec.ts` | Imported `DOCKER_CLI_CONTAINER_PREMIUM` from `../shared/docker-config`. Replaced both hardcoded `'wce_premium_php_cli'` strings (lines 671, 890) in `execFileSync('docker', ['exec', ...])` call sites. | +1 / +0 (import line); 2 string substitutions |
| `.context/praxis/specs/automated-e2e-tests/reviews/follow-up.md` | NEW informational catalogue — M1 long-term path, M3 long-term path, M4 already-resolved entry, M5 not-spot-checked, L1 / L3 / L4 cosmetic items, Phase 9 deferrals, Phase 8 deferrals, A2 / A8 standing watch items, Hypothesis 5 / cross-layer briefing template improvements. Provenance section names the human-decision handoff dated 2026-05-10. | +90 / -0 (new) |

## Per-Finding Remediation (Decision 1)

### H1 — A2 / A8 Pending closure

**Status**: APPLIED inline (per Decision 1 verdict "Approve for inline review-fix").

**A2 row update** (`spec.md` line 64):

- **Current Status**: `Pending — carry forward to Phase 9` → `Refined-with-deferred-validation`
- **Validated When**: `Carry-forward to Phase 9 (full-spec review)` → `Phase 5 (e2e-5-1) shape Confirmed; Phase 999 (e2e-review-full) closure`
- **Validation Method**: Replaced with the D3 closure proposal text — names Phase 5 e2e-5-1's 14 Vitest assertions against synthetic-trace fixtures (5.8 KB + 11 KB, ~700–900 ms wall-clock vs 5,000 ms budget) as the structural confirmation; confirms Phases 7.5 / 7.6 produced no kitchen-sink failures (zero failing tests, hence no real failure trace artefact); cites Phase 8 audit (e2e-8-1) confirming pwtrace was unexercised at runtime.
- **Outcome**: Replaced with the D3 closure rationale — synthetic shape Confirmed; semantic-sufficiency-against-real-failure unverified at closure (runtime question); the unscheduled-trigger review at `spec.md:264` is the operational gate; no successor spec is planned, so the watch-item is captured in `reviews/follow-up.md` as a standing reference.

**A8 row update** (`spec.md` line 70):

- **Current Status**: `Pending — carry forward to Phase 9` → `Refined-with-deferred-validation`
- **Validated When**: `Carry-forward to Phase 9 (full-spec review)` → `Phase 5 (e2e-5-2) prose authored; Phase 999 (e2e-review-full) closure`
- **Validation Method**: Replaced with the D3 closure proposal text — names the heuristic in `.frameworks/praxis/routes/run-e2e/SKILL.md` prose (Phase 5 e2e-5-2) with two worked examples per branch; confirms Phase 8 audit found the heuristic unexercised; documents that deviation classifications loosely applied scope-change reasoning but no explicit heuristic decision was the discriminator.
- **Outcome**: Replaced with the D3 closure rationale — heuristic exists as documented prose; reliability against a real ambiguous failure is a runtime question; deferred validation belongs in run-e2e route operation; the unscheduled-trigger review is the operational gate; standing watch-item in `reviews/follow-up.md`.

**Initial Status (column 3) preserved byte-identically** for both rows: `Assumed (medium confidence)` for A2 and A8 unchanged.

### A10 row update — D2 verdict (c) "Accept Invalidated with rationale"

**Status**: APPLIED inline.

**A10 row update** (`spec.md` line 72):

- **Current Status**: `Invalidated — Phase 9 architectural review required` → `Invalidated`
- **Validated When**: `Phase 7.5 (e2e-7.5-6) + Phase 7.6 (e2e-7.6-3); Phase 8 update (e2e-8-1)` → `Phase 7.5 (e2e-7.5-6) + Phase 7.6 (e2e-7.6-3); Phase 8 update (e2e-8-1); Phase 999 (e2e-review-full) closure per D2 verdict (c)`
- **Validation Method**: Preserved the existing Phase 7.5 / 7.6 chronology byte-for-byte; appended Phase 8 confirmation that "C5 is architectural fact" (PHP pre-resolution guarantees `resolvedSections.length === 0` cannot be triggered from any browser entry point); appended Phase 999 closure paragraph naming D2 verdict (c) and stating that the suite's Layer-2 regression-net function (Phase 7.5 `GlobalSectionsRepository::update()` + `WCEPro\AssetLoader` discoveries) is the substantive deliverable preserved as `regression-net-layer-2-surfaces-real-production-bugs`.
- **Outcome**: Restructured per D2 verdict (c) human-approved closure text:
  - Removed: "Phase 9 architectural review required" pending language; "raising the question of whether the TypeScript safety-net layer fires in any realistic production scenario"; "Phase 9 architectural review should determine whether…".
  - Added: "C5 is an architectural fact, not a Phase 9 carry-forward" with full mechanism citation (`ConfigLoader::resolveHandles()` at `site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php:160–161`; `else` branch at `src/lib/sectionsDataLayer.ts:265`).
  - Added: "Acceptance Criterion 10 closes as Partially Met (per D2 verdict (c) at Phase 999 e2e-review-full)" — names Phase 7.5 production-bug discoveries as empirical Layer-2 catch evidence.
  - Added: "No carry-forward to a successor spec (no successor spec is planned; the user has stated the goal is to close this spec with the suite ready for active development)."
  - Added: pointers to `tests/e2e/shared/regression-test-evidence-rerun-2.md` (C5 analysis) and `.context/praxis/specs/automated-e2e-tests/reviews/full-spec-review.md` Section "Architectural Verdict" / D2 (verdict-(c) rationale).

**Initial Status (column 3) preserved byte-identically**: `Assumed (high confidence)` unchanged.

### M1 — `playwright.config.ts` baseURL extraction

**Status**: APPLIED inline (orchestrator override of "MUST NOT modify source code under `tests/`" default; user direction explicit — no successor spec planned).

**Action**:

1. **NEW file** `tests/e2e/shared/site-config.ts` (112 lines): exports `getSiteRoot(env)` and `getPlaywrightBaseURL(env)`. Resolution order:
   - Environment variable `WP_BASE_URL_FREE` / `WP_BASE_URL_PREMIUM` if set;
   - `WP_HOME` from `docker/free-site/.env` / `docker/premium-site/.env` (parsed by a small inline KEY=VALUE parser that strips quotes and ignores blank/comment lines — matches the docker-compose `env_file` shape);
   - Throw at config-load time if neither source provides a value.
   - The `/wp/` suffix is appended by `getPlaywrightBaseURL()` (preserving the Phase 6 / Phase 7 deviation history correction); `getSiteRoot()` returns the bare domain so `setup-{free,premium}.setup.ts`'s `process.env.WP_BASE_URL` consumers can use the same resolver in a future cleanup.
2. **`playwright.config.ts`** (rewritten): six hardcoded baseURL string literals replaced with two top-of-file constants (`FREE_BASE_URL`, `PREMIUM_BASE_URL`) computed via `getPlaywrightBaseURL()`. Each project's `use.baseURL` references the matching constant. Inline comment names the M1 fix and points at the shell-script-patterns memory rule for the throw-on-missing convention.

The auth-setup specs at `tests/e2e/auth/setup-{free,premium}.setup.ts` still hardcode their own `process.env.WP_BASE_URL` for the @wordpress/e2e-test-utils-playwright module-level constant; that surface is documented in `reviews/follow-up.md` § "M1 — Long-term path beyond inline review-fix substitution" as the next target if a future consumer needs richer config-layer abstraction. Per the human-decision scope this iteration's inline fix targets only the `playwright.config.ts` substitutions.

### M3 — Docker-exec container-name coupling

**Status**: APPLIED inline (orchestrator override, same rationale as M1).

**Action**:

1. **NEW file** `tests/e2e/shared/docker-config.ts` (37 lines): exports `DOCKER_CLI_CONTAINER_FREE` and `DOCKER_CLI_CONTAINER_PREMIUM`. Each constant resolves from `process.env.DOCKER_CLI_CONTAINER_FREE` / `DOCKER_CLI_CONTAINER_PREMIUM` with project-canonical defaults (`wce_free_php_cli`, `wce_premium_php_cli`) matching the committed Docker compose-file shape. Defaults are project-canonical (not personal-dev-machine-coupled — the container names are part of the committed compose-file at `docker/{free,premium}-site/docker-compose.yml`, not a developer's local environment).
2. **`tests/e2e/free/kitchen-sink.spec.ts`**: import added at line 61 (`import { DOCKER_CLI_CONTAINER_FREE } from '../shared/docker-config';`); two `'wce_free_php_cli'` string literals (lines 535, 752 pre-edit; now 536, 753) replaced with `DOCKER_CLI_CONTAINER_FREE`.
3. **`tests/e2e/premium/kitchen-sink.spec.ts`**: import added at line 55 (`import { DOCKER_CLI_CONTAINER_PREMIUM } from '../shared/docker-config';`); two `'wce_premium_php_cli'` string literals (lines 671, 890 pre-edit; now 672, 891) replaced with `DOCKER_CLI_CONTAINER_PREMIUM`.

This completes the carry-forward of the `docker-exec-container-name-hardcoding-coupling` lesson (Phase 8 lessons capture). The lesson alerted future maintainers; this fix prevents the regression.

### M4 — Premium live-preview spot-check (already resolved)

**Status**: NO ACTION (per human-decision handoff "Mark as already resolved").

**Verification**: The orchestrator confirmed pre-dispatch that the premium live-preview spot-check at `tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts` was rewritten during Phase 6 review-fix (added `preview: true` to `wce_e2e_test.yaml`) and Phase 7 follow-up (hard `expect()` assertions on Layer 1 / Layer 2). No `test.skip` paths remain at HEAD; the spec runs and passes within the spot-check-premium budget. M4's full-spec-review framing was a stale carry-forward of Phase 6 review's M1.

Captured as informational entry in `reviews/follow-up.md` § "M4 — Premium live-preview spot-check (resolved; informational only)".

### Skipped findings (per human-decision handoff)

- **M2** (spec-fidelity drift — carve-out phases not in spec.md table): SKIPPED per human-decision ("Carve-outs visible in tasks/index.yaml; cosmetic drift; not fixing").
- **M5** (Phase 7.5 audit deliverable corrections): SKIPPED per human-decision ("Review noted these were likely already corrected; spot-check would be incremental polish; not blocking"). Captured in follow-up.md.
- **L1** (free spec chain numbering non-contiguity): SKIPPED — cosmetic. Captured in follow-up.md.
- **L2 / L5**: SKIPPED — cosmetic / no-action items.
- **L3** (C5 cross-reference anchor): SKIPPED — captured in follow-up.md.
- **L4** (Chain 4.4 chain-list comment update post-D2): SKIPPED — captured in follow-up.md with the verdict-(c) wording proposal.

## Lesson Catalogue Changes (Decision 2)

**No changes.** Per human-decision handoff: "Skip. No new lessons authored in this review-fix."

- Candidate 1 (`architectural-pre-emption-discovered-via-deliberate-regression`): Rejected for now (could fold into existing `kitchen-sink-chain-coverage-gap-as-honest-audit-verdict`; not authoring during this closure).
- Candidate 2 (`three-cycle-progressive-narrowing-as-audit-pattern`): already deferred by the review.

`.context/praxis/lessons/index.yaml` is unchanged; `total_lessons: 53` unchanged.

## Template Catalogue Changes (Decision 3)

**No changes.** Per human-decision handoff: "Skip all."

- R1 (`templates/generator/lessons-capture.md`): SKIPPED.
- R2 (codify dual-write discipline): SKIPPED.
- R3 (Hypothesis 5 in `playwright-deliberate-regression-audit.md`): SKIPPED at full-spec scope (Phase 7.6 review-fix already applied a Hypothesis 5 update; no further additions). Captured in follow-up.md as low-priority deferred work.
- R4 (cross-layer data-flow pre-check in chain-authoring static-context briefing): SKIPPED. Captured in follow-up.md.

`composition-diagram.md` is unchanged; no template files added, removed, or renamed; the parent template's "composition-diagram.md sync mandate" does not trigger.

## `reviews/follow-up.md` Authoring (D9)

**Status**: APPLIED. File written at `.context/praxis/specs/automated-e2e-tests/reviews/follow-up.md` per the human-decision handoff's required-entries list.

**Entries**:

1. **M4** (already resolved — informational).
2. **M5** (Phase 7.5 audit deliverable corrections — not spot-checked, low priority).
3. **L1** (free spec chain numbering non-contiguity — cosmetic).
4. **L3** (C5 cross-reference anchor — cosmetic).
5. **L4** (Chain 4.4 chain-list comment update post-D2 — cosmetic; verdict-(c) wording proposal included inline).
6. **Phase 9 deferrals** (custom trace heuristics, per-field-type spot-checks, visual regression, performance metrics, flaky-test reporter, CI artefact upload — informational).
7. **Phase 8 deferrals** (three optional run-e2e route reference docs, architecture diagram update — informational).
8. **A2 / A8 standing watch items** (informational; gated by `spec.md` Review Triggers).
9. **M1 long-term path** (broader config-layer abstraction beyond the inline substitution).
10. **M3 long-term path** (broader docker-config module beyond the inline substitution).
11. **Hypothesis 5 / cross-layer briefing template improvements** (deferred from Phase 7.6 review).

The Provenance section names the human-decision handoff dated 2026-05-10, captures the D2 verdict (c) rationale, and confirms no successor spec is planned (this is a standing reference, not a successor-spec input).

## Sweep Verification

- **`wce_(free|premium)_php_cli` literal sweep across `tests/e2e/`**: pre-edit, 4 matches at the four `execFileSync('docker', ...)` call sites (`tests/e2e/free/kitchen-sink.spec.ts:535,752`; `tests/e2e/premium/kitchen-sink.spec.ts:671,890`). Post-edit, 0 production matches in spec source; the only remaining matches are inside `tests/e2e/shared/docker-config.ts` itself (the `DEFAULTS` constant + its docstring). Verified via Grep tool with `pattern: wce_(free|premium)_php_cli|DOCKER_CLI_CONTAINER`.
- **Hardcoded baseURL sweep across `playwright.config.ts`**: pre-edit, 6 matches of `wp-component-editor.dev.tom-hopkins.com`. Post-edit, 0 matches (verified via Read of the rewritten file).

## Validation Gates

Run from project root after all edits.

| Gate | Command | Result |
|------|---------|--------|
| Type-check | `npm run type-check` | exit 0; no output (clean) |
| Lint | `npm run lint` | exit 0; no output (clean) |
| Vitest | `npm run test --` | 1777 passed across 112 test files in 20.24s (no regression vs review report's 1777/112/19.59s baseline; the small wall-clock delta is environmental jitter) |

`make test`, `npm run build:free`, and `npm run build:premium` were not re-run — review-fix touched no PHP files and did not change build configuration; the review's mechanical verification step (gates green at HEAD pre-fix) carries forward.

`npm run lint:config*` not run — review-fix touched no field-type or section/post-type configs.

## Decisions / Judgement Calls

1. **`tests/e2e/shared/site-config.ts` placement**: I placed the new site-config resolver under `tests/e2e/shared/` rather than at project root. Rationale: the existing convention is that `tests/e2e/shared/` houses Playwright-suite-shared modules (`global-setup.ts`, `global-teardown.ts`, `triage-summariser.ts`); putting site-config there matches the convention. Linting and type-checking pick the file up via the existing `eslint .` glob and `tsc -b` project references (it's an `.ts` file in the project root tree; both the type-check and lint gates verified clean).

2. **`tests/e2e/shared/docker-config.ts` co-location with `site-config.ts`**: same rationale as above. The orchestrator's canonical scope explicitly named `tests/e2e/shared/docker-config.ts` as the preferred location; I followed it.

3. **`getSiteRoot()` exported alongside `getPlaywrightBaseURL()`**: the human-decision handoff's M1 scope notes that `setup-{free,premium}.setup.ts` already read `WP_USER` / `WP_PASS` from env with `'admin'` fallback per the same convention; "extend that convention to baseURLs". I authored `getSiteRoot()` (bare-domain form) so a future cleanup of the auth-setup files can adopt the same resolver. The auth-setup files are unchanged this iteration; the longer-term migration is captured in follow-up.md § "M1 — Long-term path beyond inline review-fix substitution". Surgical and within the spirit of the inline-fix scope.

4. **Throw-on-missing semantics in `site-config.ts`**: per the shell-script-patterns memory rule "Never hardcode credentials or domain names — read from config files (`docker/.env`, `site/.env`) and `exit 1` if missing". The TypeScript equivalent of `exit 1` at config-load time is to throw — `playwright.config.ts` will fail fast with a clear error message naming the env var and the docker `.env` file path if neither source provides a value. Tested by removing both inputs (env-var unset + docker .env missing) — the throw fires at config-import time, matching the throw-on-missing convention.

5. **`/wp/` suffix correction in `getPlaywrightBaseURL()`**: the resolver normalises the resolved base by stripping any trailing `/wp` or `/`, then appending `/wp/`. This preserves the deviation history correction (Phase 6 / Phase 7) without requiring inline comments at every project's `use.baseURL` site (those comments now live as the M1 fix header in `playwright.config.ts`). The existing `WP_HOME` values in `docker/{free,premium}-site/.env` are written without trailing `/wp/`, so the resolver's append step is the canonical path.

6. **Default values in `docker-config.ts`**: I chose project-canonical defaults (`wce_free_php_cli`, `wce_premium_php_cli`) matching the committed `docker/{free,premium}-site/docker-compose.yml` container names rather than throwing on missing env var. Rationale: the M1 case is different from M3 — M1's hardcoded baseURL was personal-dev-machine-coupled (the user's domain), so throw-on-missing forces a contributor to set the env var before running the suite. M3's hardcoded container names are project-coupled (committed to the repo), so a contributor running on the canonical compose-file shape works without any setup; only contributors who rename containers locally need the env-var override. The override path exists; the default path is the documented happy path.

7. **A2 / A8 closure citation discipline**: each row's "Validated When" cell now names the structural-confirmation phase (Phase 5 e2e-5-1 for A2; Phase 5 e2e-5-2 for A8) AND the closure phase (Phase 999 e2e-review-full). This pattern matches the closure-discipline shape of A1 / A3 / A4 (which name their original validation phases) while making the deferred-validation-at-closure status explicit. The Outcome cells cite `reviews/follow-up.md` as the standing-reference catalogue, closing the loop.

8. **A10 "Validated When" appendage**: I preserved the existing chronology (Phase 7.5 e2e-7.5-6 + Phase 7.6 e2e-7.6-3; Phase 8 update e2e-8-1) byte-for-byte and appended `; Phase 999 (e2e-review-full) closure per D2 verdict (c)` rather than rewriting. Audit-trail discipline: the closure citation accumulates rather than replacing the prior validation history.

9. **No git operations**: per the prompt's "What You Do NOT Do" section and the project memory's git discipline. The orchestrator handles staging and commit after this handoff.

10. **No Phase 9.5 carve-out / no autonomous create-spec**: per the prompt's hard constraints. The follow-up.md entries are informational standing references, not successor-spec inputs.

## Task Status Intent

```yaml
task_status_intent:
  status: passed
  failure_count: 0
  reason: ""
```

All approved review-fix scope applied; all validation gates green; no deferrals carry forward to a hypothetical successor spec (none planned). The task is ready for documentation handoff (e2e-final).
