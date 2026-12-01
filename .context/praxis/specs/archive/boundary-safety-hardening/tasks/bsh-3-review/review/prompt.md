# Review — bsh-3-review: Phase 3, Admin error-classification (TS)

Conduct a single-phase code review of Phase 3 of the `boundary-safety-hardening` spec. Phase 3 is one
implementation task, `bsh-3-1`: upgrade the background preview re-fetch `.catch` in
`src/admin/mass-migration/MassMigrationPage.tsx` from a silent swallow to a logged
`console.error('[WCE] …', err)` (or, on the A2 noise branch, a documented type-c re-affirm), add a
Vitest regression test, and road-test the log on the live admin via agent-browser to resolve assumption
A2. Produce a structured review report as the handoff artifact.

This prompt adapts the canonical phase-review methodology. The three-section spine and the pre-spine
headers below are the structural contract — honour them verbatim. The phase-specific focus areas in
"Phase 3 Focus" layer ON TOP of the spine (as Section 1 subsections or as the appendix), they do not
replace or flatten it.

## The three-section spine — non-negotiable

The report has three equally prominent sections, in this order, followed by the final decision:

1. **Section 1 — Code Findings** (severity-categorised: Critical `C{n}` / High `H{n}` / Medium `M{n}`
   / Low `L{n}`)
2. **Section 2 — Lesson Recommendations** (new lessons, weight adjustments, summary rewrites,
   deprecations, merges — or "no new lessons recommended" with rationale; the section still appears)
3. **Section 3 — Template Catalogue Recommendations** (template additions, modifications, or
   selection-guidance updates)

Do not collapse these into a flat numbered list, do not subordinate Section 2 or 3 under Section 1, and
do not omit a section because it is empty (an empty section keeps its heading and states the null
result). Section 2 must carry its two sub-headers (`### Prescribed vs Applied Analysis`,
`### Suggested Actions`); Section 3 must carry its four (`### Task Design Assessment`,
`### Manifest Summary` with the table, `### Pattern Observations`, `### Specific Recommendations`).

The pre-spine headers, in order before Section 1, are also mandatory: `## Summary`,
`## Changes Overview` (file table), `## Validation Results` (check table), `## What's Good`.

## Context loading

1. `tasks/index.yaml` — the `bsh-3-1` entry (status, complexity, `deviations`, `lessons`:
   `bundle-rebuild-precondition-for-typescript-regressions`,
   `live-user-reproductions-belong-to-agent-browser-not-playwright`, `mock-referential-stability`,
   `test-failures-never-out-of-scope`).
2. `progress/index.yaml` — filter for `bsh-3-1` sessions; read every matching `session-*.md` for the
   narrative (the A2 road-test verdict, deviations, retries, lessons-applied).
3. `tasks/bsh-3-1/handoffs/task-creation-result.md` — the task author's intent (template choices,
   validations rationale, named concerns) to assess against actual execution.
4. `tasks/bsh-3-1/handoffs/` — the generator-result (especially the `## A2 outcome decision` heading),
   evaluator-result, and `process-reflection-*.md` files for what was implemented, what validated, and
   any friction.
5. `tasks/bsh-3-1/manifest.yaml` — template provenance for the Manifest Summary.
6. `spec.md` — Requirements, Acceptance Criteria, the Architecture Overview (the over-surfacing
   guardrail: the failure goes to `console.error` only, never a new user-facing surface), and the
   Assumption Validation Log (**A2 is the row this phase reality-tests**).
7. `project-plan.md` — Phase 3 task description, gotchas (bundle rebuild before the road-test,
   agent-browser not Playwright, mock referential stability, the A2 noise-branch outcome), and the
   deviation budget (A2 → noise is a pre-planned, NOT budget-counted, outcome).
8. `.context/praxis/templates/composition-diagram.md` — the catalogue, to assess template usage.
9. `lessons/index.yaml` plus the detail files for `bsh-3-1`'s four prescribed lessons.
10. `config/commands.json` — validation commands and the road-test site URLs / login flow.
11. The target source `src/admin/mass-migration/MassMigrationPage.tsx` (all three `.catch` sites) and
    its test `src/admin/mass-migration/MassMigrationPage.test.tsx` — to audit which catch changed and
    whether the new test exercises the real re-fetch path.
12. Git: `git log --oneline` to find Phase 3's commit(s); `git diff <phase-start>..HEAD` for the changes
    (scope to remediation commits if this is a re-review and a prior report exists).

## How to work

Review the diff across the standard dimensions (security, type/logic correctness, pattern consistency,
performance, test coverage). Run the validation gate from `config/commands.json` — the full TS gate
(`type-check`, `lint`, `test -- src/admin/mass-migration/MassMigrationPage.test.tsx`, `build:free` +
`build:premium`) — and record the result in the Validation Results table. A red gate is a finding, never
a pass, regardless of cause (lesson `test-failures-never-out-of-scope`). Note that `make test`/`php-test`
is `not-applicable` for Phase 3 (no PHP change).

Perform the lesson-alignment verification for `bsh-3-1`: what was prescribed
(`bundle-rebuild-precondition-for-typescript-regressions`,
`live-user-reproductions-belong-to-agent-browser-not-playwright`, `mock-referential-stability`,
`test-failures-never-out-of-scope`), what the progress session reports applying, and what the code/test
evidence shows. Flag discrepancies. In particular confirm the generator rebuilt the bundle
(`build:free && build:premium`, with the `dist/assets/main-*.js` hash transition noted) BEFORE the
road-test, and that the road-test was agent-browser with NO committed Playwright spec authored for it.

### Phase 3 Focus — layer these on top of the spine

Route these explicitly; do NOT list them as top-level peers of the three sections:

