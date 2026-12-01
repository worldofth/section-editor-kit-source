# Review Result — wpi-5-review: Phase 5 boundary review

**Spec**: wordpress-integrations
**Phase**: 5 — TanStack Query migration for relational fields
**Scope reviewed**: `wpi-5-1` (foundation) + `wpi-5-2` (PostObject + Taxonomy) + `wpi-5-3` (User + Menu + Link; useContentSearch deletion) + `wpi-5-4` (browser validation)
**Phase-start commit**: `e5bf10ac`
**Phase-end commit**: `3952ecf5` — HEAD
**Reviewer**: phase-review subagent, 2026-05-22
**Iteration**: 1 (first-pass review; no previous review)

---

## Verdict

**APPROVE**

Phase 5 is shippable. The human-decision step can proceed to confirm and skip review-fix.

---

## Where the full review lives

The full three-section review (Code Findings / Lesson Recommendations / Template Catalogue Recommendations) plus nine phase-specific appendices is written to:

```
.context/praxis/specs/wordpress-integrations/reviews/phase-5-review.md
```

That file is the canonical artefact for downstream consumers (full-spec review at Phase 6 close, lesson update tasks, template update tasks). The summary below is the headline.

---

## Headline summary

The TanStack Query migration achieves its architectural anchor cleanly: relational fields (PostObject, Taxonomy, User, Menu, Link) all consume typed hooks on a shared `@wordpress/api-fetch` + `@tanstack/react-query` substrate. The reactive 403 middleware + WP Heartbeat tick listener + QueryClient retry-suppression form a defensible three-layer nonce-refresh architecture validated end-to-end via the wpi-5-4 stale-nonce simulation (three-request sequence transcribed verbatim, screenshot evidence cited).

`useContentSearch` is deleted byte-symmetrically — both files removed, both `rg` sweeps return zero, no shims, no orphaned imports. The cross-task scaffolding-cleanup discipline (`refactors-replace` + `predecessor-scaffolding-cleanup-at-contract-shift`) was applied as designed: wpi-5-2 intentionally left `useContentSearch` live as scaffolding for three remaining consumers; wpi-5-3's deliverable atomically migrated those consumers AND deleted the scaffolding.

