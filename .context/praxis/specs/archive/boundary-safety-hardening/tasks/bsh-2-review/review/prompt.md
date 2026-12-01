# Review — bsh-2-review: Phase 2, Free-plugin config-load surfacing

Conduct a single-phase code review of Phase 2 of the `boundary-safety-hardening` spec. Phase 2 is one
implementation task, `bsh-2-1`: mirror `ConfigLoader::addAdminNotice` into `ConfigFileManager` and
surface the three silent `ParseException` swallows (constructor, `listSections()`, `listPostTypes()`)
in `site/web/app/plugins/wp-component-editor/includes/ConfigFileManager.php`, plus free PHPUnit
regression coverage in `ConfigFileManagerTest`. Produce a structured review report as the handoff
artifact.

This prompt adapts the canonical phase-review methodology. The three-section spine and the pre-spine
headers below are the structural contract — honour them verbatim. The phase-specific focus areas in
"Phase 2 Focus" layer ON TOP of the spine (as Section 1 subsections or as the appendix), they do not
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

1. `tasks/index.yaml` — the `bsh-2-1` entry (status, complexity, `deviations`, `lessons`:
   `fixture-isolation-for-round-trip-tests`, `handoff-runtime-read`, `premium-suite-default-test`,
   `test-failures-never-out-of-scope`).
2. `progress/index.yaml` — filter for `bsh-2-1` sessions; read every matching `session-*.md` for the
   narrative (deviations, retries, lessons-applied).
3. `tasks/bsh-2-1/handoffs/task-creation-result.md` — the task author's intent (template choices,
   validations rationale, named concerns) to assess against actual execution.
4. `tasks/bsh-2-1/handoffs/` — the generator-result, evaluator-result, and `process-reflection-*.md`
   files for what was implemented, what validated, and any friction.
5. `tasks/bsh-2-1/manifest.yaml` — template provenance for the Manifest Summary.
6. `spec.md` — Requirements, Acceptance Criteria, and the Architecture Overview (the over-surfacing
   guardrail: notices stay `basename`-scoped, never carry absolute paths).
7. `project-plan.md` — Phase 2 task description, gotchas (admin-notice registration testing, fixture
   isolation, constructor-vs-list-method fixture distinction), and the deviation budget.
8. `.context/praxis/templates/composition-diagram.md` — the catalogue, to assess template usage.
9. `lessons/index.yaml` plus the detail files for `bsh-2-1`'s four prescribed lessons.
10. `config/commands.json` — validation commands.
11. The reference implementation `site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php`
    (`addAdminNotice` and its `loadSections`/`loadPostTypes` callers) — to audit mirror fidelity.
12. Git: `git log --oneline` to find Phase 2's commit(s); `git diff <phase-start>..HEAD` for the
    changes (scope to remediation commits if this is a re-review and a prior report exists).

## How to work

Review the diff across the standard dimensions (security, type/logic correctness, pattern consistency,
performance, test coverage). Run the validation gate from `config/commands.json` (`make test`) and
record the result in the Validation Results table — confirm it reflects **both** PHP suites, since
Phase 2's regression coverage lands in the **free** suite (`ConfigFileManagerTest`) while Phase 1's
lands in the premium suite; a gate that ran only one would silently skip the other (lesson
`premium-suite-default-test`). A red gate is a finding, never a pass, regardless of cause (lesson
`test-failures-never-out-of-scope`).

Perform the lesson-alignment verification for `bsh-2-1`: what was prescribed
(`fixture-isolation-for-round-trip-tests`, `handoff-runtime-read`, `premium-suite-default-test`,
`test-failures-never-out-of-scope`), what the progress session reports applying, and what the
code/test evidence shows. Flag discrepancies. In particular confirm `handoff-runtime-read` shows in the
generator's record as each swallow site being re-located by identifier (the ground-truth line numbers
were snapshots), and `fixture-isolation-for-round-trip-tests` shows the malformed-YAML fixtures written
into the test's isolated throwaway theme dir, never a committed config.

### Phase 2 Focus — layer these on top of the spine

These are Section 1 subsections where they produce code-level findings, routed to Section 2/3 where
lesson- or catalogue-flavoured, or rendered as the `## Phase 2-Specific Analyses` appendix (after
Section 3, before the Recommendation) where they are phase-scoped verifications the spine does not
otherwise surface. Do NOT list them as top-level peers of the three sections.

