# Review — wpi-5-review: Phase 5 review — TanStack Query migration for relational fields

You are conducting a phase review of Phase 5 of the `wordpress-integrations` spec. Phase 5 ships the TanStack Query migration across four implementation tasks:

- **`wpi-5-1`** added `@tanstack/react-query` and `@wordpress/api-fetch` as dependencies, created `src/lib/apiFetchClient.ts` (root URL + nonce + reactive 403 middleware + WP Heartbeat tick listener) and `src/lib/queryClient.ts` (QueryClient factory with `staleTime: 30_000`, `refetchOnWindowFocus: true`, `refetchOnMount: 'always'`, `placeholderData: keepPreviousData`, retry predicate suppressing replay on `rest_cookie_invalid_nonce`), wired middleware registration into `src/main.tsx` synchronously before `createRoot(...).render(...)`, and mounted `<QueryClientProvider>` inside `<WordPressProvider>` in `src/App.tsx`. Vitest coverage targets the middleware module's Heartbeat mutation, replay path, dual-shape err discrimination, and idempotency.

- **`wpi-5-2`** introduced two typed hooks (`src/hooks/usePostSearch.ts`, `src/hooks/useTermSearch.ts`) on `useInfiniteQuery` with the canonical `['wp', entity, filters]` query-key shape, then migrated `PostObjectField.tsx` and `TaxonomyField.tsx` to consume them. The hooks read `X-WP-TotalPages` via `apiFetch({ parse: false })` and discriminate err via `err instanceof Response`. The SearchCombobox UI binding contracts were preserved. `useContentSearch` remained live for the still-unmigrated consumers (User, Menu, Link).

