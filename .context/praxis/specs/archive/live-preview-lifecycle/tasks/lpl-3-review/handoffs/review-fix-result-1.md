# Review-Fix Result — lpl-3-review: Phase 3, Client rewrite + lifecycle

**Scope executed (from `human-decision-result-1.md`)**: Decision 1 REQUEST_CHANGES "fix all" (M1, M2, L1, L2, L3); Decision 2 both lessons; Decision 3 all three template catalogue changes. Path: **INLINE** (concentrated surface, all corrections within the shipped design — no task-creation threshold reached). No re-scoping, no re-asking. A8 no-fix boundary held (Outcome B; Review Trigger did not fire; global-wrapper rendering code untouched). No server/Phase-4 surface touched.

## Findings table

| ID | Sev | Disposition | Fix applied |
|----|-----|-------------|-------------|
| M1 | Medium | **Fixed (durable record)** | `spec.md` — new `## Deferred Follow-ups (post-spec backlog)` section per `spec-trajectory-decisions-in-spec-durable-records`, tracking the out-of-scope `__global_wrapper__` section-add editor-unmount crash (`a8-global-wrapper-findings.md` §6; lpl-3-2 `deviations[3]`) + the accepted A8 Outcome-B fragment-path degradation. Chose spec durable note over a `tasks/index.yaml` row (closure reads spec.md; crash is out of this spec's scope; a pending row would perturb work-next). |
| M2 | Medium | **Fixed (code)** | Removed the dead Refresh affordance from `GlobalSectionField.tsx` (handler + stale comment + button + gate + now-unused `RefreshCw`/`useCallback`/`useConfig` imports + `pageConfig` + unused `onChange` prop); removed the `refreshButton` string (`strings/fields.ts`); pruned the 3 Refresh tests + dead ConfigContext mock + unused test imports (`GlobalSectionField.test.tsx`). Chose deletion (review's primary guidance) over a value-channel dirtying mechanism that would pollute stored data or need an out-of-scope config change. |
| L1 | Low | **Fixed (documented, no logic change)** | `usePreview.ts` — sharpened the `sectionValuesEqual` comment to document the JSON.stringify fallback's key-order sensitivity and name the deep-compare a future maintainer would need. Review deemed current form acceptable. |
| L2 | Low | **Fixed (documented, no logic change)** | `preview.ts` — comment marking `reorderSections`' whole-set re-append as an intentional accepted tradeoff (minimal-move diff not worth the complexity). Review deemed current form acceptable. |
| L3 | Low | **Fixed (boundary note ×2)** | `preview.ts` — comment at the Phase-3 init loop noting init fires on a text-only fragment's empty wrapper; `lpl-3-1/handoffs/generator-result-1.md` — "Empty-container tolerance (Phase-4 obligation)" bullet added to the Shipped lifecycle semantics subsection so Phase-4's `sekInit` reference implementation tolerates a container holding no anchored section root. |

No finding required a lifecycle-contract change; the four forward-load-bearing properties are untouched. The only handoff edit is an additive tolerance note (contract clarified, not changed).

## Lesson changes applied (Decision 2)

- **New lesson** `content-equality-dirty-tracking-neuters-force-refresh` (weight 2, category react) — detail file written; registered in `lessons/index.yaml`; `total_lessons` 70 → 71. Generalises M2: an index/reference → content-equality migration silently neuters re-emit-the-same-value affordances (Refresh buttons, re-select-current, no-op toggles) and staleifies their comments.
- **Weight bump** `three-outcome-diagnostic-framework` **4 → 5** in `lessons/index.yaml`; promotion rationale (clean fourth+ application at lpl-3-2 + the out-of-scope-severe-finding-kept-out-of-outcome discipline) recorded in the detail file.

## Template changes applied (Decision 3)

- **T-rec-1** — `.context/praxis/config/commands.json`: new `docker-db-query` section (wp-cli TLS self-signed-cert failure + `--skip-ssl` unsupported; two fallbacks: `wp eval` against `$wpdb`, and mysql-container-direct with the compose root password read from `docker/<site>-site/.env`, never hardcoded; container names via the `sek_<site>_<service>` convention + `make ps`). Added a `notes.docker-db-query` pointer. JSON re-validated.
- **T-rec-2** — `.claude/skills/agent-browser/SKILL.md`: new `### Drag-and-Drop (dnd-kit sortable)` subsection under Common Patterns — native `drag` fails to resolve refs against the sortable container; the working pattern is a manual `mouse move (to `.cursor-grab` grip) / down / 4–5 small steps past target centre / up` sequence with an `eval` to read coords. Cross-references `dnd-kit-accessible-name-scope-hazard`.
- **T-rec-3** — `templates/documentation/deviation.md`: new `### Surface-amendment authoring (new editable file added mid-task)` subsection — name likely read-only dependency files up front + flag existing-test reconstruction when the amendment flips a selection mechanism. Cites lpl-3-1 (3 Explore dispatches, 7 reconstructed tests).
- **Catalogue sync** — `templates/composition-diagram.md` reviewed and **left unchanged**: no template FILE was added, renamed, removed, or materially re-scoped. All three T-recs are content additions to an existing template (deviation.md), a skill (agent-browser), and praxis config (commands.json), none of which are catalogued template files whose Template Reference one-liners or selection guidance would shift.

## Validation results

| Gate | Result |
|---|---|
| `npm run type-check` | PASS (exit 0) |
| `npm run lint` | PASS (exit 0) |
| `npm run test` | PASS — 131 files, **2073** tests (2076 − 3 removed Refresh tests) |
| `npm run build:free` | PASS (exit 0) |
| `npm run build:premium` | PASS (exit 0) |
| preview chunk freshness | `preview-DEXbx2ST.js` present in both dists, freshly built (comment-only preview.ts edit → hash unchanged, expected) |
| `make test` (PHPUnit) | PASS — free 476 tests/1438 assertions/1 pre-existing skip; premium 261 tests/1369 assertions. Docker preflight: both sites brought up. |
| commands.json | valid JSON (`json.load`) |

**Playwright postMessage spot-check: not required.** The `preview.ts` and `usePreview.ts` edits are comment-only (zero mutation/lifecycle behaviour change); the `GlobalSectionField` change is UI-only (removed a dead button). None alters the client's mutation or lifecycle behaviour, so the conditional spot-check trigger did not fire. Zero `.php` files changed in the working tree — PHPUnit results are deterministically unchanged from the review baseline (ran anyway, green).

## Boundaries honoured

- No git commits (`agent-git-discipline` — orchestrator owns git).
- No re-scope beyond the recorded decisions; the A8 global-wrapper rendering code and all Phase-4/server surfaces were not touched.
- Fixes REPLACED problematic code (M2 deletion is outright removal, not a workaround alongside).

## Recommendation

**Recommend a re-review pass** so Phase 3 closes on a verified remediation. All five findings resolved, both lesson changes and all three template changes applied, full gate set green. After re-review, mark lpl-3-review passed and proceed to Phase 4 (lpl-4-1) — whose reference `sekInit` must honour the L3 empty-container tolerance now recorded in the lifecycle-contract handoff.

Process reflection written to `handoffs/process-reflection-review-fix.md`.
