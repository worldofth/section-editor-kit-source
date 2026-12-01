# Follow-up: automated-e2e-tests

Reference catalogue of residual deferred items captured at full-spec review (Phase 999, e2e-review-full).

**No successor spec is planned.** This file is a standing reference, not a successor-spec input. Each entry records what was deferred at closure, where it came from, what priority it carries, and rough scope — so a future maintainer can pick any item up if operational conditions surface a need. The unscheduled-trigger review in `spec.md` Review Triggers is the appropriate gate for routing items here back into active work.

Authored per the human-decision handoff at `tasks/e2e-review-full/handoffs/human-decision-result-1.md` § Decision 1 / Suggested-deferred items.

---

## M4 — Premium live-preview spot-check (resolved; informational only)

- **Source**: full-spec review M4 (`reviews/full-spec-review.md`); originally Phase 6 review M1.
- **Priority**: none (already resolved).
- **Scope**: The premium live-preview spot-check at `tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts` was rewritten during Phase 6 review-fix and Phase 7 follow-up. Phase 6 review-fix added `preview: true` to `wce_e2e_test.yaml`; the spec now has hard `expect()` assertions on Layer 1 (`previewActive` wrapper visibility) and Layer 2 (wce:* postMessage capture within 10s). No `test.skip` paths remain; spec runs and passes within the spot-check-premium budget (9745 ms / 120,000 ms per A9). The full-spec review's M4 framing was a stale carry-forward of Phase 6 review's M1. **No action required**; entry kept for traceability.

## M5 — Phase 7.5 audit deliverable corrections (not spot-checked at closure)

- **Source**: full-spec review M5; originally Phase 7.5 review H1 + H2.
- **Priority**: low.
- **Scope**: Phase 7.5 review identified two Highs in `tests/e2e/shared/regression-test-evidence-rerun.md`: (a) the C4 mechanism is mis-stated as "globalSetup pre-builds the bundle" when the actual mechanism is "no test-lifecycle step rebuilds — bundle is pre-existing untracked artefact"; (b) the free baseline / restored-tree counts state "12 passed + 1 skipped" when the empirical truth is "12 passed + 2 skipped". Phase 7.5 review-fix was approved (session-026) but whether the corrections actually landed was not spot-checked at full-spec review (would have been incremental polish; not blocking). If a future re-derivation of the C5 finding consumes this artefact, read it and correct in place.

## L1 — Free spec chain numbering non-contiguity

- **Source**: phase-7-review L1; full-spec review L1.
- **Priority**: low (cosmetic).
- **Scope**: Free spec describe titles read "Chain 1, 2, 4, 5 (skip), 6"; chain 3 (live preview) is omitted entirely with no `test.skip(true, ...)` placeholder. Cross-environment failure-summary views break Chain N ↔ Chain N+1 correspondence. Either rename free chain numbering for symmetry (Chain 1, 2, 3=post-type, 4=publish, 5=clipboard) or add `test.skip(true, 'Chain 3 (Live preview) is premium-only')` placeholder.

## L3 — C5 cross-reference anchor in `regression-test-evidence-rerun-2.md`

- **Source**: phase-7.6-review H1; full-spec review L3.
- **Priority**: low (cosmetic).
- **Scope**: The Recommendations section's reference to the C5 finding is implicit; add an explicit "see § Findings — Critical C5 above" anchor at the Recommendations heading level so a downstream consumer reading the Recommendations section in isolation can follow the citation.

## L4 — Chain 4.4 chain-list comment update post-D2

- **Source**: phase-7.6-review L4; full-spec review L4.
- **Priority**: low (cosmetic).
- **Scope**: Phase 7.6 review deferred the Chain 4.4 chain-list comment update to "after Phase 8's architectural decision lands". With D2 verdict (c) accepted at full-spec review (accept Invalidated with rationale), update the comment in both `tests/e2e/free/kitchen-sink.spec.ts:15` and `tests/e2e/premium/kitchen-sink.spec.ts` (search for "Chain 4.4" header comments) to read approximately: `(regression-net authored for pa-8.5-2 else branch; C5 architectural finding shows the branch is unreachable from browser tests; chain remains as defence-in-depth + chain-as-codepath-pair pattern documentation)`.

## Phase 9 deferrals (informational)

- **Source**: `spec.md` Phase 9 description; `reviews/full-spec-review.md`.
- **Priority**: as-scoped — pick up if operational signal surfaces.
- **Items**:
  - **Custom trace heuristics** layered on top of the seven-section pwtrace report (e.g., DOM-diff between last-pass and first-fail steps).
  - **Per-field-type spot-checks** beyond the four kitchen-sink-flow spot-checks already shipped.
  - **Visual regression** (screenshot baselines) — not in scope of the deliberate-regression catch focus.
  - **Performance metrics** (per-spec wall-clock historical tracking, regression alarms).
  - **Flaky-test reporter** (rerun-on-failure with delta surfacing).
  - **CI artefact upload** — running this suite from a CI runner with trace artefacts published.

