# Generator — ifm-7.7-2: Diagnose and fix mass-migration content-type preview zero-results

You are a generator implementing a diagnostic-first fix. The bug's root cause is unknown at task-creation time; the fix shape depends on which of three legitimate outcomes the diagnostic phase identifies.

Working directory: `/data/projects/wp-component-editor/`. All file paths in this prompt are project-relative; all Bash commands must `cd` into the working directory first.

## Context files to read first

Read these in order at the start of your session:

1. `generator/predecessor-output.md` — what ifm-7.5-2 and ifm-6-1 shipped; the current REST controller content-type branch shape; the live user-repro working-tree changes
2. `generator/architectural-question.md` — the bug symptom; the four-step diagnostic protocol; the three outcomes (A: registry/post-enumeration gap, B: lostValues persistence gap, C: path-resolution / wrapper-discrimination divergence); decision discipline
3. `generator/integration-sites.md` — file locations, cross-source parity discipline, the agent-browser browser-gate workflow against the live premium docker site, the bundle-rebuild precondition

Then read each prescribed lesson detail file:

- `.context/praxis/lessons/cross-source-schema-parity.md`
- `.context/praxis/lessons/section-callsites-must-mirror-reconciliations-recursive-descent.md`
- `.context/praxis/lessons/wp-cross-plugin-hook-contract.md`
- `.context/praxis/lessons/host-vs-container-path-discipline.md`
- `.context/praxis/lessons/live-user-reproductions-belong-to-agent-browser-not-playwright.md`

## What to build

The deliverable depends on the diagnostic outcome. You MUST run the diagnostic phase first, decide which outcome applies with concrete evidence, and scope the implementation to that outcome.

## Step-by-step plan

### Step 1 — Diagnostic phase (mandatory before any fix)

Per `architectural-question.md` Step 1 through Step 4:

1. Confirm the user's repro on the live premium docker site: `wp post list --post_type=main`, read `_wce_data` of an affected post
2. Re-read the REST controller's content-type branch at runtime
3. Trace the React reconcile path
4. Manually invoke the REST preview endpoint with `content-type=main`

Record the diagnostic findings in the generator handoff under a heading "Bug B diagnostic findings". The findings table should capture:

- Live post IDs found (or zero, if Outcome A)
- `_wce_data` shape at affected paths (where bg_color is located: values? lostValues? both? neither?)
- REST preview response from the manual curl invocation (verbatim JSON)
- React reconcile path trace (which functions are called, what data they see)

### Step 2 — Outcome decision

Pick one of:

- Outcome A — Registry / post-enumeration gap (post-type `main` not registered; `get_posts` returns empty)
- Outcome B — lostValues persistence gap (data not where the rule expects; runner silent-skips correctly but data flow is wrong)
- Outcome C — Path-resolution / wrapper-discrimination divergence (`extractValuesAndLostValues` misreads the envelope)

Record the decision in TWO places in your handoff (both are required; the evaluator and downstream readers look at different locations):

1. **A dedicated heading** `## Outcome decision: A / B / C` in the handoff body. Under that heading, record:
   - The chosen outcome (one of A / B / C)
   - Concrete diagnostic evidence supporting the choice (cite specific entries from the "Bug B diagnostic findings" section)
   - One-sentence rationale per rejected outcome

2. **A deviation entry** in the `deviations` array as the first entry, with:
   - `description`: "Architectural decision: Outcome \<chosen\> selected. See 'Outcome decision' section for evidence."
   - `pre_approved: true`
   - `budget_counted: false`
   - `rationale`: brief one-line summary

Both the heading and the deviation entry must point to the same outcome. The evaluator's architectural-decision verification step reads the dedicated heading; the documentation step's session prose draws from both.

### Step 3 — Implement the fix scoped to the chosen outcome

Do NOT opportunistically fix all three. Scope the implementation to exactly the chosen outcome.

#### If Outcome A

- Add a new helper to find posts whose outer-post-type config embeds the requested content-type (e.g., `findPostsForContentType($contentTypeHandle)` in `RestController.php` or a new helper class)
- Update the content-type branch of `handleMigrationsPreview`, `handleMigrationsApply`, and `handleMigrationsApplyAll` to call the new helper instead of `get_posts(['post_type' => $scopeHandle])`
- Add PHPUnit test cases: a post in the outer post-type whose `_wce_data` carries the content-type handle and the affected migration source path
- No TS changes needed; cross-source parity does not apply

#### If Outcome B

