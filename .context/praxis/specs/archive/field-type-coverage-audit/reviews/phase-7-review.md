# Code Review: field-type-coverage-audit - Phase 7: Fix Dropdown Open-Fetch Behaviour

## Summary

Phase 7 closes the agent-browser half of Acceptance Criterion #8 via a single substantive task (`ftc-7-1`) that removed the `search.trim().length > 0` length-gate from `usePostSearch.ts:47` and `useUserSearch.ts:49`, bringing both into alignment with the reference pattern at `useTermSearch.ts:48` (`enabled,` shape, no length guard). Four pre-existing tests that codified the buggy gate behaviour were correctly **inverted** (renamed AND assertion-direction flipped from `not.toHaveBeenCalled()` to `toHaveBeenCalledTimes(1)` plus URL search-param assertions) rather than silently deleted; the load-bearing `enabled: false` regression-net was preserved unchanged. Two new loading-state tests were added (one per hook) using a controlled-promise pattern that asserts `result.current.loading === true` while the in-flight fetch is unresolved, then `false` after resolution — appropriate for the single-use-per-test scope. SearchCombobox and the three caller components (PostObjectField, UserField, LinkField) were correctly left untouched, with Assumption A1 (SearchCombobox loading-state render) and A2 (caller sweep) resolved at runtime via Read-and-grep evidence captured in the generator handoff. All four mechanical gates (type-check, lint, test 130/130 files / 2037/2037 tests, build) ran green at evaluator time and re-ran green at review time. The agent-browser browser-gate captured six premium-site checkpoints across three field-type scenarios (post-object, user, link page-search) with the dropdown opening and populating without typing in every case. The bundle freshness check confirmed both free (`main-B_HZTRQG.js` @ 10:38:46) and premium (`main-DnAwv3qO.js` @ 11:11:32) bundles are newer than the source edits (10:37:29 / 10:37:30). One pre-approved deviation (`main.yaml` section-list addition for `wpi-5-4-fixture`, `pre_approved: true, budget_counted: false`) was correctly classified as Deviation rather than silent absorption per `discovery-first-scope-expansion-vs-phase-boundary-deferral`. The spec.md Assumption Validation Log was updated correctly — both A1 and A2 transitioned from Pending to Confirmed with concrete validation methods and outcomes recorded.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `src/hooks/usePostSearch.ts` | +3/-2 | PASS (length-gate removed; `enabled,` shape matches `useTermSearch.ts:48`; comment updated to describe new behaviour) |
| `src/hooks/useUserSearch.ts` | +3/-2 | PASS (same shape as usePostSearch.ts; mirror correct) |
| `src/hooks/usePostSearch.test.ts` | +35/-12 | PASS (two tests inverted with assertion-direction flip + URL param assertions; one new loading-state test with controlled-promise pattern; `enabled: false` test preserved unchanged) |
| `src/hooks/useUserSearch.test.ts` | +34/-12 | PASS (mirror of usePostSearch.test.ts; same inversion + new loading-state shape) |
| `src/components/ui/search-combobox.tsx` | 0 lines | PASS (correctly absent — A1 resolved at line 130 + lines 191-195 already satisfied requirements) |
| `src/components/fields/{PostObjectField,UserField,LinkField}.tsx` | 0 lines | PASS (correctly absent — A2 resolved; no caller depends on length-gate as sole enablement signal) |
| `src/hooks/useTermSearch.ts` | 0 lines | PASS (reference pattern, not a fix target — correctly untouched) |
| `tests/e2e/` (Playwright) | 0 lines | PASS (lesson `live-user-reproductions-belong-to-agent-browser-not-playwright` applied — no Playwright spec authored) |
| `.context/praxis/specs/field-type-coverage-audit/spec.md` | +2/-2 | PASS (A1 + A2 both transitioned Pending → Confirmed with method + outcome populated) |
| `site/web/app/themes/sage/config/post-types/main.yaml` | +1 line | PASS (pre-approved Deviation; `wpi-5-4-fixture` added to `page` content-type sections list to enable browser verification; `budget_counted: false`) |
| Spec bookkeeping (`progress/`, `tasks/index.yaml`, handoff folders, screenshots) | +509 lines | PASS (orchestrator bookkeeping; not a Phase 7 source-code finding) |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check (`npm run type-check`) | PASS | `tsc -b --noEmit` exit 0; no errors. Reviewer re-run confirmed clean. |
| Lint (`npm run lint`) | PASS | `eslint .` exit 0; no warnings. Reviewer re-run confirmed clean. |
| Tests (`npm run test --`) | PASS | **130 test files, 2037 tests** all passing in 21.42 s (reviewer re-run). Test counts match evaluator handoff exactly — no test loss. |
| Build (`npm run build`) | PASS | `vite build` for free + premium completed; premium bundle now `main-DnAwv3qO.js` (604.48 kB / 126.96 kB gzip), free bundle unchanged at `main-B_HZTRQG.js`. |
| Bundle freshness (review-time `stat`) | PASS | Free dist `2026-05-27 10:38:46` > source `10:37:29` (usePostSearch.ts) / `10:37:30` (useUserSearch.ts). Premium dist `11:11:32` > source. Cache-bust window correct. |
| Test-Inversion Audit (review-time grep) | PASS | `rg "empty-search gate\|empty-search disabled\|does not call apiFetch when search is empty\|does not call apiFetch when search is whitespace" src/hooks/usePostSearch.test.ts src/hooks/useUserSearch.test.ts` returns **zero hits** (old assertion strings gone). |
| New positive-direction audit (review-time grep) | PASS | `rg "exposes loading=true during in-flight empty-search fetch\|calls apiFetch with search="` returns **6 hits** (3 per file) at lines 93, 110, 127 in both test files. |
| `enabled: false` preservation audit (review-time grep) | PASS | `rg "does not call apiFetch when enabled is false"` returns **2 hits** (1 per file) at line 146 each. Load-bearing regression-net preserved. |
| Scope sweep (review-time `git diff --name-only`) | PASS | Touched files: 2 hooks + 2 hook tests + spec.md (A-row updates) + main.yaml (Deviation) + bookkeeping. No PostObjectField/UserField/LinkField/SearchCombobox edits. No `tests/e2e/` paths. No Playwright authoring. |
| Spec.md A-row update (review-time `git diff`) | PASS | A1 + A2 both transitioned Pending → Confirmed with concrete validation methods and outcomes. The `ftc-4-review M2` narrative-without-edit failure mode did NOT manifest. |

