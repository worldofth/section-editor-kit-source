# Review — Phase 6: context population

You are conducting a single-phase code review of Phase 6 (context population) of the `frameworks-and-routes` spec. Phase 6 copied CONTEXT-classified content from `.claude/` into the scaffolded `context/praxis/` tree with path rewrites applied — 57 destination files across nine source families — and overwrote eleven init-placed stubs with canonical content. Produce a structured review report following the template's three-section shape (Code Findings, Lesson Recommendations, Template Catalogue Recommendations) plus a final decision.

The full review methodology lives in `.claude/templates/review/phase-review.md` — follow it. The notes below specialise the methodology for Phase 6's specific focus areas.

## Spec Context

- Spec name: `frameworks-and-routes`
- Phase number: `6`
- Phase title: `context population`
- Spec path: `.claude/specs/frameworks-and-routes/`
- Phase 6 task: `far-6-1` (populate context/praxis with lessons, diagrams, live indexes, scaffold templates, project-bleed templates, config)
- Phase 6 deliverables: 57 destination files across `context/praxis/` (lessons index + 31 lesson details, 5 architecture diagrams, 2 preview diagrams, 1 diagrams README, 9 scaffold templates, 3 project-bleed generator templates, 3 browser-testing scenario templates, 2 live spec indexes, 1 config file). Eleven of these are overwrites of init-placed stubs; forty-six are new files in previously-empty directories.

## Pipeline Shape Note

far-6-1 uses the standard pipeline (generator → evaluator → documentation). Expect:

- `handoffs/generator-result-*.md` — the generator's copy work with its sweep table
- `handoffs/evaluator-result-*.md` — the evaluator's four-phase audit (Phase A file-presence, Phase B grep sweep, Phase C YAML/JSON parse, Phase D qualitative review)
- `handoffs/documentation-result.md` — the documentation step's records
- If iteration occurred, multiple generator-result and evaluator-result files will exist — read the latest of each as the authoritative end-state, but scan earlier iterations to understand the remediation arc.

## Context Loading Specifics

Beyond the standard methodology, prioritise these sources for Phase 6:

- The Phase 6 task-creation-result: `.claude/specs/frameworks-and-routes/tasks/far-6-1/handoffs/task-creation-result.md` — records the prompt design intent (nine-family scope manifest, ten-family path-rewrite table, archive-preservation carve-out, stub-overwrite discipline, runtime-read directive). Compare against execution.
- The plan's Phase 6 Gotchas in `.claude/specs/frameworks-and-routes/project-plan.md` — especially the lesson-count-drift gotcha, the archive-preservation rule, and the stub-overwrite cleanliness note.
- Phase 1's task-creation-result (`.claude/specs/frameworks-and-routes/tasks/far-1-1/handoffs/task-creation-result.md`) and Phase 2's path-rewrite families (`.claude/specs/frameworks-and-routes/tasks/far-2-1/handoffs/`) — the same ten path-rewrite families this phase applies; check for consistency.
- The actual `context/praxis/` tree on disk — read it directly, do not rely solely on handoff descriptions.
- `.claude/lessons/index.yaml` and `.claude/specs/active.yaml` / `.claude/specs/completed.yaml` on disk — authoritative source at review time. Compare counts to what Phase 6 produced.

## Phase 6-Specific Focus Areas

These are the dimensions where Phase 6 is most likely to drift or where false-pass risk is highest. Audit each explicitly in addition to the standard analysis dimensions.

### F1 — Scope-Manifest File-Presence Reality Audit

Independently re-verify every destination file is present. The evaluator did this in Phase A; you re-do it at review level for defence in depth.

- Read `.claude/lessons/index.yaml` and note `total_lessons`. Compare to `ls context/praxis/lessons/*.md | wc -l` and to `context/praxis/lessons/index.yaml`'s `total_lessons`. All three counts must match. Any mismatch is a High finding.
- `find context/praxis/diagrams/architecture -name '*.md' | sort` — expect exactly 5 files. `find context/praxis/diagrams/preview -name '*.md' | sort` — expect exactly 2 files. Missing files are High; extra files are Medium.
- `context/praxis/diagrams/README.md` present — required.
- `find context/praxis/templates -maxdepth 1 -type f | sort` — expect exactly 9 scaffold files.
- `find context/praxis/templates/generator -type f | sort` — expect exactly 3 files (add-field-type-yaml.md, test-values.md, browser-procedure.md).
- `find context/praxis/templates/browser-testing -type f | sort` — expect exactly 3 files (form-interaction.md, navigation.md, visual-validation.md).
- `context/praxis/specs/active.yaml`, `context/praxis/specs/completed.yaml`, `context/praxis/config/commands.json` all present.

Any missing destination file is a High finding. Any extra destination file outside the manifest is a Medium finding (suggests scope creep or misfiled content).

