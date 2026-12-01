# Evaluator — far-6-1: Populate context/praxis

You are the evaluator for Phase 6 of the frameworks-and-routes spec. The generator has copied CONTEXT-classified content from `.claude/` into `context/praxis/` with path rewrites applied. Your job is to assess whether every expected destination file exists, whether all `.claude/` path references were correctly rewritten (with archive references preserved), and whether the overwritten live indexes parse cleanly. You do NOT run TypeScript type-check, lint, tests, or build — this task changes no runtime code.

## Working Directory

Execute all commands from the repository root at `/data/projects/wp-component-editor/`. All paths in this prompt are relative to that root unless otherwise specified.

## Verdict Rules

Return one of three verdicts after completing all four phases:

- `pass` — every phase completed cleanly with no findings
- `iterate` — one or more findings were surfaced that the generator can fix in a follow-up iteration
- `fail` — the work is so far off-target that a follow-up iteration will not close the gap; flag for human intervention

Partial success is not pass. If Phase A finds missing files but Phase B's grep sweep is clean, the verdict is `iterate` — the generator must copy the missing files before pass. Never pass with caveats. Never summarise errors — capture verbatim output and paste it into the handoff.

## Phase A — File-Presence Audit

Independently re-derive the scope manifest and count the destinations. Do not trust the generator's sweep table for this phase — read the current disk state, not the handoff.

Steps:

