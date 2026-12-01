# Full-Spec Review — ifm-review-full

You are conducting the full-spec review for `inactive-fields-and-migrations`. This is the spec's exit gate — a holistic cross-phase assessment of how all eight implementation phases (1, 2, 3, 4, 5, 6, 7, 7.5) fit together, not a re-litigation of individual phase outcomes (each phase has its own `reviews/phase-N-review.md` for that). Your output is the canonical full-spec review report at `.context/praxis/specs/inactive-fields-and-migrations/reviews/full-spec-review.md`.

This prompt adapts `.context/praxis/templates/review/full-spec-review.md`. The base template's methodology — context loading procedure, nine holistic analysis dimensions, severity rubric, output structure — is loaded by reference. Do not re-state it here. Inactive-fields-and-migrations-specific focus areas appear as an appendix after Section 3 (canonical pattern; see e2e-review-full's `Automated-E2E-Tests-Specific Analyses` appendix and Phase 4's review prompt for the worked example of correctly-layered phase-specific dimensions).

## Working directory

`/data/projects/wp-component-editor`

Prefix all shell commands with `cd /data/projects/wp-component-editor && …` so the literal absolute working directory is recorded in your handoff and the orchestrator's audit trail.

## Spec scope

Eight implementation phases shipped (Phase 999 is this review's own phase):

- **Phase 1** — Foundation & schema (MigrationRule type + handle pattern constraint + Path↔dotted-string utility on both TS and PHP sides; top-level lostValues persistence fix in main.tsx + EditorStateContext + HiddenInput; ConfigTransformer migrations round-trip + ConfigLoader conflict validation)
- **Phase 2** — Inactive fields UI (InactiveFieldsPanel React component; per-section integration into ComponentCard; top-level integration for fields-based content type; copy + delete actions through EditorStateContext; Playwright spec)
- **Phase 3** — TS migration runner (migrateAfterReconcile pure function + MigrationFailure type + module-level failures buffer; wiring into main.tsx; post-mount toast drain via useMigrationFailureDrain hook in App.tsx; Playwright IFM-M1 happy-path + IFM-M2 target-missing-failure-toast specs)
- **Phase 4** — Config-editor migrations UI (usePathOptions hook + Radix Select-based PathPickerDropdown; MigrationsEditor surface in section + content-type editors; ConfigTransformer round-trip; Playwright spec)
- **Phase 5** — PHP migration runner (parity-cases.json shared fixture; WCEPro\Migrations\Runner PHP class; PHPUnit fixture-driven parity tests; byte-identical output to TS runner across 15+ cases)
- **Phase 6** — Mass migration admin (premium) (REST endpoints preview/apply/apply-all under /wce/v1/migrations/; AdminPages.php registration; React island shell MassMigrationPage; save_post bypass + per-post revision + explicit index refresh; scale baseline test N≥100 posts at 0.12s)
- **Phase 7** — Per-change interactive surface (premium) (MassMigrationPendingChangeList with Accept / Delete Value / Manually Edit / Preview row actions; MassMigrationPreviewDialog with iframe srcdoc rendering + theme stylesheet injection; PreviewController extension for proposedValues + delete-rule banner)
- **Phase 7.5** — Manual-testing fixes (carved out from Phase 7 review's MT-1..MT-5 findings via lightweight create-tasks; six tasks shipped: ifm-7.5-1 recursive descent TS; ifm-7.5-2 recursive descent PHP via SectionDescent helper; ifm-7.5-3 handle dropdown; ifm-7.5-4 clipboard primitive; ifm-7.5-5 accordion + usage-button cleanup; ifm-7.5-e2e-1 Playwright regression spec for the recursive descent)

The review covers all eight. Phase numbering is non-contiguous (7.5 between 7 and the closure phase) — Phase 7.5 is a first-class phase produced by `create-tasks` after Phase 7 review surfaced manual-test findings the test net did not catch, not an afterthought.

## Three-Section Spine — Preserved Verbatim

Your output report at `.context/praxis/specs/inactive-fields-and-migrations/reviews/full-spec-review.md` MUST use these three section headings, in order, each at equal prominence:

```
## Section 1: Code Findings
## Section 2: Lesson Recommendations
## Section 3: Template Catalogue Recommendations
```

Within Section 1, organise findings under the standard severity buckets: `### Critical (C)`, `### High (H)`, `### Medium (M)`, `### Low (L)`. Number sequentially within each (C1, C2, H1, H2, …). Empty subsections still keep their heading — "No medium-severity findings" is a valid M-bucket outcome but the heading must appear.

Within Section 1, also include the seven base-template subsections after the severity buckets: `### End-to-End Data Flow Analysis`, `### Cross-Phase Consistency`, `### Completeness Check`, `### Component Boundary Analysis`, `### Previous Review Integration`, `### Spec Fidelity`, `### Process Observations`. These are the holistic-dimensions output requirements from the base template — preserve them. The Process Observations subsection nests four sub-subsections (Systemic Friction Points, Phase-over-Phase Improvement, Step-Specific Patterns, Prompt Improvement Recommendations) per the base template.

After Section 3 closes (i.e. after Section 3's last subsection ends), add a new **H2-level heading** `## Inactive-Fields-and-Migrations-Specific Analyses` as a peer section to the three above — not nested under Section 3. The appendix lists the dimensions D1–D8 below, with each dimension as an H3 (`### Dimension N — ...`). Each appendix dimension's findings, if any, route back into Section 1 / 2 / 3 by severity — the appendix is the analysis space, the spine is the routing destination.

After the appendix closes, add `## Recommendation: <APPROVE | REQUEST_CHANGES | BLOCK>` (H2, peer to the spine and appendix) with a brief justification.

Do not collapse the three-section spine into a flat severity-only report. Do not subordinate Section 2 or Section 3 to Section 1. Do not list the section requirements in a flat numbered list of "things the report must include" that erases the spine. The downstream `human-decision.md` is built around the three sections — each drives one of three sequential decision gates, so a report missing Section 2 or Section 3 leaves Decisions 2 and 3 with nothing to populate.

## Context Loading

Load context in the order prescribed by the base template (`templates/review/full-spec-review.md` §"Context Loading Procedure"). Load all of it — this is the spec's exit gate, not a phase review. Specifically:

1. **Spec and plan**: `.context/praxis/specs/inactive-fields-and-migrations/spec.md` and `.context/praxis/specs/inactive-fields-and-migrations/project-plan.md`. Note that `spec.md` contains an Assumption Validation Log (A1–A7) starting around line 56. Read each Current Status as the source of truth for D2 below.

2. **Task index**: `.context/praxis/specs/inactive-fields-and-migrations/tasks/index.yaml`. Note `meta.deviation_tracking` records 24 budget-counted deviations across 8 tasks: `ifm-2-1`, `ifm-3-2`, `ifm-5-2`, `ifm-6-1`, `ifm-6-2`, `ifm-7-1`, `ifm-7-2`, `ifm-7.5-1`. Read each task entry's `deviations` array — most are richer objects with `description`, `pre_approved`, `budget_counted`, `rationale`, `notes` fields.

3. **Task-creation handoffs**: For each task across all phases that has `handoffs/task-creation-result.md`, read it. Use these to assess cross-phase task design quality (Section 3 / Dimension 8 of the base template).

4. **All progress sessions**: `.context/praxis/specs/inactive-fields-and-migrations/progress/index.yaml` and ALL `progress/session-NNN.md` files. Do not filter by phase. Read for the full implementation arc — every decision, deviation, retry, reflection. Sessions surrounding the ifm-7-1 three-iteration loop (production bug surfaced by Layer 2 assertions), the ifm-7-2 three-iteration loop (fragment endpoint + Blade template), and the ifm-7.5-1 three-iteration loop (Playwright fixture mechanics → carved out to ifm-7.5-e2e-1) are particularly load-bearing.

5. **Previous phase reviews**: All eight review reports under `.context/praxis/specs/inactive-fields-and-migrations/reviews/phase-*-review.md` (phases 1, 2, 3, 4, 5, 6, 7, 7.5). Read each fully. They are your record of what was already caught and addressed at phase boundaries — Section 1's "Previous Review Integration" subsection summarises across them.

6. **All changed files via git**: From the working directory, run `git log --oneline --reverse -- .context/praxis/specs/inactive-fields-and-migrations/spec.md | head -1` to find the spec's first commit, then `git diff <first-commit>~1..HEAD --name-only` to get the full file list. Read each changed file in its current state. Do not skip this — the diff is what the spec actually shipped.

7. **Lessons**: `.context/praxis/lessons/index.yaml` for summaries; read all `.context/praxis/lessons/*.md` detail files. Pay particular attention to lessons added or sharpened during this spec — `userEvent-clipboard-polyfill-collision`, `dnd-kit-accessible-name-scope-hazard`, `module-store-subscribe-before-publish-effect-ordering`, `pre-pinned-server-side-resolution-for-cross-boundary-fields`, `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5), `live-user-reproductions-belong-to-agent-browser-not-playwright`, `shared-helper-vs-inline-decision-rationale-for-cross-callsite-descents`, and sharpenings to `data-layer-context-flow`, `playwright-spec-multi-layer-assertion-shape`, `refactors-replace`, `cross-source-schema-parity`, `host-vs-container-path-discipline`, `post-mount-async-reconciliation`. They encode the reasoning that emerged.

8. **Config**: `.context/praxis/config/commands.json` for validation commands.

## Inactive-Fields-and-Migrations-Specific Analyses (Appendix)

The eight dimensions below extend the base template's nine holistic dimensions with concerns specific to this spec. Each appendix dimension's findings route into Section 1 / 2 / 3 by severity — the appendix is the analysis space, the spine is the routing destination.

### Dimension 1 — Acceptance Criteria coverage

The spec lists 12 acceptance criteria in `spec.md` §"Acceptance Criteria" (lines ~283–295). Cross-reference each against shipped state with concrete evidence (test name, file path, line range, command output, quoted text) and a per-criterion verdict (Met / Partially Met / Unmet / Out of Scope at Closure):

1. **Top-level lostValues persist round-trip** — verify against `sectionsDataLayer.test.ts` regression test from ifm-1-3, and the Playwright spec that exercises the open→reconcile→save→reload flow. Cite test name + assertion shape.

2. **Inactive Fields surface displays + copy + delete works** — verify against `InactiveFieldsPanel.test.tsx` Vitest coverage and the `tests/e2e/specs/inactive-fields.spec.ts` Playwright spec. Verify Layer 2 readback (post meta confirms the delete persists). Cite specific test methods.

3. **Move rule applies at end of reconciliation** — verify against ifm-3-2's IFM-M1 Playwright spec (Layer 1 UI + Layer 2 post-meta readback). Cite the spec file path and the multi-layer assertion shape.

4. **Failure toast surfaces for missing target; no data destroyed** — verify against ifm-3-2's IFM-M2 spec, plus the `useMigrationFailureDrain.test.ts:72` "StrictMode double-mount" unit test. Cite the assertion that the buffer's failures count equals the toast count exactly (not 2×).

5. **Migrations editor round-trips** — verify against ifm-4-2's `tests/e2e/free/migrations-editor.spec.ts` (four scenarios: section editor, content-type editor, delete-rule shape, reload persistence). Cite Layer 2 on-disk YAML readback assertions.

6. **Handle pattern compatible with all existing configs** — verify against the one-shot lint script `scripts/lint-handle-pattern.js` output documented in A1's Assumption Validation Log entry (974 handles across 50 YAML files; zero violations). Cite the script path and the lint:config command.

7. **PHP/TS runner parity byte-identical** — verify against parity-cases.json (the canonical fixture; count cases — should be 15+); the Vitest fixture-driven assertions in `runner.test.ts`; the PHPUnit `RunnerTest::test_fixture_case_parity` cases. Cite fixture path and both test paths. Note also the fixture-duplication deviation in ifm-5-2 (container mount topology required a copy in `site/web/app/plugins/wp-component-editor/tests/fixtures/`; both files must be byte-identical at commit time).

8. **Mass migration works end-to-end** — verify against ifm-6-1/6-2/6-3 PHPUnit + Playwright suites; the per-rule + section-scope routing; the save_post bypass + revision creation + explicit index refresh post-condition; the scale test at N≥100 posts. Cite specific test names.

9. **Preview popup renders via existing fragment endpoint** — verify against ifm-7-2's Playwright Test 7 (Layer 2 fragment-endpoint POST returns 200 + sectionId/templatePath/proposedValues echo) and Test 8 (Layer 2 error-fragment surface for disallowed templatePath). Cite test names and Layer 2 assertion shapes.

10. **Conflict validation fires** — verify against ifm-1-4's PHPUnit test that loads a YAML with two rules targeting the same destination path; expect ConfigLoader to raise a validation error and refuse registration. Cite test name + assertion.

11. **Indexer refreshable + last-indexed badge** — verify against ifm-6-2's React island (the "Last indexed" badge wired to the indexer + the Rebuild Index button calling `POST /wce/v1/usage/rebuild`). Cite Playwright assertion + component implementation.

12. **Free build excludes premium mass-migration code** — verify the build:free symbol audit confirms no `WCEPro\Migrations` or React mass-migration-page symbols leak into the free bundle. Run `npm run build:free` at review time and grep the output bundle for premium namespace references. Cite the grep command + result.

Aggregate into a single coverage table:

| Criterion (verbatim) | Phase responsible | Evidence | Verdict |
|---|---|---|---|

If a criterion has no concrete evidence — only narrative claims — flag as a Medium audit-trail finding. The risk is that the criterion was assumed to be met without being measured.

### Dimension 2 — Assumption Validation Log final-status sweep

The Assumption Validation Log has seven rows A1–A7 (`spec.md` lines ~56–66). Final-status sweep at full-spec scope: every row MUST have a final status by closure time. Walk each row as an explicit checklist (per `templates/documentation/standard.md` Step 3a discipline applied at full-spec scope):

- **A1** (Handle pattern does not break existing configs) — **Confirmed** at Phase 1 (ifm-1-1). 974 handles across 50 YAML files; zero violations. No action expected.
- **A2** (save_post bypass + revision write is correct mass-migration strategy) — **Confirmed** at Phase 6 (ifm-6-3). Three-step strategy validated; scale baseline 0.12s for N=100. No action expected.
- **A3** (Dropdown path picker is sufficient UX for v1) — **Confirmed** at Phase 4 (ifm-4-2). Four Playwright scenarios; no friction at typical scales (10–40 options). No action expected.
- **A4** (Premium plugin can read free-plugin migration types directly without a hook contract) — **Confirmed** at Phase 5 (ifm-5-2). Zero `use WCEPro\` hits in free tree; one `use WCE\Migrations\Path;` in premium Runner; PSR-4 autoload resolves at classmap-load time. No action expected.
- **A5** (Per-change "manually edit" action is used in practice) — **Refined** at Phase 7 (ifm-7-2 + ifm-7-review). Affordance well-formed + end-to-end exercised; "used in practice" literal predicate awaits post-merge operator signal. Note the Phase 7 review's correction of the documentation step's "Confirmed" → "Refined" — verify the spec.md row reflects Refined, not Confirmed. If the row still reads "Confirmed", that is a Critical audit-trail finding (the review correction was lost between phase-review and full-spec-review). If the row reads "Refined", note the closure status and recommend whether to carry-forward A5 validation to a successor spec (it requires real-world usage data the test net cannot produce).
- **A6** (TS/PHP runner parity reduces to three contracts: rule shape, path resolution, transform effect) — **Confirmed (TS side)** at Phase 1+3; **Confirmed (PHP side)** at Phase 5 (ifm-5-2 PHPUnit RunnerTest::test_fixture_case_parity all 15 cases byte-identical). Verify the spec.md row's Current Status reflects full closure (both sides Confirmed), not just TS-side. If still bare "Confirmed (TS side)", that is a Medium audit-trail finding requiring a row update.
- **A7** (Module-level buffer + post-mount drain surfaces all failures correctly under StrictMode) — **Confirmed** at Phase 3 (ifm-3-2). `useMigrationFailureDrain.test.ts:72` StrictMode double-mount test + Playwright IFM-M2. No action expected.

For each row whose Current Status is not in a final state at closure, propose a final closure status. The actual updates to `spec.md` happen in the review-fix step IF the human approves; the review's job is to propose the updates. List proposed status updates in this dimension's findings as Low-severity documentation updates (or Medium if a row's closure has substantive ambiguity, e.g., A5 / A6).

### Dimension 3 — Recursive-descent contract verification (LOAD-BEARING)

The spec's load-bearing architectural anchor is lesson `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5, fundamental). Phase 7.5 codified the constraint after MT-4 surfaced that section-instance migrations did not fire for any wrapped section (only for top-level page-type config migrations).

Verify both callsites mirror reconcileFields' descent contract:

**TS callsite** — `src/main.tsx:177` (or wherever the migrateAfterReconcile invocation lives at HEAD). Read the file. Verify:
1. The walker recurses via the same discriminators reconcileFields uses (sections / children / tabs branches keyed by field type).
2. Path-enumeration grep yields zero hits: `cd /data/projects/wp-component-editor && rg -F 'page_tabs' src/main.tsx src/lib/migrations/` and `rg -F 'content_tab' src/main.tsx src/lib/migrations/`. Any hardcoded path enumeration is a Critical finding — the architectural anchor is broken at HEAD.
3. The walker passes `sectionPath` (the ifm-7.5-1 deviation #1 introduced this) to `migrateAfterReconcile` so per-section failure messages can identify the failing instance. Verify the deviation landed and is consistent across callsites.

**PHP callsite** — `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/SectionDescent.php` (the shared helper Phase 7.5 introduced) and its three call sites in `RestController.php` (preview, apply, apply-all section-scope handlers). Read each. Verify:
1. The helper recurses the config tree by the same discriminators (sections/children/tabs).
2. The three handlers consume the helper rather than inlining the descent — per the `shared-helper-vs-inline-decision-rationale-for-cross-callsite-descents` lesson (weight 2) Phase 7.5 codified for N=3 callsites.
3. Zero hardcoded path enumeration remains: `cd /data/projects/wp-component-editor && rg -F "'sections'" site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` should show only legitimate discriminator usage (matching field-type discriminator), not enumeration of nested-paths-where-sections-live.

**Cross-source walker symmetry** — per the lesson's `cross-source walker symmetry sub-discipline`, both walkers must visit the same set of section instances given the same config tree and `_wce_data`. Verify by:
1. Reading both walker implementations side-by-side.
2. Spot-checking against a known fixture (e.g., the `header-5.yaml` section config from the live regression on posts 222/224, or the parity-cases.json fixture's tabs case).
3. If the symmetry is not obviously sound, flag as High and propose a parity-table appendix to the review.

Failures here are Critical — the lesson is weight 5 and the architectural anchor is the spec's primary code-finding surface.

### Dimension 4 — Cross-source TS/PHP parity verification

The parity-cases.json fixture (shared between Vitest and PHPUnit) is the canonical contract pin per the `cross-source-schema-parity` lesson (weight 5). Verify:

1. **Fixture count and coverage**:
   ```
   cd /data/projects/wp-component-editor && cat tests/fixtures/migrations/parity-cases.json | python3 -c "import json, sys; d = json.load(sys.stdin); print(len(d['cases']))"
   ```
   Expected: 15+. If the count is lower, ifm-5-1's task description's "every transform case" goal may not be met.

2. **Fixture duplication invariant** — per the ifm-5-2 deviation, two fixture files exist: the canonical at `tests/fixtures/migrations/parity-cases.json` and a container-bind-mounted copy at `site/web/app/plugins/wp-component-editor/tests/fixtures/migrations/parity-cases.json`. Verify byte-identicality at HEAD:
   ```
   cd /data/projects/wp-component-editor && diff -q tests/fixtures/migrations/parity-cases.json site/web/app/plugins/wp-component-editor/tests/fixtures/migrations/parity-cases.json
   ```
   Expected: identical (exit 0). Drift between the two is a Critical finding — the cross-source parity guarantee depends on byte-identicality. If drift exists, also note whether the bind-mount Option (M2 from the Phase 5 review) was applied — if it was, the second file should not exist.

3. **TS-side fixture consumption**:
   ```
   cd /data/projects/wp-component-editor && rg -n "parity-cases" src/lib/migrations/runner.test.ts
   ```
   Expected: at least one hit; the test loads the fixture and asserts byte-identical output across every case.

4. **PHP-side fixture consumption**:
   ```
   cd /data/projects/wp-component-editor && rg -n "parity-cases" site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php
   ```
   Expected: at least one hit; the test loads the fixture and asserts byte-identical output via `assertSame` (not `assertEquals`) per the strict-comparator parity sub-discipline.

5. **Strict comparator usage** — `assertSame` (PHPUnit) and `toEqual` with strict-key-order intent (Vitest). The ifm-5-2 deviation #2 surfaced a key-order issue masked by TS's loose comparator; verify both runners use a strict comparator. PHPUnit:
   ```
   cd /data/projects/wp-component-editor && rg -n "assertEquals|assertSame" site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php
   ```
   Expected: every parity assertion uses `assertSame`. Any `assertEquals` for parity is a Medium finding (lossy comparator).

Failures here cascade — drift in the fixture file or the comparators silently invalidates A4 and the spec's primary cross-source guarantee.

### Dimension 5 — Phase 7.5 sub-phase cascade audit

Phase 7.5 was created via lightweight `create-tasks` after Phase 7 review (not via review-fix sub-phase creation, which would have given it ID `ifm-7-fix-X` — instead the project chose `ifm-7.5-N` as a first-class phase to honour the manual-test-discovery framing). Verify the cascade was captured faithfully:

1. **tasks/index.yaml meta.phases entry**:
   ```
   cd /data/projects/wp-component-editor && rg -A 1 "phase: 7.5" .context/praxis/specs/inactive-fields-and-migrations/tasks/index.yaml
   ```
   Expected: an entry naming "Manual-testing fixes (MT-1..MT-5 from Phase 7 review)" or similar; the comment above the Phase 7.5 task block explains "Authored after ifm-7-review via lightweight create-tasks (no spec/plan amendment)."

2. **spec.md amendment** — verify whether `spec.md` Implementation Phases table (around lines 67–77) has been amended to include Phase 7.5 or not. Either choice is acceptable per the spec-fidelity discipline; what's NOT acceptable is the task-index reflecting Phase 7.5 while the spec table claims phases 1–7 only without an explanatory note. If `spec.md` does not name Phase 7.5, that is a Low-Medium spec-fidelity finding — flag with a proposed amendment (add a row "7.5 | Manual-testing fixes | ifm-7.5-1..ifm-7.5-5 + ifm-7.5-e2e-1" to the Implementation Phases table).

3. **project-plan.md amendment** — verify whether `project-plan.md` has a Phase 7.5 section. Same discipline as #2. Flag with proposed amendment if missing.

4. **All five MT findings landed**:
   - **MT-1** (Accordion last:border-b-0) — addressed in ifm-7.5-5
   - **MT-2** (Clipboard serialization for primitives) — addressed in ifm-7.5-4
   - **MT-3** (Free-text handle input → dropdown) — addressed in ifm-7.5-3
   - **MT-4** (Section-instance migrations don't fire — architectural) — addressed in ifm-7.5-1 (TS) + ifm-7.5-2 (PHP) + ifm-7.5-e2e-1 (Playwright regression spec)
   - **MT-5** (Remove usage button from content editor) — addressed in ifm-7.5-5

   For each, verify the task `status: passed` in `tasks/index.yaml`. Any non-passed status is a Critical finding (the cascade is incomplete).

5. **Deviation-budget impact**: Phase 7.5 contributed how many budget-counted deviations? Read each Phase 7.5 task's `deviations` array. The pre-cascade count (after Phase 7) was 22 budget-counted deviations across 23 tasks; the post-cascade count is 24 across 8 tasks-with-deviations / 32 total. Compute Phase 7.5's contribution and assess against the 3-per-10 expected rate.

6. **Lesson cascade** — Phase 7.5 produced three new lessons: `section-callsites-must-mirror-reconciliations-recursive-descent` (weight 5), `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 3), `shared-helper-vs-inline-decision-rationale-for-cross-callsite-descents` (weight 2). Verify each is present in `.context/praxis/lessons/index.yaml` AND that the corresponding detail files exist. Missing files are Critical findings (the lesson index references nonexistent files).

### Dimension 6 — Deviation budget reconciliation

The spec records 24 budget-counted deviations against an expected ~9.6 (3 per 10 tasks; 32 tasks). Actual rate is 0.75 per task (2.5× expected). Assess:

1. **Read each budget-counted deviation entry** across the 8 tasks-with-deviations (ifm-2-1, ifm-3-2, ifm-5-2, ifm-6-1, ifm-6-2, ifm-7-1, ifm-7-2, ifm-7.5-1). Categorise each:
   - **Discovery-first (in-scope)** — a runtime discovery the generator absorbed in scope per the `discovery-first-scope-expansion-vs-phase-boundary-deferral` lesson. These are healthy exploration signals.
   - **Production bug surfaced** — a Layer-2 readback or browser test surfaced an actual production bug fixed in scope (e.g., ifm-7-1 iteration 3's "handleMigrationsApply missing section-scope routing"). These are evidence of the regression net working as designed per the `regression-net-layer-2-surfaces-real-production-bugs` lesson.
   - **Plan-correction (pre-approved)** — a task-creation-time deviation where the planner caught a mismatch before the generator dispatched. `pre_approved: true` + `budget_counted: false` typically.
   - **Test-mechanics burn** — iteration burn on fixture mechanics, mock referential stability, etc. The 3-iteration burn on ifm-7.5-1 Playwright fixture mechanics that ultimately led to the carve-out to ifm-7.5-e2e-1 is the canonical case.

2. **Characterise the cluster** — is the 2.5× rate a sign of:
   - Healthy discovery-first exploration (Phase 6/7 cluster) — the spec's design surface was wider than the plan predicted, and the absorption-in-scope discipline produced clean phase outcomes despite the rate, OR
   - Systematic under-scoping at task-creation time — the plan consistently understated complexity by ~2.5×.

   The Phase 7 review's deviation budget reconciliation appendix recommended the framing in (a) — the cluster reflects the cross-boundary-feature nature of the spec (free + premium + React + PHP) rather than planning failure. The full-spec review's job is to confirm or contradict that framing with cross-phase evidence.

3. **Specific patterns worth surfacing**:
   - **ifm-7-1 three-iteration loop** — production bug + fixture corrections + mock stability. Lesson `regression-net-layer-2-surfaces-real-production-bugs` was authored from this.
   - **ifm-7-2 three-iteration loop** — fragment endpoint + Blade template + theme stylesheet URL. Lesson `pre-pinned-server-side-resolution-for-cross-boundary-fields` was authored from this.
   - **ifm-7.5-1 three-iteration burn → carve-out** — Playwright fixture mechanics where the implementation code was green every iteration but the spec was wrestling with fixture setup. Lesson `live-user-reproductions-belong-to-agent-browser-not-playwright` was authored from this.

   The three patterns share a shape (three-iteration loop on a non-implementation surface) — note whether this shape generalises into a meta-lesson candidate, or stays as three distinct lessons.

4. **Deviation-budget update** — if your reconciliation analysis surfaces a recommendation to recalibrate `expected_per_10_tasks` upward for cross-boundary specs (free + premium + cross-source), propose the recalibration in Section 3 (template catalogue recommendation against `meta.deviation_tracking` defaults).

### Dimension 7 — Free/premium boundary verification

AC-12 requires `npm run build:free` symbol audit to confirm no mass-migration code leaks into the free bundle. Verify at HEAD:

1. **Premium PHP namespace in free tree**:
   ```
   cd /data/projects/wp-component-editor && rg -F "use WCEPro\\" site/web/app/plugins/wp-component-editor/
   ```
   Expected: zero hits. Any match is a Critical finding — the free plugin is importing premium code.

2. **Free PHP namespace in premium tree**:
   ```
   cd /data/projects/wp-component-editor && rg -F "use WCE\\" site/web/app/plugins/wp-component-editor-pro/includes/Migrations/Runner.php
   ```
   Expected: one match (`use WCE\Migrations\Path;`). This is the validated A4 contract; the direction is free→premium-imports-free. Any additional `use WCE\` imports outside of `Runner.php` is a Medium finding (the contract surface widened).

3. **Free bundle build + symbol audit**:
   ```
   cd /data/projects/wp-component-editor && npm run build:free
   cd /data/projects/wp-component-editor && rg -F "MassMigration|WCEPro|wcpMassMigration" dist/free/
   ```
   Expected: zero hits in the free bundle output. Any hit is a Critical finding (premium code leaked into free).

4. **Free bundle file count** — the spec's design says free build produces ~3 JS files vs premium's ~21. Verify:
   ```
   cd /data/projects/wp-component-editor && ls dist/free/assets/*.js | wc -l
   cd /data/projects/wp-component-editor && ls dist/premium/assets/*.js 2>/dev/null | wc -l
   ```
   Expected: free count substantially lower than premium. A close match (e.g., free=15, premium=21) suggests tree-shaking failed.

### Dimension 8 — Live regression fixture verification

Per the `live-user-reproductions-belong-to-agent-browser-not-playwright` lesson (weight 3) Phase 7.5 codified, named posts 222 and 224 on the premium docker site were the original reproduction surface for MT-4. If reachable at review time, agent-browser must confirm the symptom is fixed:

1. **Docker site reachability**:
   ```
   cd /data/projects/wp-component-editor && make ps SITE=premium
   cd /data/projects/wp-component-editor && make isAccessible SITE=premium
   ```
   Expected: containers running; site reachable. If either fails, defer this dimension to the ifm-7.5-e2e-1 Playwright spec outcome and skip the agent-browser verification.

2. **agent-browser verification on post 222** (if reachable) — navigate to post 222 admin edit URL; open InactiveFieldsPanel; verify the orphaned values that MT-4 captured no longer appear (migration applied at reconciliation). Capture a screenshot to `/run/user/1000/agent-browser/tmp/screenshots/`. Read the screenshot and assess.

3. **agent-browser verification on post 224** (if reachable) — repeat for post 224. Note that the manual-test reproduction document at `manual-test-reproduction.md` (read it) details the DO-NOT-REVERT markers and the specific assertion the live site supports.

4. **If docker is unreachable at review time**, defer to ifm-7.5-e2e-1's Playwright spec outcome (the spec carved out from ifm-7.5-1 specifically to author a synthetic-fixture Playwright regression). Confirm the spec status is `passed` and quote the evaluator handoff's pass verdict. Document the deferral in this dimension.

5. **If both reachable and Playwright spec passed**, both signals corroborate the architectural fix. If they disagree (e.g., Playwright passes but agent-browser shows the symptom), that is a Critical fixture-realism finding — the synthetic fixture differs from the live reproduction in a load-bearing way. Investigate and flag.

## Mechanical Verification at HEAD

Run from `/data/projects/wp-component-editor`:

```
cd /data/projects/wp-component-editor && npm run type-check
cd /data/projects/wp-component-editor && npm run lint
cd /data/projects/wp-component-editor && npm run test --
cd /data/projects/wp-component-editor && make test
cd /data/projects/wp-component-editor && npm run build:free
cd /data/projects/wp-component-editor && npm run build:premium
cd /data/projects/wp-component-editor && npm run lint:config
```

Each must exit 0. Capture verbatim output (test count, type-check warning count, lint count, build artefact list). Failures are Critical findings — the spec is not closeable while the canonical validation gates fail per the `test-failures-never-out-of-scope` lesson.

`make test` runs both free and premium PHPUnit suites unconditionally per the `premium-suite-default-test` lesson. If you observe `make test` skipping the premium suite, that's a Critical regression of the lesson.

`npm run lint:config` validates existing YAML configs against the tightened schemas (handle pattern + migrations schema) — this is the AC-6 verification gate. Failures here mean a YAML config in the repo violates the handle pattern or the migrations schema.

Do NOT run the Playwright suites as part of mechanical verification — Playwright dispatch is for run-e2e (if it exists for this project) or for the dedicated regression task. The full-spec review reads kitchen-sink and spot-check measurements from prior task evaluator handoffs rather than re-running the suites. If you have reason to suspect a regression in the Playwright suite itself between Phase 7.5 and now (e.g., new commits since Phase 7.5 closed), flag as a High finding and recommend the human re-dispatch the relevant Playwright spec before approving closure.

## Tests-Never-Commit Invariant Grep

The spec's hardest-to-violate operational requirement: no test artefact may land in the commit diff. Run from the working directory:

```
cd /data/projects/wp-component-editor && git status playwright/.auth/ tests/e2e/test-results/ test-results/
cd /data/projects/wp-component-editor && git diff site/web/app/themes/
cd /data/projects/wp-component-editor && git diff site/web/app/mu-plugins/
```

Expected: empty diffs and clean status. Any non-empty output is a Critical finding (the invariant is broken at HEAD).

Verify the `.gitignore` entries are present:

```
cd /data/projects/wp-component-editor && rg -n "playwright/\.auth/|tests/e2e/test-results/|test-results/" .gitignore
```

Expected: at least three matches. Missing entries are a Critical finding (future test runs would commit).

## Severity Rubric

Verbatim from `templates/review/full-spec-review.md`:

- **Critical (C)** — Architectural problems, missing capabilities, broken data flows, security issues affecting the spec as a whole. Must be resolved.
- **High (H)** — Cross-phase inconsistencies, completeness gaps, boundary problems. Should be fixed.
- **Medium (M)** — Pattern drift, non-blocking inconsistencies, minor completeness gaps. Worth addressing.
- **Low (L)** — Style inconsistencies, documentation improvements, minor refinements. Equally actionable — do not skip.

Number sequentially within each severity (C1, C2, H1, H2, …).

Examples in this spec's surface:

- **Critical**: TS or PHP callsite hardcodes path enumeration (lesson regression on weight-5 anchor); parity-cases.json drift between TS and PHP test fixtures; `make test` skips premium suite; `git diff site/web/app/themes/` non-empty; AC-12 free bundle leaks WCEPro symbols; A5 Current Status not refined.
- **High**: A6 not closed for PHP side; spec.md table missing Phase 7.5; cross-source walker symmetry not obviously sound; deviation cluster un-characterised; mu-plugin globalSetup missing rollback discipline.
- **Medium**: Stylistic drift in evaluator handoff shapes; PHPUnit using `assertEquals` for parity; assumption-validation-log entry lacking final-status proposal; deferred-work item not captured in follow-up stub.
- **Low**: Documentation typo; comment referencing pre-amendment text; missing diagram update.

## Output Format

Save the report to `.context/praxis/specs/inactive-fields-and-migrations/reviews/full-spec-review.md`. This is a NEW file; do not overwrite existing `phase-*-review.md` reports.

The report MUST contain, in order:

1. `# Full-Spec Review: inactive-fields-and-migrations` (H1)
2. `## Executive Summary` (2–3 sentences, anchored on the architectural verdict for the recursive-descent contract + AC coverage outcome)
3. `## Changes Overview` (file table per the base template — derive from `git diff <first-spec-commit>~1..HEAD --stat`)
4. `## What's Good` (positive aspects of the overall implementation)
5. `## Section 1: Code Findings` — three-section spine; severity buckets + holistic dimension subsections per the base template
6. `## Section 2: Lesson Recommendations` — three-section spine; "No new lessons recommended — the spec's lesson capture is saturated by Phase 7.5" is a likely valid output but the section must appear
7. `## Section 3: Template Catalogue Recommendations` — three-section spine; "No template recommendations" is valid output but the section must appear
8. `## Inactive-Fields-and-Migrations-Specific Analyses` — appendix; D1–D8 as H3 subsections; findings route back into Section 1 / 2 / 3 by severity
9. `## Recommendation: <APPROVE | REQUEST_CHANGES | BLOCK>` — final verdict, brief justification grounded in D1+D3+D7

Section 2 candidates likely to surface (cite specific cases from progress sessions where a new lesson would have prevented a known mistake):

- "Three-iteration-loop-on-non-implementation-surface-as-carve-out-signal" — the ifm-7-1 / ifm-7-2 / ifm-7.5-1 shared shape (iteration burn on fragment endpoint, fixture mechanics, mock stability rather than on production code). Possibly already covered by `live-user-reproductions-belong-to-agent-browser-not-playwright`; check before recommending.
- "Cross-boundary-spec deviation rate calibration" — if the 2.5× actual-vs-expected deviation rate generalises to cross-boundary specs (free + premium + cross-source), the project's `expected_per_10_tasks` default needs recalibration upward for this spec class. Likely thin evidence base (single spec); defer recommendation.
- Weight promotion candidates: `live-user-reproductions-belong-to-agent-browser-not-playwright` 3 → 4 after two consecutive applications (ifm-7.5-1 carve-out + the closure-phase live verification); `shared-helper-vs-inline-decision-rationale-for-cross-callsite-descents` 2 → 3 after two consecutive applications.

If no new lessons surface, write "No new lessons recommended — proceeding." Section 2 must still appear with that content.

Section 3 candidates: cross-phase template usage analysis (per the base template's `### Cross-Phase Template Usage` subsection) may surface customisations that recur across phases and should become template defaults. Likely candidates:

- The `cross-source-schema-parity` pattern Phase 5 codified (parity-cases.json + Vitest + PHPUnit) — verify whether a sibling generator template (`generator/cross-source-parity.md`) exists, or whether it should be authored.
- The recursive-descent walker pattern Phase 7.5 codified — consider whether a template fragment naming the discriminator pattern should ship in `generator/general.md` or as a static-context file referenced by specs that touch section data.
- The constructor-injection sub-pattern for cross-plugin contracts (ifm-6-1) — verify whether the `wp-cross-plugin-hook-contract` lesson detail file already captures it, or whether a template note should be added.
- The deviation-budget reconciliation appendix shape — Phase 7.5 review's Appendix D and this review's D6 share a structure; consider codifying as a `templates/review/deviation-budget-appendix.md` fragment.

If no template catalogue recommendations surface, write "No template recommendations — proceeding." Section 3 must still appear.

After completing the report, write a brief process reflection to `tasks/ifm-review-full/handoffs/process-reflection-review.md` using the format in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool friction (handoff loading across 30+ tasks, lesson detail file scanning, briefing-vs-actual comparisons). Do not describe what you found — that belongs in the review report. The process reflection stays in the per-task `handoffs/` directory only — it is NOT subject to the dual-write discipline below (which applies to the review report itself).

## Dual-Write Discipline

After completing the review, write the **review report** to BOTH:

1. `.context/praxis/specs/inactive-fields-and-migrations/reviews/full-spec-review.md` — the canonical reviews/ directory location
2. `tasks/ifm-review-full/handoffs/review-result-1.md` — the per-task handoff path

The dual-write discipline was codified after Phase 7.5 review's missing-doc gap. Both paths must contain identical content (or near-identical — the handoff version may include a brief one-line header).

The dual-write applies to the review report only. The process-reflection-review.md file (written above) lives only at the handoffs/ path and is NOT duplicated to reviews/ — process reflections are operational meta-content for the orchestrator's audit trail, not artefacts for the spec's reviews/ directory.

## What you do NOT do

- You do not modify production code or tests. You evaluate.
- You do not commit. The orchestrator handles git after the documentation step.
- You do not write to `spec.md` directly. Proposed amendments (e.g., A5 row Refined, A6 row PHP-side closure, Phase 7.5 row addition to Implementation Phases table) go into the report; the review-fix step applies them IF the human approves.
- You do not write the `follow-up.md` stub directly. The proposed content goes into the appendix; the review-fix step writes the file IF the human approves.
- You do not skip the tests-never-commit invariant grep. The invariant is the spec's hardest-to-violate operational requirement.
- You do not collapse the three-section spine into a flat severity-only report.
- You do not stop at "phase reviews already covered this." Phase reviews are inputs; the full-spec review is what they cumulatively miss.
- You do not scaffold a Phase 8 carve-out. The closure phase is Phase 999; any deferred work is captured in `follow-up.md` (written by review-fix on human approval).
- You do not autonomously invoke create-spec for a successor spec. If the recursive-descent contract or the manually-edit UX usage validation warrants a successor spec, flag to the human in the Recommendation; let the human invoke create-spec at their judgement.