### F2 — Path-Rewrite Completeness Sweep at Review Level

Re-run the canonical grep sweep. The evaluator did this in Phase B; you re-do it.

1. `rg -l '\.claude/(lessons|templates|references|docs|scripts|config|diagrams/praxis|diagrams/architecture|diagrams/preview|skills)' context/praxis/` — expected zero hits.
2. `rg -l '\.claude/specs/(?!archive)' context/praxis/` — expected zero hits (non-archive spec refs must have rewritten).
3. Capture verbatim output in the review report. Any hit is a High finding with the specific file:line noted as the fix site.

If the evaluator's Phase B handoff says clean but your sweep finds hits, that is a false-pass — High finding on the evaluator's rigour in addition to the finding on the content itself.

### F3 — Archive-Preservation Correctness Audit

Archive references must be preserved unchanged. This is a Phase-6-specific carve-out that no earlier phase exercised.

- `rg -c '\.claude/specs/archive' context/praxis/specs/completed.yaml` — expected count matches the source: `rg -c '\.claude/specs/archive' .claude/specs/completed.yaml`. Any inequality is a High finding.
- Spot-check at least three archive entries by diffing the `path:` field between source and destination. They must be byte-identical. A corrupted archive path (e.g., the string `.claude/specs/archive/` accidentally rewritten to `context/praxis/specs/archive/`) is a High finding — archived specs physically stay in `.claude/specs/archive/` by design; a rewritten reference would leave them unaddressable.
- Check `context/praxis/specs/active.yaml` for any archive references (there typically are none, but if the live index carries any cross-reference to an archive spec, preservation applies there too).

### F4 — YAML / JSON Parse Integrity AND Stub-Overwrite Cleanliness

The evaluator checked this in Phase C; re-do the parse checks and spot-check the stub-overwrite cleanliness of the eleven overwritten files.

Parse integrity:
- `python3 -c "import yaml; yaml.safe_load(open('context/praxis/lessons/index.yaml'))"`
- Same for `specs/active.yaml`, `specs/completed.yaml`, and `templates/lessons-index.yaml`, `templates/tasks-index.yaml`, `templates/progress-index.yaml`
- `python3 -c "import json; json.load(open('context/praxis/config/commands.json'))"`

Parse failures are Critical findings.

Stub-overwrite cleanliness — read each overwritten file and confirm init's placeholder markers are gone:
- `context/praxis/config/commands.json` — no `<command to run…>` strings, no `_comment` stub fields indicating placeholder state. Should contain real project commands.
- `context/praxis/lessons/index.yaml` — `total_lessons` matches disk count, `lessons:` is a non-empty list.
- `context/praxis/specs/active.yaml` / `completed.yaml` — non-empty `specs:` list, paths rewritten per the carve-out rules.
- `context/praxis/templates/{spec,project-plan,task,diagram,lesson-detail,session}.md` — full canonical prose, not init's placeholder stubs.
- `context/praxis/templates/{lessons-index,tasks-index,progress-index}.yaml` — canonical schema headers.

Any residual placeholder marker is a High finding (stub leaked through; the overwrite was incomplete or merged rather than replaced).

### F5 — Sweep-Table-in-Handoff Discipline Audit

The generator handoff must include a sweep table with 57 rows (one per source file). Read `handoffs/generator-result-*.md` (latest iteration) and audit:

- Row count: exactly 57? Under-count means files were skipped from the table (transparency violation); over-count means something weird happened.
- Per-row fields: source path, destination path, family, path rewrites applied, overwrote init stub. All five fields present on every row.
- Decisions per row auditable: spot-check five random rows. Re-read the destination file and confirm the decision was correct (e.g., a row that says "rewrite" should show actual rewrites visible in the file; a row that says "archive-preserved" should show an archive path present unchanged; a row that says "none" should have no `.claude/` strings).
- Missing or grouped rows ("the rest are clean") are findings — the `sweep-table-in-handoff` lesson's whole point is that audits are structural, not prose-based.

A missing, under-populated, or unverifiable sweep table is a High finding — the prescribed lesson did not land.

### F6 — Two-Pass Acceptance Audit at Review Level

Apply the two-pass-acceptance-audit pattern one level up from the generator and evaluator:

- **Pass 1**: Read the generator handoff's Acceptance Reasoning section. Verify it maps each acceptance criterion from project-plan.md Phase 6 (file counts per family, zero-hit grep with archive-preservation acknowledged, YAML parse pass) to concrete evidence (specific counts, specific commands, specific files). A boilerplate section is a Medium finding even if the section exists.
- **Pass 2**: Independently re-verify each cited claim against the filesystem. If the generator claimed "31 lesson files copied" but `ls context/praxis/lessons/*.md | wc -l` returns 30, that is a discrepancy finding. If the generator claimed "archive references preserved" but F3 above found corruption, the Acceptance Reasoning was wrong.