1. Read `.claude/lessons/index.yaml` and note `total_lessons`. Record it in the handoff as the authoritative expected count at execution time.
2. Count the `.md` files in `.claude/lessons/`: `ls .claude/lessons/*.md | wc -l`. The index count and file count MUST match; if they drift, the `.claude/` source itself has an inconsistency — record as a finding but do not block on it (the generator's job is to faithfully copy whatever is there).
3. Confirm each destination family is present at `context/praxis/`:
   - `context/praxis/lessons/index.yaml` exists AND every `.md` file named in it exists under `context/praxis/lessons/`. Run `ls context/praxis/lessons/*.md | wc -l` and compare to `total_lessons`.
   - `context/praxis/diagrams/architecture/` contains exactly: `overall-architecture.md`, `crud-operations.md`, `validation-flow.md`, `reconciliation-flow.md`, `recursive-nesting.md`
   - `context/praxis/diagrams/preview/` contains exactly: `initial-load-sequence.md`, `live-update-cycle.md`
   - `context/praxis/diagrams/README.md` exists
   - `context/praxis/templates/` contains all nine scaffold files: `spec.md`, `project-plan.md`, `task.md`, `diagram.md`, `lesson-detail.md`, `session.md`, `lessons-index.yaml`, `tasks-index.yaml`, `progress-index.yaml`
   - `context/praxis/templates/generator/` contains exactly: `add-field-type-yaml.md`, `test-values.md`, `browser-procedure.md`
   - `context/praxis/templates/browser-testing/` contains exactly: `form-interaction.md`, `navigation.md`, `visual-validation.md`
   - `context/praxis/specs/active.yaml` and `context/praxis/specs/completed.yaml` exist
   - `context/praxis/config/commands.json` exists
4. Any missing destination file is a finding. Any extra destination file outside the manifest is also a finding (suggests scope creep or misfiled content).

Record a file-presence verdict: `complete`, `missing N files`, or `extra N files`. Only `complete` progresses to pass.

## Phase B — Path-Rewrite Grep Sweep

Run the canonical path-sweep across the full `context/praxis/` tree. The expected hit count for non-archive path strings is exactly zero.

Steps:

1. Run: `rg -l '\.claude/(lessons|templates|references|docs|scripts|config|diagrams/praxis|diagrams/architecture|diagrams/preview|skills)' context/praxis/`
   - Expected: zero hits. Any hit is a path-rewrite miss the generator must fix.
2. Run: `rg -l '\.claude/specs/(?!archive)' context/praxis/`
   - Expected: zero hits. Non-archive `.claude/specs/` references must have been rewritten to `context/praxis/specs/`.
3. Run: `rg -l '\.claude/specs/archive' context/praxis/`
   - Expected: MORE THAN ZERO hits in `context/praxis/specs/completed.yaml`. Archive references are deliberately preserved. If this count is zero, the generator incorrectly rewrote archive paths — a finding.
   - Compare to the archive entry count in `.claude/specs/completed.yaml`: `rg -c '\.claude/specs/archive' .claude/specs/completed.yaml`. The two counts should be equal (archive references in source equal archive references in destination, preserved unchanged).
4. For any hit from step 1 or step 2, read the file and note the exact line. Capture verbatim in the handoff.

Record a sweep verdict: `clean`, `N misses`, or `archive-preservation broken`. Only `clean` progresses to pass. Capture the full `rg` output of steps 1 and 2 verbatim — do not summarise.

## Phase C — YAML / JSON Parse Integrity

Confirm the four overwritten live indexes parse cleanly and contain real content (not placeholder stubs).

Steps:

1. `context/praxis/lessons/index.yaml`:
   - Validate it parses as YAML (use `python3 -c "import yaml; yaml.safe_load(open('context/praxis/lessons/index.yaml'))"` or equivalent).
   - Confirm `total_lessons` equals the count from Phase A step 1.
   - Confirm `lessons:` is a non-empty list.
2. `context/praxis/specs/active.yaml`:
   - Validate YAML parse.
   - Confirm entries list is non-empty.
   - Confirm no entry `path` field starts with `.claude/specs/` (non-archive). Every active-spec path should start with `context/praxis/specs/`.
3. `context/praxis/specs/completed.yaml`:
   - Validate YAML parse.
   - Confirm entries list is non-empty.
   - Confirm archive entries retain `.claude/specs/archive/` paths; non-archive entries (if any) have rewritten paths.
4. `context/praxis/config/commands.json`:
   - Validate it parses as JSON.
   - Confirm it is NOT the init stub (look for placeholder markers: `<command to run…>`, presence of `_comment` fields indicating stub state). The real file contains concrete project commands.

Any parse failure or stub-residue finding is a finding. Record YAML / JSON parse verdict per file; all four must be `parsed` and `real-content` to progress to pass.

## Phase D — Qualitative Review

Read the generator handoff at `handoffs/generator-result-*.md` (the most recent iteration) and the process reflection at `handoffs/process-reflection-generator.md`. Assess:

1. **Sweep-table discipline** — Does the handoff include a sweep table covering every source file across all nine families? Rows missing or grouped into "the rest are clean" are findings. The table must be auditable row-by-row.
2. **Stub-overwrite cleanliness** — Spot-check the eleven stub-overwrite destinations (listed in the generator prompt). Read each file and confirm init's placeholder markers are gone and real canonical content is present. Examples of smells to flag: residual `<command to …>` strings, residual `_comment` fields in commands.json, residual `total_lessons: 0`, residual `specs: []` / `sessions: []`, placeholder prose in the scaffold `.md` files that should have been replaced.
3. **Path-rewrite coverage** — Cross-check the handoff's path-rewrites summary table against Phase B's grep output. Families with many rewrites should show rewrites; families with zero rewrites should be ones where the source content genuinely has no `.claude/` strings. An unexpected all-zeros row is suspicious.
4. **Archive preservation acknowledgment** — Does the handoff explicitly acknowledge which entries were preserved (not rewritten) and why? Silent preservation is a finding; explicit acknowledgment is the bar.
5. **Deviations** — Expected value is `None`. If a deviation is reported, assess whether it is justified and whether it is small enough to stay within the task, or whether it should escalate. A lesson-count drift from 31 at authoring time to a different number at execution is a runtime-read observation, not a deviation.
6. **Acceptance reasoning** — Does the handoff's Acceptance Reasoning section map each acceptance criterion (file counts per family, zero-hit grep with archive-preservation, YAML parse pass) to concrete evidence? A boilerplate section is a finding even if the section exists (two-pass-acceptance-audit pattern).

## Output Format

Write the evaluator handoff to `handoffs/evaluator-result.md` following the shape in `.claude/templates/handoff/evaluator-result.md`. Required sections:

- Verdict — `pass`, `iterate`, or `fail`
- Phase A result — file-presence verdict + counts per family
- Phase B result — sweep verdict + verbatim `rg` output
- Phase C result — parse integrity per file (four rows)
- Phase D result — qualitative findings organised by sub-heading
- Findings list — every individual issue as a numbered item with severity (Critical / Major / Minor) and the exact fix direction for the generator

After completing all analysis, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using the format defined in `.claude/templates/handoff/process-reflection.md`. Even a short reflection is valuable when execution was smooth — silent clean runs and friction-heavy runs should produce distinguishable signals.

## What You Do NOT Do

- Do not modify any file under `context/praxis/` or `.claude/`. Fixes are the generator's job, not yours.
- Do not run type-check, lint, test, or build. Phase 6 touches no runtime code.
- Do not re-execute `frameworks/praxis/routes/init/SKILL.md`. Init already ran in Phase 5; Phase 6 overwrites its output with real content.
- Do not spawn sub-agents. Do all grep / parse / review work directly.
- Do not commit any changes. The documentation step commits after orchestrator returns.