- **addAdminNotice mirror-fidelity audit.** Confirm the new `ConfigFileManager::addAdminNotice` mirrors
  `ConfigLoader::addAdminNotice` faithfully — a `private` method registering a closure on the
  `admin_notices` action that echoes a `notice notice-error` div with the `esc_html`'d message. Read
  both side by side. A divergence in mechanism (e.g. a different hook, a missing `esc_html`) is a
  finding; a missing `esc_html` that lets the parse-error text inject markup is High.
- **Over-surfacing guardrail (the spec's central discipline).** Independently confirm in the diff that
  NO notice message carries the absolute theme-dir path — every message is `basename`-scoped
  (`basename($wceYmlPath)` in the constructor, `basename($absolutePath)` in the two list methods). An
  absolute-path disclosure is a High finding (a Critical if it exposes a path outside the web root).
  Including `$e->getMessage()` is acceptable and matches the reference — it is the Symfony parse error,
  not a path or secret.
- **Three-site completeness.** Confirm all three `catch (ParseException $e)` blocks — constructor
  (`return;`), `listSections()` (`continue;`), `listPostTypes()` (`continue;`) — now call
  `addAdminNotice` before the preserved `return`/`continue`. A site left silent is a High finding (the
  H3 defect persists). Confirm no fourth swallow site exists and that the `readFile`/`duplicateFile`
  re-throw paths (which throw `\RuntimeException`, not swallow) were correctly ruled out rather than
  redundantly noticed.
- **Free-suite coverage actually ran.** Confirm the H3 regression tests are in the free suite
  (`ConfigFileManagerTest`) and were discovered + executed (not silently skipped behind a premium-only
  or opt-in gate). If the evaluator used `--testdox`/`--list-tests` against the free container to
  confirm discovery, note it; if not, assess whether the reported test count plausibly includes the
  free suite's new tests. Confirm each test asserts the notice was *registered* (via
  `has_action('admin_notices')`, optionally with a `do_action` + output capture asserting the basename
  appears and the absolute path does not) rather than only asserting the pre-fix empty-result return —
  a test that passes against the unfixed code is a finding.
- **Fixture isolation.** Confirm the malformed-YAML fixtures are written into the test's isolated
  throwaway theme dir (`sys_get_temp_dir()` + `uniqid`, torn down in `tearDown`), and that `git status`
  after the test run shows no committed config under `themes/`/`site/` mutated (lesson
  `fixture-isolation-for-round-trip-tests`, weight 5). A test that mutates a tracked fixture is a High
  finding.

There is **no spec assumption to reality-test in Phase 2** — A1 belongs to Phase 1 (already Confirmed),
A2 to Phase 3, and A3 is the carved-out cluster (Confirmed from spec authoring). Do NOT add an
AVL-advance step or an assumption-resolution gate; if you note the AVL at all, note only that no row is
in this phase's scope.

### Task design and template evolution

Compare `bsh-2-1`'s `task-creation-result.md` intent against execution: did the `general` generator
template, the PHP-only-adapted free-suite-retargeted evaluator, and the `standard` documentation
variant fit the task shape? Was the sweep-table discipline followed (three swallow sites plus the
ruled-out re-throw sites)? Were the validations correct and complete? Read the `process-reflection-*.md`
files and aggregate friction into Process Observations. Surface template-catalogue recommendations in
Section 3 with template path, proposed change, evidence (task ID + specific observation), and priority.
Populate the Manifest Summary table from `manifest.yaml`.

## Recommendation

Close with `## Recommendation: APPROVE | REQUEST_CHANGES | BLOCK` and a rationale. APPROVE if the
changes are sound (minor issues deferrable); REQUEST_CHANGES if findings should be fixed before the
phase is considered done; BLOCK only for a Critical (e.g. an absolute-path disclosure outside the web
root, or a notice that injects unescaped markup) — in which case name the most relevant task to mark
`failed`.

## Output

Save the report to `{spec_path}/reviews/phase-2-review.md` (or `phase-2-re-review.md` if a prior report
exists — preserve the original). Then write a brief process reflection to
`handoffs/process-reflection-review.md` per `handoff/process-reflection.md`.
