# Human Decision Result — e2e-review-full

Recorded against the full-spec review at `.context/praxis/specs/automated-e2e-tests/reviews/full-spec-review.md` (handoff dual: `tasks/e2e-review-full/handoffs/review-result-1.md`).

## Final Recommendation: REQUEST_CHANGES

Inline review-fix scope below. D2 verdict (c) "Accept Invalidated with rationale" approved; criterion 10 closes as Partially Met.

---

## Decision 1: Code Findings

### D2 architectural verdict

**Approved: (c) Accept Invalidated with rationale.** A10 closure text restructured per review's D2 proposal — names C5 as architectural fact, removes "Phase 9 architectural review required" pending note. Criterion 10 closes as Partially Met (Layer 2 production bugs caught per `regression-net-layer-2-surfaces-real-production-bugs` lesson; pa-8.5-2 specifically uncatchable due to PHP pre-resolution).

### Per-row A1–A10 verdicts

- **A2** (`pwtrace` sufficiency): **Approve as proposed** — close as Refined-with-deferred-validation.
- **A8** (scope-change-vs-regression heuristic): **Approve as proposed** — close as Refined-with-deferred-validation.
- **A10** (deliberate-regression catch): **Approve as proposed** per D2(c) — closure text restructured to name C5 as architectural fact.
- A1, A3–A7, A9: skipped silently (already Confirmed; no change proposed).

### C/H/M/L finding decisions

| Finding | Decision | Notes |
|---|---|---|
| H1 (A2/A8 closure) | **Approve for inline review-fix** | Apply A2/A8 row updates per the review's proposed closure text. |
| M1 (hardcoded baseURLs in playwright.config.ts) | **Approve for inline review-fix** (constraint overridden) | The review-fix prompt's "MUST NOT modify source code" default assumes a successor spec will pick up code-change work. The human stated explicitly that no successor spec is planned — the goal is to close the spec with the suite ready for active development. The default is overridden by direct human direction. Inline scope: extract baseURLs to read from a config layer (env vars + `docker/.env` / `site/.env` fallback per shell-script-patterns memory rule). |
| M2 (spec-fidelity drift — carve-out phases not in spec.md table) | **Skip** | Carve-outs visible in tasks/index.yaml; cosmetic drift; not fixing. |
| M3 (docker-exec container-name coupling) | **Approve for inline review-fix** (constraint overridden) | Same override rationale as M1 — no successor spec is planned; the lesson `docker-exec-container-name-hardcoding-coupling` is already authored and this completes its known carry-forward. Inline scope: extract hardcoded container names (`wce_free_php_cli`, `wce_premium_php_cli`) to a shared module (e.g., `tests/e2e/shared/docker-config.ts`) or env-var-with-default pattern. Update both kitchen-sink spec files. |
| M4 (Phase 6 always-skip live-preview spec) | **Mark as already resolved (no action)** | Review's M4 is a stale carry-forward of Phase 6 review's M1. The premium live-preview spot-check at `tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts` was rewritten — Phase 6 review-fix added `preview: true` to `wce_e2e_test.yaml` and the spec now has hard `expect()` assertions on Layer 1 (`previewActive` visibility) and Layer 2 (wce:* postMessage captured within 10s). No `test.skip` paths remain; spec runs and passes (within `spot-check-premium` 9745ms / 120000ms budget per A9). The orchestrator verified this by reading the file at HEAD. |
| M5 (Phase 7.5 audit deliverable corrections) | **Skip** | Review noted these were likely already corrected; spot-check would be incremental polish; not blocking. |
| L1 (free spec chain numbering non-contiguity) | **Skip** | Cosmetic. |
| L2, L3, L4, L5 | **Skip** | Cosmetic / no-action items. |

### Suggested-deferred items