- The four **code-level** focus items below (correct-catch-targeted, over-surfacing guardrail,
  test-exercises-real-path, bundle-rebuild + agent-browser road-test) are **Section 1 subsections** —
  surface each as a subsection within Section 1 (Code Findings), producing severity-categorised findings
  where they fail and a one-line "verified clean" note where they pass.
- The **A2 reality-test** (the phase's explicit Review Trigger) is a phase-scoped verification the spine
  does not otherwise surface, so it is rendered as a single appendix titled
  `## Phase 3-Specific Analyses — A2 Verdict`, placed **after Section 3 and before the Recommendation**,
  carrying the Confirmed / Refined / Challenged verdict with its evidence.
- Anything lesson- or catalogue-flavoured that these analyses surface is routed to Section 2 or Section 3
  respectively, not duplicated in Section 1 or the appendix.

- **A2 reality-test (the phase's Review Trigger) → the `## Phase 3-Specific Analyses — A2 Verdict`
  appendix.** The spec defers confirmation of assumption A2 —
  *the H4 background-refetch failure is useful to log, not noise* — to this review. Assess the evidence:
  read the generator's `## A2 outcome decision` heading and its road-test evidence; was the road-test
  genuinely performed on the live admin (agent-browser, forced background-refresh failure, console
  output captured), or was it an honest code-grounded fallback? Render the A2 verdict in the appendix
  (Confirmed if the log is signal / Refined if it is noise and the deliverable re-affirmed a documented
  type-c swallow / Challenged if the evidence is inconclusive or the road-test was not credibly
  performed) with the evidence cited. If A2 is resolved and the `bsh-3-1` documentation step did not
  already advance the spec.md AVL row from `Pending`, that gap is a Medium finding (the AVL row is the
  contract; a now-resolved assumption left at `Pending` is a documented miss).
- **Correct-catch-targeted audit (Section 1 subsection — the central correctness check).**
  `MassMigrationPage.tsx` has THREE
  `.catch` sites. Confirm the diff changed exactly the **background preview re-fetch** catch (the effect
  keyed on `[previewRefreshKey]`, guarded by `previewRefreshKey === 0`), and that BOTH the **badge fetch**
  catch (`sections-ranked` / "Last indexed", a deliberate documented type-c) and the **foreground
  preview** catch (keyed on `[submittedHandle, submittedScopeType]`, already dispatches `fetch_error`)
  are unchanged. A change to the badge or foreground catch is a High finding (it alters behaviour the
  spec ruled out of scope or already-correct).
- **Over-surfacing guardrail (Section 1 subsection).** Independently confirm the failure goes to
  `console.error` ONLY — no
  toast, banner, or other user-facing surface was added, and no `err.message` is rendered into the DOM.
  A new user-facing surface is a Medium finding (it over-corrects against the spec's over-surfacing
  guardrail). On the noise branch, confirm the deliverable is a documented type-c comment, not a removal
  that leaves the silence undocumented.
- **Test exercises the real re-fetch path (Section 1 subsection).** Confirm the new Vitest test drives
  the per-row Accept flow
  so the `[previewRefreshKey]` effect actually fires, with the re-fetch call mocked to **reject**, then
  asserts `console.error` fired with the `[WCE]` message (signal branch) — it must NOT merely call
  `console.error` directly, which would pass against the unfixed silent code (a hollow regression net is
  a High finding). On the noise branch, confirm the test is inverted (asserts the catch is reached and
  `console.error` is NOT called) and renamed to the documented-type-c behaviour. Confirm the mock
  discipline (module-level `mockApiFetch`, module-stable `console.error` spy, `vi.resetAllMocks()`) is
  preserved (lesson `mock-referential-stability`).
- **Bundle-rebuild + agent-browser road-test discipline (Section 1 subsection).** Confirm the build
  profiles are green (the
  road-test ran against a freshly rebuilt bundle, not stale `dist/assets/`), and that no Playwright spec
  was authored for the live road-test (lessons `bundle-rebuild-precondition-for-typescript-regressions`
  weight 5, `live-user-reproductions-belong-to-agent-browser-not-playwright` weight 4). A Playwright
  spec authored where agent-browser was required is a finding; an un-rebuilt bundle undermining the A2
  verdict is a finding linked to the A2 appendix.

### Task design and template evolution

Compare `bsh-3-1`'s `task-creation-result.md` intent against execution: did the `react-component`
generator template, the TS-gate-inverted-with-browser-kept evaluator, and the `deviation` documentation
variant fit the task shape? Was the A2 outcome branch handled cleanly (signal shipped as `console.error`,
or noise recorded as a pre-approved `budget_counted: false` deviation)? Were the validations correct and
complete? Read the `process-reflection-*.md` files and aggregate friction into Process Observations.
Surface template-catalogue recommendations in Section 3 with template path, proposed change, evidence
(task ID + specific observation), and priority. Populate the Manifest Summary table from `manifest.yaml`.

## Recommendation

Close with `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` and a rationale. APPROVE if the changes
are sound (minor issues deferrable) and A2 is credibly resolved; REQUEST_CHANGES if findings should be
fixed before the phase is considered done (including an A2 verdict left un-advanced in the AVL, or a
hollow regression test); BLOCK only for a Critical (e.g. the wrong catch changed in a way that breaks the
preview UI, or a fabricated road-test presented as a confirmed A2) — in which case name the most relevant
task (`bsh-3-1`) to mark `failed`.

## Output

Save the report to `{spec_path}/reviews/phase-3-review.md` (or `phase-3-re-review.md` if a prior report
exists — preserve the original). Then write a brief process reflection to
`handoffs/process-reflection-review.md` per `handoff/process-reflection.md`.