## Phase 8 deferrals (informational)

- **Source**: `tasks/e2e-8-1/handoffs/generator-result-1.md` defer-with-rationale section.
- **Priority**: low.
- **Items**:
  - Three optional run-e2e route reference docs: `report-shape.md`, `cleanup-contract.md`, `docker-preflight.md`. The route's `SKILL.md` covers all three topics inline at sufficient depth for current operational use; reference docs would be redundant unless the route's prose grows past skill-shape comprehensibility.
  - **Architecture diagram update** (five-layer testing-ecology row). The architecture is documented in spec.md `Architecture Overview` § "Five-layer testing ecology" and the run-e2e route SKILL.md prose; a separate diagram artefact was deferred no-op-with-rationale at Phase 8.

## A2 / A8 standing watch items (informational)

- **Source**: full-spec review H1; spec.md Assumption Validation Log A2 and A8.
- **Priority**: as-scoped — gated by Review Triggers in `spec.md`.
- **Scope**: A2 (`pwtrace` semantic-sufficiency-against-real-failure) and A8 (scope-change-vs-regression heuristic reliability against a real ambiguous-classification scenario) closed as Refined-with-deferred-validation at Phase 999 because no Phase 1–7.6 task produced the failure-shape needed to exercise either deliverable end-to-end. Validation belongs in run-e2e route operation, not in this spec's closure. The unscheduled-trigger review (`spec.md:264–267`) is the appropriate gate:
  - **A2 trigger**: `pwtrace` becomes maintenance-blocked or breaks on a Playwright trace-format upgrade (matches spec.md unscheduled trigger 1).
  - **A8 trigger**: the heuristic produces a misclassification in operational use (route-specific signal — surface as a `run-e2e` route observation if it occurs).

## M1 — Long-term path beyond inline review-fix substitution

- **Source**: full-spec review M1; applied inline at Phase 999 e2e-review-full as a config-layer-driven baseURL resolver in `tests/e2e/shared/site-config.ts`.
- **Priority**: low.
- **Scope**: Inline review-fix replaced the six hardcoded baseURL strings in `playwright.config.ts` with reads from `WP_BASE_URL_{FREE,PREMIUM}` env vars (with `docker/{free,premium}-site/.env` `WP_HOME` fallback) and throws if neither source provides values. The longer-term path — if a future consumer needs richer config-layer abstraction — is to extract the resolver into a shared module that also covers the `WP_BASE_URL` overrides in `setup-{free,premium}.setup.ts` (currently each setup file hardcodes its own bare-domain `WP_BASE_URL` for the @wordpress/e2e-test-utils-playwright module-level constant). At full-spec review the inline fix is sufficient; the broader extraction is captured here for visibility.

## M3 — Long-term path beyond inline review-fix substitution

- **Source**: full-spec review M3; phase-7.5-review M4 (the original architectural-fix carry-forward).
- **Priority**: low.
- **Scope**: Inline review-fix at Phase 999 e2e-review-full extracted the hardcoded `wce_free_php_cli` / `wce_premium_php_cli` container names to constants in `tests/e2e/shared/docker-config.ts` (with `DOCKER_CLI_CONTAINER_{FREE,PREMIUM}` env-var overrides). The longer-term path — if a future consumer needs broader docker-config abstraction — is to expand the module to cover other container names (mysql, nginx) plus container-side mount paths currently hardcoded in `tests/e2e/shared/global-setup.ts` (e.g. `/var/www/e2e-fixtures`, `/var/www/html`). At closure the targeted fix is sufficient; broader extraction is captured here for visibility.

## Hypothesis 5 / cross-layer briefing template improvements

- **Source**: phase-7.6-review Recommendations 1 & 2.
- **Priority**: low.
- **Scope**:
  - **Hypothesis 5 (PHP-layer config transformation)** in `.context/praxis/templates/generator/playwright-deliberate-regression-audit.md`: the audit-procedure template's investigation hypotheses 1–4 are TypeScript-internal; C5 is a cross-layer hypothesis (PHP transforms data before the TypeScript receives it). Adding a Hypothesis 5 step would have surfaced C5 before the third audit cycle. Deferred at full-spec review — pick up if a future deliberate-regression audit exposes a similar architectural-pre-emption surface.
  - **Cross-layer data-flow validation pre-check in chain-authoring static-context briefing** template: would have surfaced C5 before Chain 4.4 was authored. Same defer rationale.

---

## Provenance

- Generated at full-spec review (Phase 999, e2e-review-full) per the human-decision handoff dated 2026-05-10.
- Human-approved review-fix scope captured inline (M1 + M3 substitutions, A2 / A8 / A10 spec.md row updates).
- Items deferred per Decision 1 / Suggested-deferred-items section of the human-decision handoff.
- D2 architectural verdict (c) — accept A10 Invalidated with rationale; criterion 10 closes as Partially Met.
- No new lessons authored (Decision 2: Skip all).
- No template catalogue changes (Decision 3: Skip all).
