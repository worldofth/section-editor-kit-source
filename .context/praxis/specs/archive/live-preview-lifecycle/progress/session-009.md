## Session 9 - 2026-07-17T09:00:00Z

### Task: lpl-3-review - Phase 3 review-fix: client rewrite + lifecycle

**Status**: passed
**Complexity**: 1hr
**Type**: review-fix

### Remediation outcome

Phase 3 review returned APPROVE with two Medium + three Low findings and no Critical/High. The human decision (human-decision-result-1.md) escalated to **REQUEST_CHANGES — "fix all"** (Decision 1, `review-fix-all-scope`: every severity including Low), approved both lesson recommendations (Decision 2), and approved all three template catalogue recommendations (Decision 3). This review-fix applied exactly that scope INLINE — no re-scoping, no re-asking. The A8 no-fix boundary held (Outcome B; Review Trigger did not fire; global-wrapper rendering code untouched).

### What was done

**M1 — track the `__global_wrapper__` section-add editor-unmount crash so it survives spec closure (spec durable record):**
- `spec.md` — added a new `## Deferred Follow-ups (post-spec backlog)` section per `spec-trajectory-decisions-in-spec-durable-records`, recording (a) the out-of-scope, pre-existing `Section config not found for handle: __global_wrapper__` crash from `addSectionWithPatches` that unmounts the React editor root (evidence: `a8-global-wrapper-findings.md` §6; lpl-3-2 `deviations[3]`), and (b) the accepted A8 Outcome-B fragment-path degradation as a candidate future improvement. Chose the spec durable note over a new `tasks/index.yaml` row because closure reads spec.md, the crash is out of THIS spec's scope entirely, and a pending task row would perturb the work-next queue.