All eleven Phase 5 spec acceptance criteria close cleanly, plus the LinkField cross-cut extension (the discovered fifth `useContentSearch` consumer beyond project-plan.md's named four). Assumption A5 ("Heartbeat-based proactive nonce refresh handles the common case; reactive fallback is rare") updated to `Confirmed` with grounding artefacts.

Type-check and lint pass at HEAD. Bundle composition is consistent with the spec's expected 10-15 kB gzipped footprint for the new dependencies; precise delta measurement was constrained by a permission sandbox blocking the baseline-rebuild step (recorded as INFO-level observation, not a finding).

---

## Findings summary

Six findings recorded, all Medium or Low; none block ship.

### Critical
None.

### High
None.

### Medium

- **F-1** (`src/main.tsx:30-58, 251`) — `bootstrapApiFetch` is called inside `initSectionEditors()` which is invoked at module bottom. Today this is safe because the script tag carries `defer` and the call precedes `createRoot(...).render(...)`. Future refactors that wrap `initSectionEditors` in a Promise/async/event-handler would silently break the contract. Suggested fix: add an inline comment naming the invariant; optionally extract `bootstrap()` to a top-level function.
- **F-2** (`spec.md:125`) — The spec's Phase 5 Requirements list names "PostObjectField, TaxonomyField, UserField, MenuField" but not LinkField. The implementation correctly migrated LinkField (and the wpi-5-3 task-creation handoff names the cross-cut), but the spec Requirements section was not updated to reflect the scope expansion. Documentation-only; no code fix.
- **F-3** (wpi-5-4 deviation D4) — "Obs C refetchOnWindowFocus" was code-grounded (`refetchOnWindowFocus: true` in `queryClient.ts:18`) rather than live-demonstrated, citing the 30s staleTime + tab-switch overhead. The acceptance is technically defensible but the live signal is absent. Optional follow-up: one micro-validation on PostObjectField at full-spec review.

### Low

- **F-4** (`src/lib/apiFetchClient.ts:27`) — `wp.apiFetch.nonceMiddleware` reference is exposed as a global by `@wordpress/api-fetch` and the wpi-5-4 stale-nonce simulation relies on it. Not a deliberate design choice on our side; worth a comment so future refactors plan a replacement debug surface.
- **F-5** (`tasks/wpi-5-4/handoffs/generator-result-2.md` Section 3.1/4.4/9) — Screenshot filename mismatch (`pleutx` vs `0e9mqo` for the 17:00:35 frame). Both files exist, both show the correct state. Already flagged by the wpi-5-4 evaluator; recorded for completeness.
- **F-6** (`src/components/fields/LinkField.tsx:1, 69-101`) — Pre-existing `internalChange.current` + `useEffect` value-sync pattern survives the migration. Not related to Phase 5 but visible in the wpi-5-3 diff; flagged so the next reviewer doesn't conflate it with new TanStack Query code.

### Process observations

Twelve process-reflection files reviewed across the four tasks (generator + evaluator + documentation per task, plus wpi-5-4 second-iteration generator reflection). Common friction patterns:

1. **Vitest `vi.mock` hoist collision** (wpi-5-2 + wpi-5-3 generators) — `vi.hoisted(() => ({ mockFn: vi.fn() }))` is the fix. Cross-task carry-forward worked: wpi-5-2 paid the iter cost, wpi-5-3 inherited the pattern cleanly via the predecessor-output handoff.
2. **`@wordpress/api-fetch` named-import shape error** (wpi-5-1 generator) — Property-access path `apiFetch.createNonceMiddleware(...)` not `import { createNonceMiddleware }`. Documented in wpi-5-1's predecessor-output; wpi-5-2/5-3 avoided the trap.
3. **Bedrock admin-ajax path bug** (cross-task — surfaced in wpi-5-4 iter-1; fixed out-of-band in `apiFetchClient.ts` before iter-2) — A latent wpi-5-1 defect, surfaced by browser validation. Fix reads `window.ajaxurl` (which Bedrock sets to `/wp/wp-admin/admin-ajax.php`) with hardcoded path as fallback. Clean cross-task validation outcome.
4. **Spec/build-profile mismatch** (cross-task — wpi-5-4 iter-1) — Spec previously asserted Phases 1-5 land in both builds; `build-profiles/free.yaml` has `wordpress-relational: false`. Spec updated to reflect Phase 5 as premium-only. This was silently in place for the whole phase; surfacing it during browser-test was the correct catch.

Effective patterns: predecessor-output handoff as canonical surface, scope-boundary discipline named in every prompt, cross-task scaffolding-cleanup at contract shift, browser-crash fallback embraced prospectively for Obs B/C, discovery-first scope expansion (LinkField) at task-authoring layer rather than iter-1.

---

## Lesson recommendations

Section 2 of the canonical review file proposes:

- **Reinforcement**: `wp-apifetch-parse-false-rejects` weight 2 → 3 (two-task application across wpi-5-1 middleware + wpi-5-2/5-3 four hook catches; discipline held identically across five hook files)
- **Reinforcement**: `mock-referential-stability` weight 2 → 3 (two-task application across wpi-5-2 + wpi-5-3; nine test files apply the pattern consistently)
- **New lesson**: `vi-hoisted-for-vi-mock-factory` at weight 2 (Vitest `vi.mock` hoist collision; explicit `vi.hoisted` pattern; cited as wpi-5-2 generator's reflection recommendation)

No new lessons recommended beyond the above.

---

## Template recommendations

Section 3 of the canonical review file proposes:

- Update `templates/generator/react-component.md`: add testing-pattern section covering `vi.hoisted` for module-level mock function references
- Update `templates/generator/bootstrap-architecture.md` (or equivalent api-fetch wiring template): replace `import { createNonceMiddleware }` with property-access form

No new templates recommended.

---

## Appendices verified

A — Reactive 403 middleware architecture audit: **PASS**  
B — QueryClient configuration audit: **PASS** (all five config values match spec verbatim; no per-query overrides; `useMenuList` doc-comment explicitly warns against `staleTime: Infinity`)  
C — useContentSearch deletion-completeness audit: **CLEAN** (both files deleted, both `rg` sweeps zero, no shims, `SearchResult` type retained for SearchCombobox consumers)  
D — LinkField scope-expansion discipline audit: **WELL-HANDLED** (pre-approved at task-creation, executed in-scope, deletion sweep confirms no sixth consumer)  
E — Stale-nonce browser-test evidence assessment: **STRONG** (three-request sequence verbatim, screenshots cited, end-to-end UI recovery confirmed)  
F — Boundary discipline across tasks: **PASS** (no scope-boundary violations; no Playwright spec files added; out-of-band fixes correctly framed as not generator-authored)  
G — Lessons enumeration discipline: **PASS** (all four task handoffs enumerate prescribed lessons by id with grounding artefacts)  
H — Bundle-growth measurement: **ACCEPTABLE** (absolute-size assessment within expected band; INFO observation on evaluator permission sandbox for future cycles)  
I — Spec acceptance-criteria mapping: **PASS** (all eleven criteria mapped to concrete deliverable artefacts; A5 closes as `Confirmed`; no row remains `Pending` for Phase 5)

---

## Mechanical checks at HEAD

- `npm run type-check` — PASS (clean output)
- `npm run lint` — PASS (clean output)
- `rg useContentSearch src/` — zero matches (deletion proof)
- `ls src/hooks/useContentSearch.ts` — no such file (deletion proof)
- `ls src/hooks/useContentSearch.test.tsx` — no such file (deletion proof)
- `git diff e5bf10ac~1..HEAD --name-only -- 'tests/e2e/**/*.spec.ts'` — empty (no Playwright spec added)

---

## Cross-references

- Canonical review file: `.context/praxis/specs/wordpress-integrations/reviews/phase-5-review.md`
- Task index: `.context/praxis/specs/wordpress-integrations/tasks/index.yaml` (Phase 5 entries all `status: passed`)
- Progress index: `.context/praxis/specs/wordpress-integrations/progress/index.yaml` (sessions 13-16 cover Phase 5)
- Spec: `.context/praxis/specs/wordpress-integrations/spec.md` (Requirements section Phase 5 + Assumption Validation Log row A5 `Confirmed`)