## What's Good

- **Surgical, minimal-surface delivery.** Two source-line edits (one per hook); four test inversions (two per file); two new loading-state tests (one per file). Total production source-code change: ten lines. The diff respects the task's narrow scope — no caller-component edits, no SearchCombobox edits, no useTermSearch edits, no Playwright authoring, no incidental refactors.
- **Test inversion executed correctly — the canonical Critical-eligible failure mode did NOT manifest.** Both `(empty-search gate)` test pairs in both files were inverted with full assertion-direction flips: `not.toHaveBeenCalled()` → `toHaveBeenCalledTimes(1)` with URL `searchParams.get('search')` checks AND `result.current.results).toHaveLength(2)`. Test names were renamed to describe the post-fix behaviour. Genuine inversion confirmed via the Phase 1.5 evaluator audit AND via the reviewer's independent re-grep. Silent deletion (the canonical BLOCK condition for Phase 7) did NOT occur.
- **`enabled: false` test preserved.** The load-bearing prop-driven disable test at line 146 of each test file is unchanged — this is the regression-net for the fix's load-bearing constraint (the prop-driven `enabled` flag survives the length-gate removal). Future explicit-disable callers are still protected.
- **Controlled-promise pattern for the loading-state tests.** The two new tests use `new Promise<Response>((resolve) => { resolveFetch = resolve })` scoped to the test body, which keeps the fetch in flight long enough to assert `loading === true`. The Promise is single-use per test (not a shared module-level dep-array reference), so it does not trigger the `mock-referential-stability` infinite-render-loop failure mode the lesson warns about. The assertion shape — `await waitFor(() => expect(...).toBe(true))` then `resolveFetch(new Response(...))` then `await waitFor(() => expect(...).toBe(false))` — covers both transitions cleanly.
- **Pattern alignment with the reference hook.** Post-fix, `usePostSearch.ts:48` and `useUserSearch.ts:50` both use the bare `enabled,` shape identical to `useTermSearch.ts:48`. The three hooks now have structurally-identical query-enablement clauses. The prop-driven `enabled = true` default destructured at the function signature level is also identical across the three hooks. Pattern parity is now achieved.
- **A1 + A2 assumptions resolved at runtime with code-read evidence.** The generator handoff captures the Read-and-grep evidence for both assumptions: A1 confirmed via `search-combobox.tsx:130` (showDropdown OR-chain includes `loading`) and lines 191-195 (Loader2 spinner renders when `loading` is true); A2 confirmed via `rg "usePostSearch|useUserSearch" src/` enumerating three production callers with no `enabled: false` passthrough that depends on the length-gate. Both assumptions transitioned from Pending to Confirmed in spec.md's Assumption Validation Log with concrete validation methods and outcomes recorded — the `ftc-4-review M2` narrative-without-edit failure mode did not manifest.
- **Bundle freshness applied as the weight-5 lesson prescribes.** The generator ran `npm run build:free && npm run build:premium` between the source edits and the agent-browser scenarios. The evaluator's Phase 2 Bundle Freshness Check confirmed both dist timestamps are newer than source timestamps. The reviewer's re-run of `stat -c "%y %n"` independently confirmed the same. The browser was executing the patched bundles, not stale pre-fix bundles. The canonical false-negative iter-1 failure mode (TS edit lands, agent-browser produces false-negative because bundle was stale) is structurally closed for this phase.
- **Agent-browser scenarios covered all three target field types.** Six checkpoint screenshots (three loading + three results, plus six `eval-` prefixed evaluator-side counterparts) for post-object, user, and link page-search confirm the dropdown opens with populated results on click-without-typing. The local Docker network's fast resolution meant the loading-spinner-only state was not visually captured (the loading state resolves before `agent-browser screenshot` executes), but the loading-state assertion is covered at the code level by the new unit tests; the agent-browser side captures the populated-results state which is what the user actually sees.
- **Caller components correctly untouched.** `PostObjectField.tsx`, `UserField.tsx`, `LinkField.tsx`, and `search-combobox.tsx` show zero modifications in `git diff --name-only`. The fix's deliberate scope minimality was preserved by the generator AND the evaluator AND the documentation step — no incidental edits leaked.
- **Lesson prescription matches lesson application.** All four prescribed lessons (`bundle-rebuild-precondition-for-typescript-regressions`, `mock-referential-stability`, `discovery-first-scope-expansion-vs-phase-boundary-deferral`, `live-user-reproductions-belong-to-agent-browser-not-playwright`) are explicitly named in the generator handoff's "Lessons applied" section with concrete narration of how each applied, and the code evidence corroborates each claim.
- **Deviation classified correctly.** The `main.yaml` section-list addition (`wpi-5-4-fixture` to the page content type) is a one-line additive change that surfaced during browser verification when the fixture section was not selectable in the component picker. Per `discovery-first-scope-expansion-vs-phase-boundary-deferral`, the generator fixed it in scope rather than deferring to a successor task, recorded it as a Deviation with `pre_approved: true, budget_counted: false`, and named the rationale in the generator handoff. The cost-of-discovery → cost-of-fix coupling was preserved.
- **Documentation-step zero-friction.** The documentation process reflection reports an empty `tool_friction` array — all Read/Edit/Write calls succeeded on first attempt; the `git diff -- spec.md` post-audit confirmed both A-row Edits landed. The pattern matches the Phase 6 zero-friction documentation step, suggesting the documentation prompt's mechanical-check structure is robust.

---

## Section 1: Code Findings