**M2 — `GlobalSectionField` Refresh control is a content-equality no-op with a stale comment (code fix, remove dead affordance):**
- `src/components/fields/GlobalSectionField.tsx` — removed the dead `handleRefresh` callback (+ stale index-based comment), the `showRefresh` gate, the Refresh `Button`, the now-unused `RefreshCw`/`useCallback`/`useConfig` imports + `pageConfig`, and the now-unused `onChange` prop from the destructure. Chose deletion (review's primary guidance) over a synthetic value-channel dirtying mechanism, which would either pollute stored data or require an out-of-scope config-level `triggersPreviewRefresh` change; a dead button misleads users.
- `src/strings/fields.ts` — removed the now-unused `refreshButton` string.
- `src/components/fields/GlobalSectionField.test.tsx` — removed the three Refresh tests + the dead `ConfigContext`/`mockPageConfig` mock + `beforeEach` reset + unused `fireEvent`/`PageTypeConfig` imports; fixed the orphan-warning test's assertion (dropped the Refresh not-present check, kept the Edit check).

**L1 — `sectionValuesEqual` JSON.stringify fallback key-order sensitivity (document per review note):**
- `src/hooks/usePreview.ts` — sharpened the `sectionValuesEqual` comment to document the fallback's key-order sensitivity explicitly and name the fix a future maintainer would need (key-order-insensitive deep compare) if they ever lean on the fallback for genuinely reordered keys. Documented no-change disposition — review deemed current form acceptable as shipped.

**L2 — `reorderSections` full re-append on any order change (documented no-change):**
- `src/preview/preview.ts` — added a comment marking the whole-set re-append as an intentional accepted tradeoff (O(n) DOM moves, listeners preserved, immaterial at realistic section counts; minimal-move diff not worth the complexity). Review deemed current form acceptable; no logic change.

**L3 — init fires on an effectively-empty wrapper for text-only fragments (boundary note / Phase-4 tolerance guidance):**
- `src/preview/preview.ts` — added a boundary comment at the Phase-3 init loop noting the empty-wrapper case and that Phase-4's `sekInit` must tolerate a container holding no anchored section root.
- `tasks/lpl-3-1/handoffs/generator-result-1.md` — added an "Empty-container tolerance (Phase-4 obligation)" bullet to the Shipped lifecycle semantics subsection so Phase 4's runtime read of the lifecycle contract carries the tolerance requirement.

**Decision 2 — lessons (two-step pattern):**
- Wrote `lessons/content-equality-dirty-tracking-neuters-force-refresh.md` (weight 2, category react) — generalises M2. Registered it in `lessons/index.yaml` (appended entry; `total_lessons` 70 → 71).
- Bumped `three-outcome-diagnostic-framework` 4 → 5 in `lessons/index.yaml` and recorded the promotion rationale (clean fourth+ application at lpl-3-2 + the out-of-scope-severe-finding-kept-out-of-outcome discipline) in the detail file.

**Decision 3 — template catalogue (three recommendations):**
- T-rec-1: added a `docker-db-query` section to `.context/praxis/config/commands.json` documenting the wp-cli TLS self-signed-cert failure plus two working DB-query fallbacks (`wp eval` against `$wpdb`; mysql-container-direct with the compose root password read from `docker/<site>-site/.env`, never hardcoded), plus a `notes` pointer. Container names left to the `sek_<site>_<service>` convention + `make ps` (cites `docker-exec-container-name-hardcoding-coupling`).
- T-rec-2: added a `### Drag-and-Drop (dnd-kit sortable)` subsection to `.claude/skills/agent-browser/SKILL.md` — native `drag` fails to resolve refs; the working pattern is a manual `mouse move (to the `.cursor-grab` grip) / down / 4–5 small steps past target centre / up` sequence with an `eval` to read grip/target coords. Cross-references `dnd-kit-accessible-name-scope-hazard`.
- T-rec-3: added a `### Surface-amendment authoring (new editable file added mid-task)` subsection to `templates/documentation/deviation.md` — name likely read-only dependency files up front, and flag existing-test reconstruction when the amendment flips a selection mechanism. Cites lpl-3-1's 3 Explore dispatches + 7 reconstructed tests.
- Catalogue sync: `templates/composition-diagram.md` reviewed and left unchanged — no template FILE was added, renamed, removed, or materially re-scoped (all three T-recs are subsection/content additions to an existing template + a skill + praxis config, none of which are catalogued template files).

### Validations

- `npm run type-check` — PASS (exit 0)
- `npm run lint` — PASS (exit 0)
- `npm run test` — PASS (131 files, 2073 tests; 2076 − 3 removed Refresh tests)
- `npm run build:free` — PASS (exit 0)
- `npm run build:premium` — PASS (exit 0); preview chunk `preview-DEXbx2ST.js` present & fresh in both dists (comment-only preview.ts edit → hash unchanged, expected)
- `make test` — PASS (free 476 tests/1438 assertions/1 pre-existing skip; premium 261 tests/1369 assertions); Docker preflight brought both sites up
- `python3 json.load(commands.json)` — valid JSON

No Playwright postMessage spot-check was required: the preview.ts and usePreview.ts edits are comment-only (zero mutation/lifecycle behaviour change), and the GlobalSectionField change is UI-only (removed a dead button) — none alter the client's mutation or lifecycle behaviour, so the "if a fix changed the client's mutation or lifecycle behaviour" trigger did not fire. Confirmed zero `.php` files in the working tree, so PHPUnit results are deterministically unchanged from the review baseline.

### Learnings

- A content-equality change-detection migration silently kills any "re-emit the same value to force a refresh" affordance downstream — captured as the new lesson. The only clean fixes are a side-channel that bypasses dirty tracking or deletion; a synthetic value mutation would pollute stored data.
- Comment-only edits to a bundled TS module leave the compiled chunk hash unchanged (comments are stripped at minification) — the preview chunk freshness check confirms the build ran, not that content changed.

### Lessons Applied

`review-fix-all-scope` — applied the human's "fix all" verbatim (every severity incl. the three Lows).
`refactors-replace` — M2 removed the dead Refresh affordance + its string + its tests + the dead ConfigContext test mock outright, not left alongside.
`spec-trajectory-decisions-in-spec-durable-records` — M1 recorded the crash + A8 disposition in spec.md (closure reads spec.md), not only in a handoff/deviation.
`test-failures-never-out-of-scope` / `fix-all-errors` — ran the full gate set green including `make test` despite zero PHP changes; cleaned every downstream unused import/string the deletions produced.
`content-equality-dirty-tracking-neuters-force-refresh` — the newly-authored lesson is itself the M2 root-cause framing.
`handoff-runtime-read` — read the lpl-3-1 generator/evaluator handoffs to source the shipped lifecycle contract before editing preview.ts and before adding the L3 tolerance note to the contract handoff.
`agent-git-discipline` — no git commits; orchestrator owns git.

### Next action

- Recommend a re-review pass so Phase 3 closes on a verified remediation, then mark lpl-3-review passed and proceed to Phase 4 (lpl-4-1 reference implementation), whose `sekInit` must honour the L3 empty-container tolerance now recorded in the lifecycle-contract handoff.