- **`wpi-5-3`** introduced two more typed hooks (`src/hooks/useUserSearch.ts` on `useInfiniteQuery`; `src/hooks/useMenuList.ts` on `useQuery`), migrated the remaining three consumers (UserField, MenuField, LinkField — the fifth was a Phase 5 discovery beyond project-plan.md's named four), then DELETED `src/hooks/useContentSearch.ts` and `src/hooks/useContentSearch.test.tsx`. `rg useContentSearch src/` returns zero — the canonical refactor-replaces signature.

- **`wpi-5-4`** ran the browser-validation gate against the free docker site via agent-browser: per-field dropdown-open / mount / focus refetch observations across all five fields (PostObject, Taxonomy, User, Menu, Link), plus the architecture-anchor stale-nonce simulation that exercised the reactive 403 middleware + admin-ajax fresh-nonce path + QueryClient retry predicate end-to-end. No source-code changes.

Together these four tasks close the spec's Phase 5 acceptance criterion: "All four relational fields use useInfiniteQuery (or useQuery for menu), refetch on focus, refetch on mount, and recover gracefully from a stale nonce." Plus the cross-cut: LinkField's page-search was migrated alongside (scope expansion approved at phase narration). The spec's architectural anchor for Phase 5 — "TanStack Query as the relational-field substrate" — is realised: four fields each rolled their own state-handling before; now they consume typed hooks built on a shared `apiFetch` substrate with consistent loading/error UX, nonce-refresh, and window-focus refetching.

This review adapts `.context/praxis/templates/review/phase-review.md`. The three-section spine (Section 1 Code Findings / Section 2 Lesson Recommendations / Section 3 Template Catalogue Recommendations) is NON-NEGOTIABLE. Phase 5-specific dimensions are layered as appendices after Section 3 and before the final Recommendation, following the canonical phase-review adaptation pattern (Phase 4's `wpi-4-review/review/prompt.md` is the worked example).

## Working Directory

```
/data/projects/wp-component-editor/
```

Prefix `cd /data/projects/wp-component-editor/ && ...` for any Bash invocation that depends on a specific cwd.

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` from Bash. Use the Grep tool (ripgrep under the hood), or call `rg` directly. For literal-brace or regex-metacharacter searches, use `rg -F`.

## Context

You are reviewing phase `5` of spec `wordpress-integrations`. The spec directory is at `.context/praxis/specs/wordpress-integrations/`.

### Context Loading Procedure

Load context in this order:

1. **Task index**: `.context/praxis/specs/wordpress-integrations/tasks/index.yaml`. Identify all Phase 5 tasks: `wpi-5-1`, `wpi-5-2`, `wpi-5-3`, `wpi-5-4`, and this review task. Note statuses, complexity, deviations, and `lessons` fields.

2. **Progress sessions**: `.context/praxis/specs/wordpress-integrations/progress/index.yaml`. Filter the `sessions` array for entries whose `task_id` matches any Phase 5 task. Read every matching session `.md` file.

3. **Task-creation handoffs**: For each of `wpi-5-1`, `wpi-5-2`, `wpi-5-3`, `wpi-5-4`, read `tasks/{task-id}/handoffs/task-creation-result.md`.

4. **Generator and evaluator handoffs**: For each task, read the latest `tasks/{task-id}/handoffs/generator-result*.md` and `evaluator-result*.md`. The generators' Deviations sections are load-bearing — especially wpi-5-1 (QueryClientProvider placement, cmsData passing, Heartbeat PHP filter) and wpi-5-3 (capability-gate placement, MenuField staleTime, SearchResult cleanup, LinkField shape).

5. **Process reflections**: Read every `tasks/{task-id}/handoffs/process-reflection-*.md` for all four implementation tasks (twelve files total). Aggregate friction patterns for Process Observations.

6. **Previous review check**: Glob `.context/praxis/specs/wordpress-integrations/reviews/phase-5-review.md` and `.../phase-5-re-review.md`. If present, this is a re-review; filter progress for `type: review-fix` sessions related to this phase.

7. **Git history**: `cd /data/projects/wp-component-editor/ && git log --oneline` to find Phase 5's commits. Identify the phase-start commit (the first commit touching `tasks/wpi-5-1/` or any Phase 5 deliverable file) and end commit (HEAD if no re-review).

8. **Git diff**: For a non-re-review:

   ```
   cd /data/projects/wp-component-editor/ && git diff <phase-5-start-commit>..HEAD
   ```

   For a re-review, scope to remediation commits.

9. **Lessons**: `.context/praxis/lessons/index.yaml` plus the detail files for the six prescribed lessons across Phase 5:
   - `.context/praxis/lessons/wp-apifetch-parse-false-rejects.md` (wpi-5-1)
   - `.context/praxis/lessons/mock-referential-stability.md` (wpi-5-2)
   - `.context/praxis/lessons/refactors-replace.md` (wpi-5-3)
   - `.context/praxis/lessons/predecessor-scaffolding-cleanup-at-contract-shift.md` (wpi-5-3)
   - `.context/praxis/lessons/live-user-reproductions-belong-to-agent-browser-not-playwright.md` (wpi-5-4)
   - `.context/praxis/lessons/acceptance-criteria.md` (wpi-5-4)

10. **Config**: `.context/praxis/config/commands.json` (validation commands; relevant for Appendix E's docker-site URLs and credentials).

11. **Deliverables themselves**: Read the post-phase files in full before drafting findings:
    - `src/lib/apiFetchClient.ts` (the foundation module)
    - `src/lib/queryClient.ts` (the QueryClient factory)
    - `src/lib/apiFetchClient.test.ts` (the foundation tests)
    - `src/main.tsx` (the middleware-registration wiring)
    - `src/App.tsx` (the QueryClientProvider mount)
    - `src/hooks/usePostSearch.ts` + `useTermSearch.ts` + `useUserSearch.ts` + `useMenuList.ts`
    - Colocated tests for all four hooks
    - `src/components/fields/PostObjectField.tsx` + `TaxonomyField.tsx` + `UserField.tsx` + `MenuField.tsx` + `LinkField.tsx` (all five migrated field components)
    - Updated tests for those field components
    - `package.json` + the lockfile (confirm the two new deps shipped at the expected versions)
    - `.context/praxis/specs/wordpress-integrations/tasks/wpi-5-4/handoffs/screenshots/` (browser-test evidence)
    - `.context/praxis/specs/wordpress-integrations/spec.md` (the Requirements section's "TanStack Query migration (Phase 5)" subsection AND the Assumption Validation Log — specifically row A5)
    - Confirm `src/hooks/useContentSearch.ts` and `src/hooks/useContentSearch.test.tsx` are GONE (`ls` returns no-such-file)

## How to Work

### Analysis Dimensions

Analyze all changes across these dimensions:

- **Middleware-bootstrap discipline (the architectural anchor)**: `apiFetch.use(...)` calls live in module-level synchronous code (in `src/lib/apiFetchClient.ts` or `src/main.tsx`), NOT inside a React effect. The first call to `apiFetch()` from any query hook MUST find the chain already populated. If middleware is registered in a `useEffect`, the first render's queries fire unauthenticated. Verify the registration site is in `src/main.tsx`'s top-level code, before `createRoot(...).render(...)`.

- **Reactive 403 middleware single-replay guarantee**: The middleware MUST replay exactly once per stale-nonce event, then surface the error. A replay loop (infinite replays on persistent 403) is a CRITICAL finding — DoS risk against admin-ajax.php. The QueryClient's retry predicate (`err?.code !== 'rest_cookie_invalid_nonce'`) is the second layer of defence. Both must be correct.

- **Dual-shape err discrimination (per wp-apifetch-parse-false-rejects)**: The `isStaleNonceError(err)` helper (or equivalent) must handle BOTH `err instanceof Response` (when `parse: false`) AND `err` being a plain WP_Error-shaped object (when `parse: true`). Either-branch-missing is a HIGH finding because the failure mode is silent (tests pass against one shape, production hits the other shape).

- **QueryClient config fidelity to spec**: The QueryClient factory's `defaultOptions.queries` block must match the spec's Phase 5 Requirements section verbatim: `staleTime: 30_000`, `refetchOnWindowFocus: true`, `refetchOnMount: 'always'`, `placeholderData: keepPreviousData`, retry predicate suppressing replay on rest_cookie_invalid_nonce. Any drift is a HIGH finding because the spec's acceptance criterion ("always-live + recover from stale nonce") drops out of these literal values.

- **MenuField staleTime anti-pattern**: `useMenuList` MUST NOT set `staleTime: Infinity` (or any large per-query override). The QueryClient default of 30s is the cache-coherence story; Infinity defeats `refetchOnWindowFocus`. This is a HIGH finding if present because the spec's "always-live" requirement on MenuField fails silently.

- **useContentSearch deletion-completeness (the refactor-replaces signature)**: `rg useContentSearch src/` MUST return zero. `ls src/hooks/useContentSearch.ts` and `ls src/hooks/useContentSearch.test.tsx` MUST return no-such-file. If either returns non-zero, the refactor-replaces lesson (weight 4) is violated — partial deletion is worse than no deletion (dead code + passing-but-misleading tests).

- **LinkField cross-cut discipline (per discovery-first-scope-expansion-vs-phase-boundary-deferral)**: LinkField was the discovered fifth `useContentSearch` consumer. Its migration was folded into wpi-5-3's scope (not deferred). The wpi-5-3 task-creation-result and the wpi-5-3 generator handoff name the cross-cut explicitly. If the handoff frames LinkField as a follow-on task or out-of-budget item, flag as MEDIUM finding — the discovery-first scope expansion is the correct discipline.

- **Cross-task scaffolding cleanup discipline (per predecessor-scaffolding-cleanup-at-contract-shift)**: wpi-5-2 intentionally left `useContentSearch` live as scaffolding for the still-unmigrated consumers; wpi-5-3 included the cleanup in scope (the deletion). The wpi-5-3 generator handoff must name this cross-task discipline. If the handoff frames the deletion as a stand-alone task with no cross-task framing, flag as MEDIUM finding.

- **Mock-referential-stability discipline (per mock-referential-stability, weight 2)**: Vitest tests for the four new hooks AND the updated field-component tests use module-level constants for mock return values, not inline objects passed to `mockReturnValue(...)`. Read each test file and audit. The risk: inline-object mocks in components that put hook returns in dep arrays trigger infinite re-render loops. Two-task application across wpi-5-2 and wpi-5-3 should reinforce the lesson; surface in Section 2 if the pattern was applied consistently and is worth promoting.

- **Stale-nonce browser-test evidence (per acceptance-criteria + live-user-reproductions-belong-to-agent-browser-not-playwright)**: The wpi-5-4 browser-test report MUST include the three-request sequence (403 → admin-ajax → 200) transcribed verbatim from the network panel, with a screenshot of the dropdown populated after replay. Weak evidence (paraphrased "it worked") is a HIGH finding because the stale-nonce simulation is the architecture-anchor validation. No Playwright spec authored — confirm via `git status` + `git diff`.

- **No-Playwright discipline**: Confirm no `.spec.ts` files under `tests/e2e/` were added during Phase 5. Per `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4), agent-browser is the gate; Playwright is a separate downstream task.

- **Bundle-growth measurement**: The wpi-5-1 evaluator measured the main-bundle gzipped size delta. Confirm it lands in the 10–15 KB band (the spec's expected footprint). Outliers warrant a finding for investigation.

- **Spec acceptance-criteria mapping**: For each Phase 5 task, the documentation step's session entry maps observations to the spec's acceptance criteria. Confirm the mapping is complete: "all four relational fields use useInfiniteQuery (or useQuery for menu)" → wpi-5-2/wpi-5-3 deliverables; "refetch on focus + refetch on mount" → QueryClient config + wpi-5-4 evidence; "recover gracefully from a stale nonce" → wpi-5-1 middleware + wpi-5-4 evidence.

- **Assumption A5 status**: Spec.md row A5 ("Heartbeat-based proactive nonce refresh handles the common case; reactive fallback is rare") was Phase 5's validation point. Confirm A5 has been updated by the wpi-5-4 documentation step to `Confirmed`, `Partially Confirmed`, or `Invalidated`. A row still `Pending` after Phase 5 closes is a Medium finding unless the wpi-5-4 documentation step explicitly explained why the Heartbeat layer could not be exercised (e.g., the WP install doesn't expose `rest_nonce` in tick payloads and the PHP filter was not added).

- **Boundary discipline across tasks**: Each task's scope-boundary contract:
  - wpi-5-1: foundation only; no field component changes; no useContentSearch changes.
  - wpi-5-2: PostObjectField + TaxonomyField only; useContentSearch coexists.
  - wpi-5-3: UserField + MenuField + LinkField; useContentSearch deleted at end.
  - wpi-5-4: no source-code changes; read-only validation.

  Any violation surfaced by `git diff <phase-5-start>..HEAD` is a HIGH finding.

- **Lessons enumeration discipline**: Audit each task's generator handoff for correct lesson enumeration. Lessons arrays:
  - wpi-5-1: `[wp-apifetch-parse-false-rejects]`
  - wpi-5-2: `[mock-referential-stability]`
  - wpi-5-3: `[refactors-replace, predecessor-scaffolding-cleanup-at-contract-shift]`
  - wpi-5-4: `[live-user-reproductions-belong-to-agent-browser-not-playwright, acceptance-criteria]`

  Each handoff must enumerate by id with grounding artefacts. Generic "No lessons were prescribed" or paraphrased enumeration is a MEDIUM finding per affected handoff.

## Output Format

Write your review to `.context/praxis/specs/wordpress-integrations/reviews/phase-5-review.md` (or `phase-5-re-review.md` if this is a re-review). Mirror the three-section structure from `templates/review/phase-review.md` verbatim. Do NOT collapse the three sections into a flat numbered list — that pattern erases the structural spine the human-decision step depends on.

### Section 1: Code Findings

Group findings by severity (Critical / High / Medium / Low). One numbered finding per row. Each finding includes:

- **Title** (short, locator-rich, e.g., "Reactive 403 middleware: missing single-replay guarantee at src/lib/apiFetchClient.ts:NN")
- **Severity**
- **File / line** (`src/lib/...:NN-NN`)
- **Description** (what is wrong / what the contract was)
- **Suggested fix** (concrete)
- **Lesson reference** (if relevant)

Include a **Process Observations** subsection at the end of Section 1 aggregating friction patterns from the process reflections (iteration counts per task, agent-browser stability, lockfile churn, StrictMode dev-mode double-invoke concerns).

### Section 2: Lesson Recommendations

Recommend additions or modifications to `.context/praxis/lessons/`. Phase 5 candidates:

- Reinforcement of `wp-apifetch-parse-false-rejects` across two task applications (wpi-5-1 middleware + wpi-5-2/5-3 hook catches) — weight increase candidate if the discipline held consistently.
- Reinforcement of `mock-referential-stability` across two tasks (wpi-5-2 + wpi-5-3) — weight increase candidate.
- New lesson candidate: "Cross-task migration with scaffolding cleanup at contract shift" if Phase 5's wpi-5-2 → wpi-5-3 sequencing demonstrates a recurring pattern beyond what `predecessor-scaffolding-cleanup-at-contract-shift` already captures.

If no new lessons recommended, state "No new lessons recommended." Section 2 must still appear in the report — empty subsections still keep their headings.

### Section 3: Template Catalogue Recommendations

Recommend additions or modifications to `.context/praxis/templates/`. Phase 5 candidates:

- New `templates/generator/react-component-with-tanstack-query.md` if the wpi-5-2 / wpi-5-3 hook authoring revealed a sufficiently distinct pattern beyond `react-component.md`.
- Update to `templates/browser-testing/form-interaction.md` if wpi-5-4's stale-nonce simulation pattern is widely applicable.
- Update to `templates/evaluator/prompt.md` if the deletion-completeness mechanical-gate pattern from wpi-5-3 (a Phase 1.5 sweep) is a useful generalisation.

If no new patterns recommended, state "No new patterns recommended." Section 3 must still appear.

### Appendices (Phase 5-specific dimensions)

Layered AFTER Section 3 and BEFORE the final Recommendation, under a single `## Phase 5-Specific Analyses` heading. Each appendix follows the worked-example template below — about 100–250 words per appendix, structured for cross-cycle comparability.

Phase 4's review (`/data/projects/wp-component-editor/.context/praxis/specs/wordpress-integrations/reviews/phase-4-review.md`) shows the canonical appendix structure — read it as a reference for tone, citation density, and verdict format.

#### Appendix A — Reactive 403 middleware architecture audit

```markdown
## Appendix A — Reactive 403 middleware architecture audit

**Verdict**: PASS | WEAK | FAIL

**Single-replay guarantee** (src/lib/apiFetchClient.ts:NN-NN):
- <quote the catch block + replay call>
- Replay-count discipline: <description of the local flag or variable preventing recursion>

**Dual-shape err discrimination** (src/lib/apiFetchClient.ts:NN-NN, isStaleNonceError function):
- `err instanceof Response` branch: <code excerpt>
- WP_Error-shape branch: <code excerpt>
- Both branches tested in src/lib/apiFetchClient.test.ts:NN-NN? <yes/no>

**Nonce-mutation reference pattern** (src/lib/apiFetchClient.ts:NN):
- Module-scope reference: <var name + how it's declared>
- Heartbeat listener mutation: <quote the assignment>
- Reactive middleware mutation: <quote the assignment>
- Are both mutations on the same reference? <yes/no>

**Findings**: <enumerate any deviations from the contract; cite severity>
```

#### Appendix B — QueryClient configuration audit

```markdown
## Appendix B — QueryClient configuration audit

**Verdict**: PASS | DRIFT | FAIL

**Config values** (src/lib/queryClient.ts:NN-NN):

| Key                       | Code value          | Spec value (Phase 5 Requirements) | Match? |
|---------------------------|---------------------|-----------------------------------|--------|
| staleTime                 | <quote>             | 30_000                            | ✓/✗    |
| refetchOnWindowFocus      | <quote>             | true                              | ✓/✗    |
| refetchOnMount            | <quote>             | 'always'                          | ✓/✗    |
| placeholderData           | <quote>             | keepPreviousData                  | ✓/✗    |
| retry predicate           | <quote function>    | <see spec excerpt below>          | ✓/✗    |

**Retry predicate** spec excerpt (spec.md:NN):
> `retry: (n, err) => err?.code !== 'rest_cookie_invalid_nonce' && n < 2`

**Per-query overrides found**: <enumerate any useQuery/useInfiniteQuery calls in src/hooks/* that override these defaults; flag if found>

**Findings**: <enumerate drift; cite severity>
```

#### Appendix C — useContentSearch deletion-completeness audit

```markdown
## Appendix C — useContentSearch deletion-completeness audit

**Verdict**: CLEAN | INCOMPLETE | FAIL

**File-existence check**:
- `ls src/hooks/useContentSearch.ts`: <"no such file" expected | actual output>
- `ls src/hooks/useContentSearch.test.tsx`: <"no such file" expected | actual output>

**Grep sweep** (verbatim output, must be empty):
```
$ cd /data/projects/wp-component-editor/ && rg useContentSearch src/
<paste output; empty is the pass signal>

$ cd /data/projects/wp-component-editor/ && rg 'from.*useContentSearch' src/
<paste output; empty is the pass signal>
```

**No-shim audit**: <confirm no shim file at the deleted path; confirm no deprecation comments left in field components>

**SearchResult type cleanup**: <was SearchResult imported by useContentSearch? if so, is it now orphaned or still consumed by other code? cite rg 'SearchResult' src/ output>

**Findings**: <if any non-empty grep output or surviving consumer; cite severity. Per refactors-replace weight 4, any non-zero is HIGH or CRITICAL.>
```

#### Appendix D — LinkField scope-expansion discipline audit

```markdown
## Appendix D — LinkField scope-expansion discipline audit

**Verdict**: WELL-HANDLED | DRIFT | FAIL

**Discovery framing** (wpi-5-3/handoffs/task-creation-result.md:NN-NN):
- <quote the section that names LinkField as the discovered fifth consumer>

**In-scope migration** (wpi-5-3/handoffs/generator-result-*.md):
- <quote the LinkField migration in the Files Changed table>
- <quote the Deviations section's LinkField entry, if recorded>

**Cross-task discipline narrative** (wpi-5-3 generator handoff, Lessons Applied section):
- <quote the discovery-first-scope-expansion-vs-phase-boundary-deferral application; OR predecessor-scaffolding-cleanup-at-contract-shift application>
- Was LinkField framed as in-scope (correct) or as a follow-on task (drift)?

**Sixth-consumer check**: did the generator discover any additional `useContentSearch` consumer beyond the five (PostObject, Taxonomy, User, Menu, Link)? <yes/no; if yes, was it migrated in scope?>

**Findings**: <enumerate any framing drift; cite severity>
```

#### Appendix E — Stale-nonce browser-test evidence assessment

```markdown
## Appendix E — Stale-nonce browser-test evidence assessment

**Verdict**: STRONG | WEAK | FAIL

**Three-request sequence** (wpi-5-4/handoffs/generator-result-*.md, Stale-nonce section):

| # | URL                                | Method | Status | Body excerpt           | Source    |
|---|------------------------------------|--------|--------|------------------------|-----------|
| 1 | /wp/v2/<endpoint>                  | <verb> | 403    | <"code":"rest_cookie..."> | report   |
| 2 | /wp-admin/admin-ajax.php?action=rest-nonce | GET | 200 | <fresh nonce string>   | report   |
| 3 | /wp/v2/<endpoint>                  | <verb> | 200    | <dropdown data>        | report   |

**Screenshot referenceability**: <cite screenshot filenames in the report; spot-check at least one exists at /run/user/1000/agent-browser/tmp/screenshots/ — flag if missing>

**Verdict alignment**: <does the report's verdict (PASS/FAIL/PARTIAL) align with the evidence? Cite any inconsistency.>

**Heartbeat observation** (optional layer): <was the proactive layer exercised? cite outcome.>

**Browser-crash fallback**: <was the fallback path used? if so, cite the alternative evidence (code excerpts, curl output).>

**Findings**: <enumerate evidence-quality gaps; cite severity. Weak evidence on this appendix is HIGH because it is the foundation's architecture-anchor validation.>
```

Adapt these templates if a finding doesn't fit the table shape — the appendix is a vehicle for evidence, not a rigid form. The verdict + cited evidence are the load-bearing parts.

### Recommendation

End with a single-line Recommendation: `APPROVE`, `REQUEST_CHANGES`, or `BLOCK`.

- **APPROVE** — Phase 5 is shippable. The human-decision step proceeds to confirm and skip review-fix.
- **REQUEST_CHANGES** — Targeted fixes required. The human-decision step scopes the fix list; review-fix executes.
- **BLOCK** — Architectural concerns warrant a re-think. Phase 5 work pauses until the human decides.

## Process Reflection

After completing the review, write a brief process reflection to `handoffs/process-reflection-review.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on friction patterns (e.g., reading four parallel implementation handoffs simultaneously, cross-task discipline auditing, screenshot accessibility, sleep-window concerns with agent-browser evidence).

## What you do NOT do

- You do NOT modify source code. Source-code fixes happen in review-fix per the human-decision handoff.
- You do NOT modify lessons or templates directly. Recommend them; the human-decision step approves; review-fix implements (or a follow-on task does).
- You do NOT run `git commit` or stage files.
- You do NOT spawn sub-agents.
- You do NOT collapse the three-section spine into a flat list. The human-decision step depends on the three-gate structure.