No findings of any severity were surfaced by this review. All six Phase 7-specific verifications (Appendix A.1 – A.6) returned PASS / MET / CLOSED. The canonical BLOCK condition (silent deletion of the four "empty-search gate" tests OR removal of the `enabled: false` regression-net) did not manifest. The canonical REQUEST_CHANGES conditions (hook-edit scope drift, missing loading-state tests, bundle freshness failure, unexplained SearchCombobox/caller edits, AC #8 closure gap) did not manifest. All four validation gates passed at evaluator time and re-passed at review time. The test count (130 files / 2037 tests) is identical to the Phase 6 review's count, confirming no test loss.

### Critical (C)

None. Specifically: the canonical Critical-eligible dimension for this phase — silent test deletion of the four "empty-search gate" tests, which would compile, lint, test, build, and browser-pass while quietly evaporating the unit-level regression-net — did NOT manifest. The Phase 1.5 evaluator audit AND the reviewer's independent re-grep both confirmed (a) zero hits for the old assertion strings (`empty-search gate`, `empty-search disabled`, the two `does not call apiFetch when search is...` phrasings), (b) three hits per file for the new positive-direction phrasings, and (c) two hits total for the preserved `enabled: false` test. The inversion was full (rename + assertion-direction flip), not partial (rename only).

### High (H)

None. Specifically:

- **Hook-edit scope (Appendix A.1)**: PASS. Both hooks have the length-gate removed; both preserve the prop-driven `enabled,` shape (no `enabled: true` hard-coding); both have the inline comment updated to reference WP REST first-page behaviour, not the pre-fix typeahead-requires-intent phrasing; `useTermSearch.ts` was NOT modified. All four conditions hold.
- **Loading-state tests present (Appendix A.2)**: PASS. The `exposes loading=true during in-flight empty-search fetch` test exists in both files at line 127, and both use the controlled-promise pattern (not fake timers), so the Medium-severity loading-state suboptimal-pattern failure also did not manifest.
- **Bundle freshness (Appendix A.3)**: PASS. Both dist timestamps newer than source timestamps at evaluator time AND at review time. The browser executed the patched bundle.
- **SearchCombobox untouched (Appendix A.4)**: PASS. `git log --oneline -5 -- src/components/ui/search-combobox.tsx` shows last commit is `01c7ea58 [wpi-5-3]` from a prior spec — no Phase 7 commit appears. Lines 130 + 191-195 verified in current state. A1 row in spec.md transitioned to Confirmed.
- **Caller components untouched (Appendix A.5)**: PASS. `git log --oneline -5 -- src/components/fields/PostObjectField.tsx src/components/fields/UserField.tsx src/components/fields/LinkField.tsx` shows last commits are all from prior specs (wpi-5-2, ur-2a-3, ur-2-1, wf-6.1-6) — no Phase 7 commit appears. A2 row in spec.md transitioned to Confirmed.
- **AC #8 agent-browser half (Appendix A.6)**: CLOSED. Six checkpoint screenshots present in `tasks/ftc-7-1/handoffs/screenshots/`; three scenarios passed at evaluator time; spec.md AC #8 will be fully closed when Phase 9 (`ftc-9-1`) lands the synthetic Playwright spec.

### Medium (M)

None. Specifically:

- **Assumption Validation Log update**: PASS. Both A1 and A2 were Phase 7-scoped; both transitioned from Pending to Confirmed in spec.md with concrete `Validated When: Phase 7 (ftc-7-1)`, `Validation Method`, and `Outcome` columns populated. The `ftc-4-review M2` narrative-without-edit regression did not manifest — `git diff` confirms both rows changed.
- **Test-inversion shape**: PASS. Assertion direction flipped, URL search-param assertions added, result-length assertions added. Not just a rename — a genuine inversion with strengthened assertions.
- **Lesson application accuracy**: PASS. Each prescribed lesson is applied accurately per its detail-file's guidance. No false-positive application claims.
- **Loading-state pattern choice**: PASS. Controlled-promise (not fake timers + `vi.advanceTimersByTime`) — the pattern matches the lesson's guidance.

### Low (L)

None. The screenshot file naming follows the convention established by Phase 6 (`checkpoint-NN-{scenario}-{state}.png` and `eval-checkpoint-NN-...` for the evaluator counterparts). Comment wording in the hook source is descriptive of the new behaviour. The inline comments cite "WP REST" / "first page" semantics, which match the spec's Architecture Overview Dropdown query enablement subsection.

### Process Observations

#### Common Friction Points

The generator process reflection enumerates six friction patterns, of which two are agent-browser-specific recurring patterns (counts ≥ 2):

- **Agent-browser element-ref invalidation after navigation (count: 4)**. The generator had to re-snapshot after each navigation because refs from a prior snapshot became invalid when the URL changed. This is canonical agent-browser behaviour, not a prompt issue per se, but the higher count suggests the generator did more cross-page navigation than the planned three scenarios required. The evaluator's reflection reports the same friction at lower count (no enumerated occurrences but implied via the "had to use click + snapshot to get fresh option refs" entry), consistent with the evaluator running a tighter scenario sequence.
- **Strict-mode link-click failures in WP admin page lists (count: 3)**. Clicking page links by accessible-name produced "strict mode violation" because the WordPress page list rendered multiple elements matching the same name (row title + quick-edit hidden span + inline-form option). The generator worked around by extracting post IDs from the error message's href and navigating via `post.php?post=N&action=edit`. The evaluator did not encounter this (the evaluator started from the same draft-page URL the generator left behind).

Two single-occurrence friction patterns (count = 1) are also worth surfacing:

- **`agent-browser select` failed on shadcn custom combobox**. Both generator and evaluator encountered this — the link-type combobox is a custom React combobox (not a native `<select>`), so `agent-browser select @e<ref> 'Page'` failed with "Element not found or not visible". Both resolved via `click @ref` → `snapshot -i` → `click` the option from the listbox. The evaluator's suggestion is the most actionable: codify the `click + snapshot + click` pattern in the evaluator prompt for any LinkField page-search scenario.
- **WPI-5-4 fixture section absent from page picker** (generator's count: 1). The generator discovered the `wpi-5-4-fixture` section was not in `main.yaml`'s page sections list and fixed it in scope. The evaluator's reflection captures the same friction from the inverse angle: the evaluator's independent session started with a draft page that had "No components added yet" and had to use Add Component before the relational fields were visible. The pattern suggests the prompt could have pre-emptively noted the section-availability constraint.

#### Effective Patterns

- **Source edits and test edits applied first-try.** The generator's reflection reports both source-line Edits and all four test-block Edits succeeded on first attempt because the files were Read before the Edit calls. The unique-match discipline (using sufficient context for old_string to be unique) held throughout. This matches the documentation-step reflection's `tool_friction: []` zero-friction shape — when files are Read first and old_string is sufficiently disambiguated, the Edit tool is highly reliable.
- **Full test suite passed first-run after edits.** 130 files / 2037 tests passed in 21.42 s with no retries. The test inversion and new loading-state tests landed cleanly with no test-side iteration.
- **Bundle rebuild completed without errors.** Both `build:free` and `build:premium` ran to completion without failures. The bundle freshness check confirmed the dist assets are newer than source.
- **All three agent-browser dropdown scenarios worked on first interaction.** Once the fixture-section gap was closed via the `main.yaml` Deviation, post-object, user, and link page-search all opened with populated results on click-without-typing on the generator's first try AND the evaluator's first try.
- **Mechanical-check first-try success at evaluator time.** Evaluator reflection reports type-check, lint, test, build, and the test-inversion `rg` audit greps all ran first-try with no retries.

#### Prompt Improvement Recommendations

Each recommendation cites which reflection supports it.

- **Generator-prompt addition: pre-flight check for `main.yaml` section-list inclusion of the verification fixture section.** Per generator-reflection friction pattern "section not appearing in component picker" (count: 1) and evaluator-reflection friction pattern "WPI-5-4 fixture section not yet added to page" (count: 1). Recommendation: when an agent-browser scenario relies on a fixture section being available via the component picker, the generator prompt should pre-flight check that `site/web/app/themes/sage/config/post-types/<page-type>.yaml` lists the fixture handle in its `sections:` array, and proactively add it as a Deviation rather than discovering the gap during browser verification. Cite: `generator-result-1.md` files-changed entry for `main.yaml`; `process-reflection-evaluator.md` second tool_friction entry. Priority: medium.
- **Evaluator-prompt addition: codify the `click + snapshot + click` pattern for custom (non-`<select>`) shadcn comboboxes.** Per generator-reflection friction pattern "agent-browser select on non-visible element" (count: 2) and evaluator-reflection friction pattern "agent-browser select command failed on combobox ref" (count: 1). Recommendation: the evaluator prompt's browser-phase section should name the LinkField link-type selector as a custom shadcn combobox (not native `<select>`) and prescribe the `snapshot -i → click @<combobox-ref> → snapshot -i → click @<option-ref>` sequence. Generalisable to any future task that interacts with shadcn comboboxes in agent-browser. Cite: `process-reflection-generator.md` third tool_friction entry; `process-reflection-evaluator.md` first tool_friction entry. Priority: medium.
- **Generator-prompt acknowledgement: accept unit-test evidence for the loading-state assertion on fast local Docker.** Per generator-reflection suggestion 3: "The loading state screenshot requirement is aspirational on fast local Docker environments". Recommendation: the generator prompt for any future browser-verification of a fast-resolving loading-spinner state should explicitly accept unit-test evidence (controlled-promise pattern) as the loading-state assertion surface, with the agent-browser screenshots documenting only the results state. Cite: `process-reflection-generator.md` third suggestion. Priority: low (the unit-test-as-evidence shape was already implicitly accepted by both generator and evaluator).
- **Agent-browser session-state friction (orchestrator-level).** The generator's "two draft pages created" (count: 1) and "draft auto-save lost component on navigation" (count: 1) frictions are agent-browser-session lifecycle issues, not prompt-improvement targets. Surface in this review for orchestrator awareness; no specific prompt edit required.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

`ftc-7-1` prescribed four lessons. Each is audited below per the three-step (prescribed / self-reported / code-evidence) verification:

- **`bundle-rebuild-precondition-for-typescript-regressions` (weight 5)**.
  - **Prescribed**: the task's `lessons` array names it (tasks/index.yaml:298).
  - **Self-reported**: generator handoff's "Lessons applied" section narrates running `npm run build:free && npm run build:premium` between source edits and agent-browser scenarios; cites resulting bundle filenames (`main-B_HZTRQG.js`, `main-DnAwv3qO.js`).
  - **Code evidence**: review-time `stat -c "%y %n"` confirms free dist `10:38:46` > source `10:37:29/10:37:30`, premium dist `11:11:32` > source. Bundles are newer than source. Evaluator's Phase 2 Bundle Freshness Check captured the same. The browser executed patched bundles, not stale ones. **Applied correctly — VERIFIED.**
- **`mock-referential-stability` (weight 3)**.
  - **Prescribed**: the task's `lessons` array names it.
  - **Self-reported**: generator handoff narrates that module-level Response constants (`POST_SEARCH_PAGE_1_BODY`, etc.) were preserved unchanged; the new loading-state tests use a controlled-promise pattern with `new Promise<Response>((resolve) => { resolveFetch = resolve })` scoped per-test.
  - **Code evidence**: `git diff` confirms module-level constants are unchanged in both test files. The inverted tests use `.clone()` against these constants. The new loading-state test's Promise is declared inside the test body (`it(...)` block), not at module level. No inline `() => ({ ... })` mock returns were introduced. **Applied correctly — VERIFIED.**
- **`discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3)**.
  - **Prescribed**: the task's `lessons` array names it.
  - **Self-reported**: generator handoff narrates the A1 + A2 sweeps at runtime and the in-scope `main.yaml` fix when the fixture-section gap surfaced during browser verification.
  - **Code evidence**: the `main.yaml` edit appears in `git diff` and is recorded as a Deviation with `pre_approved: true, budget_counted: false`. A1 + A2 rows in spec.md transitioned to Confirmed with the runtime-verification methods documented. **Applied correctly — VERIFIED.** (Note: the lesson's "no-op" application path — if A1 had been already-satisfied with no edit needed — was the path the SearchCombobox verification took, which is also correct application per the prompt-design discipline.)
- **`live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4)**.
  - **Prescribed**: the task's `lessons` array names it.
  - **Self-reported**: generator handoff explicitly states no Playwright spec was authored and that the Phase 9 spot-check (`ftc-9-1`) is the correct downstream Playwright-spec owner.
  - **Code evidence**: `git diff --name-only` shows zero `tests/e2e/` paths. Phase 1.6 of the evaluator's Source-Diff Audit confirmed the same. **Applied correctly — VERIFIED.**

All four lessons were prescribed, self-reported, and verified in code. No discrepancies.

### Suggested Actions

- **No new lessons recommended.** The four prescribed lessons captured all the load-bearing patterns this phase exercised. The bundle-rebuild discipline + mock-referential-stability + discovery-first-scope-expansion + live-repro-via-agent-browser are the canonical quartet for hook-fix tasks that touch existing tests and require browser verification on a live Docker site; no new pattern emerged that warrants its own lesson.
- **No weight adjustments recommended.** Each prescribed lesson held at its current weight: `bundle-rebuild-precondition-for-typescript-regressions` (5), `mock-referential-stability` (3), `discovery-first-scope-expansion-vs-phase-boundary-deferral` (3), `live-user-reproductions-belong-to-agent-browser-not-playwright` (4). No lesson required upweighting (none was load-bearing in an unanticipated way) or downweighting (each prescribed lesson was applied non-trivially).
- **No summary rewrites recommended.** Each lesson's one-liner summary correctly guided the task's application.
- **No deprecations recommended.** All four lessons remain actively prescribed across recent specs (per the index).
- **No merges recommended.** The four lessons cover distinct dimensions (bundle freshness, mock referential stability, discovery scope-expansion discipline, live-repro tool-choice) with minimal overlap.

A sharpening candidate worth surfacing: the **test-inversion contract pattern** the generator prompt operationalised (rename AND assertion-direction flip, NOT delete; preserve load-bearing regression-net tests like `enabled: false`) is a recurring need for bug-fix tasks that touch existing tests codifying the bug being fixed. It is currently embedded in `templates/generator/react-component.md`'s "non-JSX edge cases" applicability path via the ftc-7-1 prompt customisation. If a second similar task emerges in a future spec, the pattern should be codified as either a Test Inversion Contract subsection in the template OR a new template `templates/generator/bug-fix-with-test-inversion.md`. The Phase 7 task's success demonstrates the pattern is robust; it is not yet a lesson because one application is insufficient evidence of generalisability. (See Section 3 Recommendation 1 for the template-side proposal.)

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

`ftc-7-1` (sole substantive task) had a `task-creation-result.md` handoff. Comparison against execution outcome:

1. **Prompt effectiveness — HIGH.** The author's Test Inversion Contract section was explicit about the four exact line ranges (`usePostSearch.test.ts:93-117`, `useUserSearch.test.ts:93-116`) and the invert-not-delete boundary. The generator followed it precisely: all four tests were inverted with full assertion-direction flips; the `enabled: false` test was preserved. The author's Bundle Rebuild Precondition section was explicit about the exact command sequence; the generator ran it. The author's "What You Do NOT Do" section forbade Playwright authoring; the generator authored none. The author's SearchCombobox Verification section walked the existing code state and concluded "no edit needed"; the generator confirmed via re-read and made no edit. No generator deviation from author intent.
2. **Prompt issues — MINOR.** The generator-reflection identifies two patterns that, in retrospect, the prompt could have pre-flighted: (a) the `main.yaml` section-list gap for the verification fixture (discovered in the browser-verification phase rather than the pre-flight phase — added as a Deviation), (b) the WP admin page-list strict-mode collisions on link clicks (a known agent-browser pattern but not pre-named in the prompt). Neither caused a substantive iteration cost; both were resolvable within the same scenario. The prompt's main risks (test inversion silent deletion, bundle staleness, SearchCombobox unnecessary edit, Playwright authoring inside the task) were all addressed pre-emptively in the prompt's Concerns and Risks section.
3. **Template catalogue usage — MATCHED.** `templates/generator/react-component.md`'s "non-JSX edge cases" applicability was the correct selection for a TypeScript-hook + Vitest-test modification task that consumes mock-referential-stability and bundle-rebuild disciplines without touching JSX. The strip-and-keep pattern (strip PortalContainerProvider, primitive-availability check, AccordionContent expand-before-assert, wrapper-component bridging; keep `vi.mock` factory discipline, mock-referential-stability, bundle-rebuild precondition, agent-browser session pattern) was appropriate. No gaps surfaced that the generator had to fill ad hoc.
4. **Validations accuracy — CORRECT.** The validations array `[type-check, lint, test, build, browser]` matched the task shape. All five caught the relevant signal at evaluator time. No check was unnecessary; no check was missing. The exclusion of `php-test`, `lint-config`, `lint-config-field-types`, `build:free`, `build:premium` was correct per the diff's scope (no PHP, no theme/field-type YAML beyond the Deviation, no need to dispatch per-tier builds separately when `build` covers both).

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ftc-7-1 | `templates/base/standard-pipeline.yaml` | 5 (generator-template adapted for non-JSX hook + Vitest changes; Test Inversion Contract added; A1-already-satisfied with conditional in-scope-fix path; evaluator template adapted to strip Playwright/PHP/orphan-reference; evaluator Test Inversion Audit step added; browser phase scoped to single PREMIUM site only) | None — all customisations covered the gaps they claimed to cover; generator did not need to fill additional gaps the manifest didn't anticipate. |

### Pattern Observations

Phase 7 is a single-substantive-task phase, so cross-task pattern observations within the phase are not applicable. Cross-phase pattern observations against the broader spec are:

- **Customisation candidates** (2+ tasks across the spec): The Test Inversion Contract pattern (used in ftc-7-1) is currently a one-off customisation. If a second similar task emerges (a bug-fix task that touches existing tests codifying the bug being fixed), this would qualify as a customisation candidate for `templates/generator/react-component.md`. Phase 8 (ftc-8-1, ftc-8-2 — kitchen-sink extension) and Phase 9 (ftc-9-1 — Playwright spot-check) do not touch existing tests that codify a bug, so the pattern is unlikely to recur within this spec. The reuse boundary will likely emerge in a different spec.
- **Context removal candidates**: None observed. The task-creation handoff explicitly used the "static context declined for canonical project files" discipline — every file the generator/evaluator interacted with was named inline with absolute project paths, no static-context briefing in the task folder. The discipline worked (no context-staleness friction in reflections).
- **Optional step candidates**: None observed. All five validations (type-check, lint, test, build, browser) were load-bearing.
- **Handoff format candidates**: None observed. Generator, evaluator, and documentation handoffs all conformed to their respective templates without parser-friction in the downstream agent.

### Specific Recommendations

**Recommendation 1** (priority: low)
- **Template**: `templates/generator/react-component.md`
- **Change**: Consider adding a Test Inversion Contract subsection to the "non-JSX edge cases" applicability path, codifying the invert-rename-flip-assertions pattern (vs the silent-delete failure mode) for bug-fix tasks that touch existing tests codifying the bug being fixed. Reference shape: explicit before-and-after assertion example, the four-step rename-and-flip checklist, the load-bearing-test-preservation rule (e.g., `enabled: false` must NOT be deleted).
- **Evidence**: ftc-7-1's prompt operationalised this pattern via inline customisation (5 manifest customisations); the generator followed it precisely. The pattern would compound value across future bug-fix tasks but only if a second instance materialises.
- **Rationale**: one application is insufficient evidence of generalisability — defer codification until a second similar task surfaces in a different spec.

**Recommendation 2** (priority: medium)
- **Template**: `templates/evaluator/prompt.md`
- **Change**: Consider codifying the "Pre-Dispatch Environmental Checks" block to include a named **Bundle Freshness Check** subsection. The subsection should prescribe the `stat -c "%y %n" <dist-paths> <src-paths>` comparison and define the pass condition (dist timestamps newer than source). Optionally, the subsection could include a fall-through path: if the check fails, re-run `npm run build:free && npm run build:premium` and re-verify before proceeding to agent-browser scenarios.
- **Evidence**: ftc-7-1's evaluator prompt operationalised this as a Phase 2 Bundle Freshness Check; the check ran successfully and caught no fresh issue (the generator had already rebuilt). The pattern is reusable for any future hook/component fix task that requires agent-browser verification of a bundled JS edit. The `bundle-rebuild-precondition-for-typescript-regressions` lesson (weight 5) is the canonical reference; codifying its evaluator-side mechanical check would lower the iteration cost for any future task that consumes the lesson.
- **Rationale**: medium priority because the pattern is structurally generalisable (any TS-bundle edit + browser verification combination requires it), but the current customisation-per-task shape is also workable. The benefit is reduced prompt-authoring friction for future tasks; the cost is template-bloat if the pattern proves task-specific in ways the current evidence does not yet surface.

**Recommendation 3** (priority: medium)
- **Template**: `templates/evaluator/prompt.md` (browser phase) or `templates/generator/react-component.md` (agent-browser section)
- **Change**: Add a named subsection for **shadcn custom-combobox interaction pattern**. Prescribe: when interacting with a shadcn `<Combobox>` (not native `<select>`), use `snapshot -i → click @<combobox-ref> → snapshot -i → click @<option-ref>` rather than `select @<combobox-ref> '<option-value>'`. The `select` agent-browser action only works on native `<select>` elements; custom comboboxes require the click-snapshot-click sequence.
- **Evidence**: ftc-7-1 generator hit "select on non-visible element" friction (count: 2), evaluator hit "select command failed on combobox ref" (count: 1). Both reflections explicitly suggest codifying the click-snapshot-click pattern.
- **Rationale**: medium priority because shadcn comboboxes are widespread in the codebase (LinkField, PostObjectField field-type pickers, etc.), so the pattern will recur. The current cost is one friction-per-task; the pattern is mechanical and easy to codify.

---

## Phase 7-Specific Analyses

### Appendix A.1 — Hook-Edit Verification

Direct Read of `src/hooks/usePostSearch.ts` lines 40-54 and `src/hooks/useUserSearch.ts` lines 42-56 confirms:

- **Condition (a) — length-gate removed**: PASS. Line 48 of usePostSearch.ts reads `enabled,` (post-fix shape); line 50 of useUserSearch.ts reads `enabled,`. Neither contains `&& search.trim().length > 0`. Confirmed via Read.
- **Condition (b) — prop-driven `enabled` preserved**: PASS. Both hooks destructure `enabled = true` at the function signature level (usePostSearch.ts via `const { ..., enabled = true } = options`; useUserSearch.ts:43 destructures `enabled = true` from options). The bare `enabled,` shape in the useInfiniteQuery config passes the destructured prop through. Callers can still pass `enabled: false` to disable the query.
- **Condition (c) — inline comment describes new behaviour**: PASS. usePostSearch.ts:46-47 reads `// Empty search returns the first page of /wp/v2/search results — opening / // a dropdown without typing surfaces the loading state and result list.` useUserSearch.ts:48-49 reads the same shape with `/wp/v2/users` substituted. Both reference "first page" / WP REST behaviour, not the pre-fix "typeahead requires intent" phrasing.
- **Condition (d) — `useTermSearch.ts` NOT modified**: PASS. `git diff c8af8782~1..c8af8782 -- src/hooks/useTermSearch.ts` returns empty output. The reference pattern is intact. Reviewer-time Read of `useTermSearch.ts:42-48` confirms the canonical `enabled,` shape that the fix brings usePostSearch and useUserSearch into alignment with.

All four conditions hold. No High finding surfaced.

### Appendix A.2 — Test Inversion Verification (Canonical Critical-Eligible Dimension)

This is the highest-severity audit for Phase 7. Silent deletion of the four "empty-search gate" tests would compile, lint, test, build, and browser-pass while quietly evaporating the unit-level regression-net for the fix.

**Audit 1 — old assertion strings (expected zero hits)**:

```
$ rg -n "empty-search gate|empty-search disabled|does not call apiFetch when search is empty|does not call apiFetch when search is whitespace" src/hooks/usePostSearch.test.ts src/hooks/useUserSearch.test.ts
```

Result: **zero hits**. The old bug-codifying assertion strings are gone.

**Audit 2 — new positive-direction strings (expected three hits per file)**:

```
$ rg -n "exposes loading=true during in-flight empty-search fetch|calls apiFetch with search=" src/hooks/usePostSearch.test.ts src/hooks/useUserSearch.test.ts
```

Result (6 hits, 3 per file):
- `src/hooks/usePostSearch.test.ts:93` — `calls apiFetch with search="" when search is empty (dropdown-open fetches first page)`
- `src/hooks/usePostSearch.test.ts:110` — `calls apiFetch with search="   " when search is whitespace-only`
- `src/hooks/usePostSearch.test.ts:127` — `exposes loading=true during in-flight empty-search fetch`
- `src/hooks/useUserSearch.test.ts:93/110/127` — same shape mirrored

**Audit 3 — `enabled: false` test preserved (expected two hits)**:

```
$ rg -n "does not call apiFetch when enabled is false" src/hooks/usePostSearch.test.ts src/hooks/useUserSearch.test.ts
```

Result (2 hits):
- `src/hooks/usePostSearch.test.ts:146`
- `src/hooks/useUserSearch.test.ts:146`

**Body verification of the inverted + new tests** (via the git diff captured in this review session):

- `usePostSearch.test.ts:93-108` — `search: ''`, asserts `mockApiFetch.toHaveBeenCalledTimes(1)`, asserts `url.searchParams.get('search')).toBe('')`, asserts `result.current.results).toHaveLength(2)`. Direction correctly flipped.
- `usePostSearch.test.ts:110-125` — `search: '   '` (whitespace), asserts `toHaveBeenCalledTimes(1)`, asserts `url.searchParams.get('search')).toBe('   ')`, asserts `result.current.results).toHaveLength(2)`. Direction correctly flipped.
- `usePostSearch.test.ts:127-144` — controlled-promise pattern: `new Promise<Response>((resolve) => { resolveFetch = resolve })`, `mockApiFetch.mockReturnValueOnce(fetchPromise)`, `await waitFor(() => expect(result.current.loading).toBe(true))`, then `resolveFetch!(new Response(...))`, then `await waitFor(() => expect(result.current.loading).toBe(false))`. Both transitions asserted.
- `useUserSearch.test.ts:93/110/127` — mirrors of the above with `USER_SEARCH_RESPONSE_PAGE_1.clone()` and `useUserSearch({ search: '' })`.

All three audits PASS. The canonical BLOCK condition (silent deletion) did NOT manifest. The canonical Critical sub-condition (`enabled: false` test removed) did NOT manifest. The Medium-severity sub-condition (loading-state test uses fake timers instead of controlled-promise) did NOT manifest — the controlled-promise pattern is used. **CLOSED — no finding.**

### Appendix A.3 — Bundle Freshness at Browser-Verification Time

**Evaluator-time check (per evaluator-result-1.md Phase 2)**:

```
2026-05-27 10:38:46  site/.../wp-component-editor/dist/assets/main-B_HZTRQG.js       (free)
2026-05-27 11:11:32  site/.../wp-component-editor-pro/dist/assets/main-DnAwv3qO.js   (premium, rebuilt during eval run)
2026-05-27 10:37:29  src/hooks/usePostSearch.ts
2026-05-27 10:37:30  src/hooks/useUserSearch.ts
```

Both bundles newer than both sources. The free bundle was rebuilt by the generator before the browser verification step; the premium bundle was additionally rebuilt during the evaluator's `npm run build` call.

**Review-time independent verification (this review session)**:

```
$ stat -c "%y %n" site/web/app/plugins/wp-component-editor/dist/assets/main-*.js site/web/app/plugins/wp-component-editor-pro/dist/assets/main-*.js
2026-05-27 10:38:46.917765401 +0100  .../wp-component-editor/dist/assets/main-B_HZTRQG.js
2026-05-27 11:11:32.495475532 +0100  .../wp-component-editor-pro/dist/assets/main-DnAwv3qO.js

$ stat -c "%y %n" src/hooks/usePostSearch.ts src/hooks/useUserSearch.ts
2026-05-27 10:37:29.154192726 +0100  src/hooks/usePostSearch.ts
2026-05-27 10:37:30.850864616 +0100  src/hooks/useUserSearch.ts
```

Timestamps identical to evaluator capture. The reviewer's `npm run build` re-ran cleanly and produced the same premium bundle filename hash (`main-DnAwv3qO.js`) — the build output is deterministic. Bundle freshness CONFIRMED. **CLOSED — no finding.**

### Appendix A.4 — SearchCombobox Untouched (Assumption A1 Resolution)

**Git-log check for SearchCombobox edits in Phase 7's commit graph**:

```
$ git log --oneline -5 -- src/components/ui/search-combobox.tsx
01c7ea58 [wpi-5-3]: refactor - Complete TanStack Query migration; delete useContentSearch
93ba3ddd [wpi-5-2]: refactor - Migrate PostObjectField + TaxonomyField to typed TanStack Query hooks
ec0d35ac [ur-2a-3] Convert relational fields to object storage
7c6b85a3 [ur-2-1] Convert LinkField and BlockPaddingField to object storage
779bc8a1 [wf-6.1-6] Fix LinkField page title loss on reload (review M1)
```

The five most recent commits to `search-combobox.tsx` are all from prior specs (wpi-5-3, wpi-5-2, ur-2a-3, ur-2-1, wf-6.1-6). No `[ftc-7-1]` or `[ftc-7-review]` commit appears. SearchCombobox was NOT touched by Phase 7.

**Current-state verification (review-time Read)**:

- Line 130: `const showDropdown = open && (loading || error || results.length > 0 || inputValue.length > 0)`. **`loading` IS part of the `showDropdown` OR-chain — confirmed.**
- Lines 191-195:
  ```tsx
  {loading && (
    <div className="flex items-center justify-center py-2" data-testid="search-loading">
      <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
    </div>
  )}
  ```
  **The `<Loader2 .../>` spinner IS rendered when `loading` is true — confirmed.**

**Spec.md A1 row status**: Updated from Pending to Confirmed (confirmed via `git diff <phase-7-start>..HEAD -- spec.md`). The Validated When column reads `Phase 7 (ftc-7-1)`; the Validation Method and Outcome columns are populated with concrete evidence. **CLOSED — no finding.**

### Appendix A.5 — Caller Components Untouched (Assumption A2 Resolution)

**Git-log check for caller-component edits in Phase 7's commit graph**:

```
$ git log --oneline -5 -- src/components/fields/PostObjectField.tsx src/components/fields/UserField.tsx src/components/fields/LinkField.tsx
01c7ea58 [wpi-5-3]: refactor - Complete TanStack Query migration; delete useContentSearch
93ba3ddd [wpi-5-2]: refactor - Migrate PostObjectField + TaxonomyField to typed TanStack Query hooks
ec0d35ac [ur-2a-3] Convert relational fields to object storage
7c6b85a3 [ur-2-1] Convert LinkField and BlockPaddingField to object storage
779bc8a1 [wf-6.1-6] Fix LinkField page title loss on reload (review M1)
```

The five most recent commits to the caller components are all from prior specs. No `[ftc-7-1]` or `[ftc-7-review]` commit appears. The three callers were NOT touched by Phase 7.

**Spec.md A2 row status**: Updated from Pending to Confirmed (confirmed via `git diff -- spec.md`). The Validation Method column documents the `rg "usePostSearch|useUserSearch" src/` sweep enumerating PostObjectField:67, LinkField:79, UserField:55 with no `enabled: false` length-gate dependency. The Outcome column documents that all three callers depend solely on the prop-driven `enabled` flag. **CLOSED — no finding.**

### Appendix A.6 — Acceptance Criterion #8 Closure (agent-browser half)

AC #8 reads: *"Opening a post-object, user, or link dropdown without typing triggers a fetch and shows a loading state followed by a result list (verified via agent-browser on the premium Docker site AND via the Phase 9 spot-check)."*

The agent-browser half is Phase 7's responsibility. The Phase 9 half (synthetic Playwright spec) is `ftc-9-1`'s deliverable.

**Generator handoff scenarios**: three scenarios (post-object, user, link page-search) with six checkpoint screenshots referenced under absolute paths in the generator-result-1.md "Agent-Browser Verification Screenshots" section.

**Evaluator handoff confirmation**: evaluator-result-1.md `browser_checkpoints` array enumerates the same six scenarios (`eval-checkpoint-01` through `eval-checkpoint-06`) all marked `status: passed`. The evaluator independently re-ran the three scenarios on the premium docker site and captured the same shape (combobox `[expanded]` with populated options visible in the snapshot).

**Screenshot existence on disk** (review-time check):

```
$ ls .context/praxis/specs/field-type-coverage-audit/tasks/ftc-7-1/handoffs/screenshots/
checkpoint-01-post-object-loading.png  checkpoint-04-user-results.png
checkpoint-02-post-object-results.png  checkpoint-05-link-loading.png
checkpoint-03-user-loading.png         checkpoint-06-link-results.png
eval-checkpoint-01-post-object-loading.png  eval-checkpoint-04-user-results.png
eval-checkpoint-02-post-object-results.png  eval-checkpoint-05-link-loading.png
eval-checkpoint-03-user-loading.png         eval-checkpoint-06-link-results.png
```

**12 screenshots** present (six generator-side + six evaluator-side). Exceeds the prompt's "at least six" expected count. The loading-state checkpoints (01/03/05) are identical in pixel-byte size to the corresponding results screenshots (02/04/06) per the generator's note that the local Docker network resolved the fetch before `agent-browser screenshot` could execute — this is the expected behaviour for fast local Docker and is independently covered at the code level by the `exposes loading=true during in-flight empty-search fetch` unit tests.

**AC #8 agent-browser half: CLOSED.** The Playwright half remains open and is owned by `ftc-9-1` per the spec's Implementation Phases table.

---

## Recommendation: APPROVE

Phase 7 closes Acceptance Criterion #8's agent-browser half cleanly. The single substantive task (`ftc-7-1`) delivered the narrowest possible fix shape — two source-line edits, four test inversions with full assertion-direction flips, two new loading-state tests with the correct controlled-promise pattern, three agent-browser scenarios passing on the premium docker site. All four prescribed lessons applied correctly. The bundle freshness check passed at both evaluator and review time. The canonical BLOCK condition (silent deletion of the four "empty-search gate" tests OR removal of the `enabled: false` regression-net) did NOT manifest. The canonical REQUEST_CHANGES conditions (A.1 hook-edit scope drift, A.3 bundle freshness failure, A.4/A.5 unexplained SearchCombobox/caller edits, A.6 AC #8 closure gap) did NOT manifest. Assumptions A1 and A2 both transitioned from Pending to Confirmed in spec.md with code-read evidence and concrete validation methods recorded. Validation gates re-ran clean at review time (type-check, lint, 130/130 test files / 2037/2037 tests, build).

Three template-catalogue recommendations were surfaced (Section 3) for orchestrator consideration:

- **R1 (low priority)**: codify the Test Inversion Contract pattern in `templates/generator/react-component.md`'s "non-JSX edge cases" path if a second similar task surfaces in a future spec.
- **R2 (medium priority)**: codify the Bundle Freshness Check as a named subsection in `templates/evaluator/prompt.md`'s Pre-Dispatch Environmental Checks block.
- **R3 (medium priority)**: codify the shadcn custom-combobox click-snapshot-click interaction pattern in the evaluator template's browser-phase section.

None of these recommendations block the phase closure.

No Section 1 findings of any severity were surfaced. **APPROVE** with no remediation required.