Per the review's D9 proposal, **author `.context/praxis/specs/automated-e2e-tests/reviews/follow-up.md`** capturing:
- M1's longer-term path if the inline review-fix only handles the immediate substitution (e.g., shared config-layer abstraction)
- M3's longer-term path if the inline review-fix only handles container-name extraction (e.g., broader docker-config module)
- M4 as resolved (informational entry)
- M5 noted as not-spot-checked
- L1–L4 cosmetic items
- Custom trace heuristics, per-field-type spot-checks, visual regression, performance metrics, flaky-test reporter, CI artefact upload (Phase 9's deferred items)
- Phase 7.5 review M4 architectural fix (docker-exec container-name) — folded into M3 inline scope above; if M3's inline fix is local-only, follow-up captures the broader path
- Phase 7.6 carry-forwards (already resolved at Phase 8; informational)
- Phase 8 deferrals (three optional run-e2e route reference docs + architecture diagram update)

## Decision 2: Lesson Recommendations

**Skip.** No new lessons authored in this review-fix.

- Candidate 1 (`architectural-pre-emption-discovered-via-deliberate-regression`) — **Reject** for now (could fold into existing `kitchen-sink-chain-coverage-gap-as-honest-audit-verdict`; not authoring during this closure).
- Candidate 2 (`three-cycle-progressive-narrowing-as-audit-pattern`) — already deferred by review.

## Decision 3: Template Catalogue Recommendations

**Skip all.**

- R1 (`templates/generator/lessons-capture.md`) — skip.
- R2 (codify dual-write discipline) — skip.
- R3 (Hypothesis 5 in `playwright-deliberate-regression-audit.md`) — skip.
- R4 (cross-layer data-flow pre-check in chain-authoring static-context briefing) — skip.

---

## Review-fix scope (canonical list)

**Orchestrator note on the source-code constraint override**: the review-fix prompt's "What You Do NOT Do" section forbids modifying source code under `src/` or `tests/` at spec-closure time, with the rationale that code changes belong in a successor spec. The human stated explicitly that **no successor spec is planned** — the goal is to close this spec with the suite ready for active development. The default constraint is therefore **overridden by direct human direction**: M1 (`playwright.config.ts`) and M3 (kitchen-sink spec files + new shared module under `tests/e2e/shared/`) are approved for inline application as part of review-fix. The override is recorded here to preserve audit-trail clarity — without the override, M1/M3 would have been deferred to a non-existent follow-up bucket.

The review-fix step MUST execute the following, in order:

1. **Update `.context/praxis/specs/automated-e2e-tests/spec.md` Assumption Validation Log** — three rows:
   - **A2**: change Current Status from "Pending" to "Refined-with-deferred-validation". Apply the closure text the review proposed (synthetic-trace shape Confirmed at Phase 5 e2e-5-1; semantic sufficiency unverified at closure; unscheduled-trigger review remains the gate).
   - **A8**: change Current Status from "Pending" to "Refined-with-deferred-validation". Apply the closure text the review proposed (heuristic exists in run-e2e/SKILL.md prose; reliability is a runtime question; deferred validation belongs in run-e2e route operation, not in this spec's closure).
   - **A10**: keep status as "Invalidated" but restructure closure text per D2 verdict (c). Remove "Phase 9 architectural review required" pending language; name C5 as architectural fact (PHP `ConfigLoader::resolveHandles()` pre-resolves all section-handle strings to inline `SectionConfig` objects before the React mount; `else` branch at `src/lib/sectionsDataLayer.ts:265` architecturally unreachable from browser entry); criterion 10 closes as Partially Met (Layer-2 production bugs caught empirically — Phase 7.5 `GlobalSectionsRepository::update()` and `WCEPro\AssetLoader` discoveries — but pa-8.5-2-class regressions specifically uncatchable due to PHP pre-resolution); no carry-forward to a successor spec is required (no successor spec planned).

2. **M1 — playwright.config.ts baseURL extraction.** Replace the six hardcoded `wp-component-editor.dev.tom-hopkins.com` baseURL strings (`playwright.config.ts:19,27,43,53,68,78`) with a config-layer-driven resolution. Per the user's shell-script-patterns memory rule:
   - Prefer reading from `docker/.env` or `site/.env` config files at module load (the same convention shell scripts use in this project).
   - Fall back to environment variables (`WP_BASE_URL_FREE`, `WP_BASE_URL_PREMIUM`).
   - Throw at config-load time if neither source provides values — never silently default to a hardcoded domain.
   - The auth-setup specs (`tests/e2e/auth/setup-{free,premium}.setup.ts`) already read `WP_USER` / `WP_PASS` from env with `'admin'` fallback per the same convention; extend that convention to baseURLs.
   - Keep the `/wp/` suffix correction the Phase 6 / Phase 7 deviation history captured (i.e., the resolved baseURL must end in `/wp/` for the storageState auth cookie path to resolve).
   - Verify by running `npm run type-check && npm run lint`. Do not run Playwright dispatch (Docker site not currently up; the change is config-only).

3. **M3 — docker-exec container-name coupling.** Extract hardcoded `wce_free_php_cli` and `wce_premium_php_cli` container-name strings from the kitchen-sink spec files (`tests/e2e/free/kitchen-sink.spec.ts`, `tests/e2e/premium/kitchen-sink.spec.ts`). Use one of:
   - A shared TS module `tests/e2e/shared/docker-config.ts` exporting `DOCKER_CLI_CONTAINER_FREE` / `DOCKER_CLI_CONTAINER_PREMIUM` constants (preferred — self-contained, type-safe).
   - Or `process.env.DOCKER_CLI_CONTAINER_{FREE,PREMIUM}` env vars with defaults matching current container names (per the same convention as M1).
   Update all `execFileSync('docker', ['exec', '-w', ..., 'wce_<env>_php_cli', ...])` call sites in both kitchen-sink specs to consume the new constants. Verify by running `npm run type-check && npm run lint`.

4. **Author `.context/praxis/specs/automated-e2e-tests/reviews/follow-up.md`** — capture the residual deferred items as informational entries. Use free-form Markdown (or `templates/follow-up.md` shape if present): title, source, priority, rough scope. Required entries (smaller list now that M1/M3 are inline):
   - **M4 — already resolved (informational).** Source: full-spec review M4. The premium live-preview spot-check at `tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts` was rewritten during Phase 6 review-fix and Phase 7 follow-up; spec now has hard `expect()` assertions on Layer 1 (preview-active wrapper) and Layer 2 (wce:* postMessage capture). M4 was a stale carry-forward of Phase 6 review's M1 framing. No action required; entry kept for traceability.
   - **M5 — Phase 7.5 audit deliverable corrections (not spot-checked).** Source: full-spec review M5. Whether the C4 mechanism mis-statement and free baseline count corrections actually landed in `regression-test-evidence-rerun.md` was not verified at this closure. Priority: low. Scope: read the file and verify; correct in place if needed.
   - **L1 — free spec chain numbering non-contiguity.** Source: phase-7-review L1; full-spec review L1. Priority: low. Scope: cosmetic. Either rename free chain numbering for symmetry, or add `test.skip(true, 'Chain 3 (Live preview) is premium-only')` placeholder.
   - **L3 — C5 cross-reference anchor.** Source: phase-7.6-review H1; full-spec review L3. Priority: low. Scope: explicit "see § Findings — Critical C5 above" anchor in `regression-test-evidence-rerun-2.md`'s Recommendations section.
   - **L4 — Chain 4.4 chain-list comment update post-D2.** Source: phase-7.6-review L4; full-spec review L4. Priority: low. Scope: with D2 verdict (c) accepted, update the comment to read `(regression-net authored for pa-8.5-2 else branch; C5 architectural finding shows the branch is unreachable from browser tests; chain remains as defence-in-depth + chain-as-codepath-pair pattern documentation)`.
   - **Phase 9 deferrals (informational).** Custom trace heuristics, per-field-type spot-checks, visual regression, performance metrics, flaky-test reporter, CI artefact upload. Source: spec.md Phase 9 deferred-items list. Priority: as scoped.
   - **Phase 8 deferrals (informational).** Three optional run-e2e route reference docs (`report-shape.md`, `cleanup-contract.md`, `docker-preflight.md`); architecture diagram update (five-layer testing-ecology row). Source: e2e-8-1 generator handoff defer-with-rationale section.
   - **A2 / A8 successor-spec carry-forward (informational).** Closed as Refined-with-deferred-validation at this spec; semantic-sufficiency validation still needs a real failure or a real ambiguous-classification scenario. The user has stated no successor spec is planned, so these become standing watch items: the unscheduled-trigger review (`spec.md` Review Triggers section) is the appropriate gate if `pwtrace` becomes maintenance-blocked or if the scope-change-vs-regression heuristic produces a misclassification in operational use.
   - **Hypothesis 5 / cross-layer briefing template improvements.** Source: phase-7.6-review Recommendations 1 & 2. Priority: low. Scope: template catalogue refinements deferred at this closure; pick up if a future deliberate-regression audit exposes a similar architectural-pre-emption surface.

5. **Verify `npm run type-check && npm run lint && npm run test --` exit 0** after all edits land. M1 and M3 touch TypeScript; this validation is now load-bearing (not just a doc-only safety check). If validation fails, fix the errors per `fix-all-errors` lesson. Do not commit (the orchestrator handles git after the documentation step).

6. **Do NOT edit Section 1 / Section 2 / Section 3 of the review report.** Treat the report as immutable history; this handoff records what was approved.

7. **Do NOT scaffold a Phase 9.5 carve-out.** All work folds into review-fix; if scope grows, surface as a follow-up.md addition rather than authorising a new task.

## task_status_intent

After review-fix completes successfully:
```yaml
task_status_intent:
  status: passed
  failure_count: 0
  reason: ""
```