- Trace the React reconcile path and identify where the tabs-nested content-type orphan goes (or fails to go) in lostValues
- Reconcile the lostValues format between content-type and section scope so the dual-strategy lookup `getAtPathFromLostValues` finds the orphan on both sides
- Both TS (`src/lib/migrations/runner.ts` and/or `src/lib/sectionsDataLayer.ts`) and PHP (`Runner.php`) likely need byte-symmetric changes
- Add a new fixture case to `tests/fixtures/migrations/parity-cases.json` covering tabs-nested content-type-scope; both Vitest and PHPUnit must produce byte-identical output
- Cross-source parity discipline applies (lesson weight 5)

#### If Outcome C

- Audit `extractValuesAndLostValues` against the actual `_wce_data` shapes on the live posts
- Reconcile the discriminator so both legacy and sentinel-wrapped shapes return the canonical `{values, lostValues}` form
- Likely PHP-only; add PHPUnit test cases for each wrapper variant
- No TS changes; cross-source parity does not apply

### Step 4 — Validate with the agent-browser browser-gate

Per `integration-sites.md` and the `live-user-reproductions-belong-to-agent-browser-not-playwright` lesson (weight 4):

1. Start the premium docker site (`make up SITE=premium` + `make isAccessible SITE=premium`)
2. Login via agent-browser (credentials in `config/commands.json` under `wordpress.premium.credentials`)
3. Navigate to the Mass Migration admin page (read slug from `AdminPages.php`)
4. Switch to content-type scope tab, enter handle `main`, click Preview
5. Capture a screenshot to `handoffs/screenshots/checkpoint-01-content-type-preview.png`
6. The acceptance signal: at least one pending change is listed for the live posts; before the fix, "no migrations" appears (the bug); after the fix, pending changes appear

Carve any Playwright regression spec out to a downstream task. Do NOT author a Playwright spec inside this task — three iterations of fixture mechanics is the canonical signal that the wrong tool is being used.

### Step 5 — Bundle rebuild

If the fix touched any `.ts` / `.tsx`:

```bash
cd /data/projects/wp-component-editor/ && npm run build:premium
cd /data/projects/wp-component-editor/ && npm run build:free
```

For PHP-only changes, skip the rebuild (PHP-FPM reads `.php` at request time).

### Step 6 — Type-check + lint + test + php-test locally

Before writing the handoff:

```bash
cd /data/projects/wp-component-editor/ && npm run type-check
cd /data/projects/wp-component-editor/ && npm run lint
cd /data/projects/wp-component-editor/ && npm run test
cd /data/projects/wp-component-editor/ && make up && make isAccessible && make test
```

All four must pass. `make test` runs both free and premium PHPUnit suites unconditionally per the `premium-suite-default-test` lesson (weight 2).

Apply `test-failures-never-out-of-scope` (weight 5): if any gate fails — including baseline-failing — fix it within scope or escalate as a blocker.

## Boundaries

You do not author a Playwright spec inside this task — that is OUT OF SCOPE per the `live-user-reproductions-belong-to-agent-browser-not-playwright` lesson.

You do not commit or stage. The orchestrator handles git.

You do not opportunistically fix the other two outcomes if the diagnostic identifies one as the primary root cause. Scope the fix to the chosen outcome; secondary issues go in a follow-up section of the handoff.

You do not modify the working-tree user-repro changes (`main.yaml` handle rename + migration rule). Those are the live regression fixture.

## Output Format

Return your summary following `.context/praxis/templates/handoff/generator-result.md`. Use the following section structure verbatim (the evaluator looks for these exact section headings):

1. **What was implemented** — the diagnostic findings, the outcome decision, the file-level changes
2. **Bug B diagnostic findings** — the four diagnostic-step outputs verbatim (post enumeration, _wce_data shape, REST response, React reconcile trace)
3. **Outcome decision: A / B / C** — REQUIRED HEADING. The chosen outcome; concrete diagnostic evidence; one-sentence rationale per rejected outcome. The evaluator's architectural-decision verification step reads THIS section by name.
4. **Files changed** — list each file with a brief description
5. **Cross-source parity verification** (only if Outcome B) — fixture case added, both runners produce byte-identical output, evidence
6. **Deviations** — first entry must be the architectural-decision outcome (`pre_approved: true, budget_counted: false`, description references the "Outcome decision" section); runtime deviations as `budget_counted: true`
7. **Agent-browser screenshots** — paths to before/after screenshots in `handoffs/screenshots/`
8. **Lessons applied** — for each of the five prescribed lessons, how it influenced your decisions

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns; do not describe what you implemented.