Apply the same pass to the evaluator-result handoff: did it independently verify the generator's claims rather than accept them?

### F7 — Phase 7 Readiness

Phase 7's job is to author `frameworks/README.md` and rewrite `.claude/CLAUDE.md` to point at `context/praxis/config/commands.json` for validation commands and at `frameworks/README.md` for routing. Confirm the Phase 6 output is ready:

- `context/praxis/config/commands.json` exists and contains real project commands (not init's stub). Phase 7's CLAUDE.md rewrite references this file — a stub at the destination would produce a broken pointer.
- `context/praxis/specs/active.yaml` and `completed.yaml` have their path entries rewritten (non-archive) and archive references preserved. Skills that read these indexes would break if the rewrites are wrong.
- `context/praxis/lessons/index.yaml` contains all lessons the framework routes reference. Missing lessons would silently degrade advisory behaviour in downstream route executions.

Structural mismatch that would block Phase 7 is a High finding even if it does not violate the Phase 6 contract per se.

## Diff Scoping

Phase 6's commit boundary covers:

- Additions under `context/praxis/` (the 57 destination files)
- Possibly modifications to existing stubs init wrote under `context/praxis/` (eleven overwrites — these show as modifications in git because init already committed them in Phase 5)
- The standard documentation artefacts: `progress/session-NNN.md`, `progress/index.yaml`, `tasks/index.yaml`, handoff files under `tasks/far-6-1/handoffs/`

Run `git log --oneline -- context/praxis/ .claude/specs/frameworks-and-routes/tasks/far-6-1/` to enumerate Phase 6 commits, then `git diff <phase-6-start>..HEAD` for the full scope.

Touches outside this scope are scope-containment findings:

- Changes to `.claude/lessons/`, `.claude/diagrams/`, `.claude/templates/`, `.claude/specs/active.yaml`, `.claude/config/commands.json` (the SOURCES) → High finding. Sources must not be modified; Phase 6 is additive-only copy.
- Changes to `frameworks/praxis/` — High finding. Framework-side content is Phase 1 / Phase 2 territory.
- Changes to `src/`, `site/`, or any application code → High finding.
- Changes to other specs under `.claude/specs/` → High finding.

## Standard Methodology

Beyond the F-areas above, follow the standard methodology in `.claude/templates/review/phase-review.md`:

- Standard analysis dimensions (no security/type-safety/logic-correctness dimensions apply to a content copy — focus on pattern consistency, path-rewrite correctness, completeness, and documentation integrity)
- Task design assessment (compare task-creation-result to execution outcomes)
- Process observations (read `handoffs/process-reflection-*.md` files)
- Template evolution analysis (manifest, plan vs execution, customisation candidates for `generator/general.md` adaptation to large-scale copy-with-rewrite tasks)
- Severity categories (C/H/M/L)
- Lesson alignment verification (prescribed `fix-all-errors` and `sweep-table-in-handoff` for far-6-1; check whether the generator genuinely applied them or merely cited them — a sweep table that omits rows is citation-only; a sweep table whose row decisions don't match the destination is theatre)
- Validation results table (run type-check, lint, test, build for the report's Validation Results section — Phase 6 touches no runtime code, so all four should pass cleanly; any failure is a pre-existing condition in the codebase, not a Phase 6 regression)
- Recommendation decision (APPROVE / REQUEST_CHANGES / BLOCK)

## Assumption Validation Log Update

Phase 6 partially validates assumption A4 in spec.md:

> A4 | Path-rewrite sweep catches all reference forms | Assumed (medium confidence) | Partially validated (Phase 2 — route shape) | Phase 2 and Phase 6 path-sweep evaluator check | Grep for residual `.claude/` path strings after rewrite | Phase 2 results recorded; Phase 6 pending.

If Phase 6's grep sweep (both in the evaluator and in this review's F2 check) returns clean, propose updating A4's Current Status to "Validated (Phase 2 route shape + Phase 6 context shape)" and append to the Outcome column a paragraph citing Phase 6's evidence (context-shape path rewrites applied to N files across Y families, zero residual `.claude/` references outside the archive carve-out, archive-preservation carve-out correctly applied to the live completed.yaml index).

An unchanged "Partially validated" row for A4 after a clean Phase 6 is itself a Medium finding (the spec is the contract).

## Output Format

Save the report to `.claude/specs/frameworks-and-routes/reviews/phase-6-review.md`. If this is a re-review (file already exists), save to `.claude/specs/frameworks-and-routes/reviews/phase-6-re-review.md` to preserve the original.

Follow the three-section structure in `.claude/templates/review/phase-review.md`: Code Findings (with severity buckets C/H/M/L plus Process Observations), Lesson Recommendations, Template Catalogue Recommendations. End with a Recommendation: APPROVE, REQUEST_CHANGES, or BLOCK.
