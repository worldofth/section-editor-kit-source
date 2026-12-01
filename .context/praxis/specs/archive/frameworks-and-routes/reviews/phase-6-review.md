# Code Review: frameworks-and-routes - Phase 6: context population

## Summary

Phase 6 copied CONTEXT-classified content from `.claude/` into the scaffolded `context/praxis/` tree, applying the ten path-rewrite families and preserving archive references unchanged. The generator wrote 58 destination files (31 lessons + 1 index = 32 in Family 1; 5 + 2 + 1 = 8 diagrams files; 9 scaffold templates; 3 generator templates; 3 browser-testing templates; 2 live spec indexes; 1 config). Eleven of those were clean overwrites of placeholder stubs that init planted in Phase 5; the remaining 47 were fresh content in previously-empty directories. All four validation suites (type-check, lint, tests, build) pass — Phase 6 touched no runtime code.

This was a bounded deterministic copy task with sweep-table discipline. The generator produced a 58-row auditable sweep table (one row per source file, each row naming source path, destination path, family, path-rewrites applied, and stub-overwrite status), and the evaluator re-verified every claim independently through a four-phase audit (file-presence, grep sweep, YAML/JSON parse, qualitative review). My review-level F1–F6 re-audit confirms all of the evaluator's findings and adds one finding the evaluator did not raise (A4 assumption-log update).

Note on prompt-scale drift: the review prompt says "57 destination files" but the actual scope is 58 (Family 1 has 31 lessons + 1 index = 32 files, not 31). The generator's count of 58 matches disk. Treat this as a drafting error in the review prompt, not a scope violation. The task-creation-result says "57 destination files" too, under the same counting.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `context/praxis/lessons/index.yaml` | +190/-1 (stub replaced) | PASS — byte-identical to `.claude/lessons/index.yaml` |
| `context/praxis/lessons/*.md` (31 files) | +551 lines new | PASS — all copied verbatim with correct family-scoped rewrites in 2 |
| `context/praxis/diagrams/architecture/*.md` (5 files) | +840 lines new | PASS — byte-identical copies |
| `context/praxis/diagrams/preview/*.md` (2 files) | +261 lines new | PASS — archive-preserved `spec: live-preview` frontmatter kept |
| `context/praxis/diagrams/README.md` | +56 lines new | PASS — 2 rewrites applied (Family 7, Family 9) |
| `context/praxis/templates/*.{md,yaml}` (9 files, stub overwrite) | +516/-31 | PASS — init stubs cleanly replaced, no placeholder residue |
| `context/praxis/templates/generator/*.md` (3 files) | +371 lines new | PASS — 1 rewrite applied to `browser-procedure.md` |
| `context/praxis/templates/browser-testing/*.md` (3 files) | +6 lines new | PASS — placeholder content copied (correct — these are empty source placeholders) |
| `context/praxis/specs/active.yaml` (stub overwrite) | +5/-0 | PASS — 1 entry with rewritten path |
| `context/praxis/specs/completed.yaml` (stub overwrite) | +84/-0 | PASS — 25 entries, 23 archive paths preserved verbatim, 2 non-archive rewritten |
| `context/praxis/config/commands.json` (stub overwrite) | +43/-4 | PASS — project-specific commands, no stub markers |
| `.claude/specs/frameworks-and-routes/progress/index.yaml` | +14/-1 | PASS — session 13 registered |
| `.claude/specs/frameworks-and-routes/progress/session-013.md` | +61 | PASS — full session narrative |
| `.claude/specs/frameworks-and-routes/tasks/far-6-1/handoffs/*` | +618 | PASS — all four pipeline artefacts present |
| `.claude/specs/frameworks-and-routes/tasks/index.yaml` | +5/-1 | PASS — far-6-1 passed; current_phase advanced to 6; next_task set to far-6-review |

Total: 64 files changed, +3559 insertions / -31 deletions. Zero modifications outside `context/praxis/` and the spec folder — scope containment is perfect.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `tsc -b --noEmit` clean |
| Lint | PASS | `eslint .` clean |
| Tests | PASS | 1596 tests / 95 files passed, 12.18s |
| Build | PASS | Vite build succeeded (`built in 2.42s`) |

All validations pass cleanly. Phase 6 touched zero `.ts/.tsx/.php` files, so pass-through was expected; confirming it does not hide regressions from earlier phases.

## What's Good

- **Sweep table was genuinely applied, not cited**: 58 rows, one per source file, each with all five prescribed columns populated (source, destination, family, rewrites, stub-overwrite). No grouped rows. Spot-checking `fixture-isolation-for-round-trip-tests.md` and `three-layered-portability-discipline.md` against their destinations confirms the claimed rewrites are visible in the files. This operationalises `sweep-table-in-handoff` at a higher fidelity than Phase 2 achieved.
- **Archive preservation cleanly carved out**: All 23 `path: .claude/specs/archive/<name>` entries in `completed.yaml` are byte-identical to source. Two diagram frontmatter `spec:` fields (`sections-field`, `live-preview`) explicitly documented as archive-preserved. The Family/Archive-preserved split in the path-rewrites summary is auditable.
- **Runtime-read discipline worked**: Plan estimated 29-30 lessons; generator read `.claude/lessons/index.yaml` at execution, found 31, copied 31, recorded 31 in `total_lessons`, wrote 31 rows for Family 1 in the sweep table. No drift.
- **Evaluator independently re-verified the generator's claims**: Phase A re-derived the count from the authoritative source (not from the handoff's sweep table). Phase B ran the canonical grep commands verbatim. Phase C parsed each live index file via `python3 -c 'import yaml/json'`. Phase D spot-checked the 11 stub-overwrites individually. Two-pass-acceptance-audit applied cleanly.
- **Stub-overwrite cleanliness is clean**: `rg -F '<command to' context/praxis/` returns zero hits; `rg -F '_comment' context/praxis/config/` returns zero hits; `rg 'total_lessons: 0' context/praxis/lessons/index.yaml` returns zero hits; `rg 'specs: \[\]' context/praxis/specs/` returns zero hits. All eleven init stubs cleanly replaced.
- **Scope containment is perfect**: `git diff --name-only 5dc208a9..7ab20a38` shows zero modifications to `.claude/lessons/`, `.claude/diagrams/`, `.claude/templates/`, `.claude/specs/active.yaml`, `.claude/config/commands.json`, `frameworks/praxis/`, `src/`, `site/`, or any other spec. Pure additive copy into `context/praxis/` + standard documentation artefacts.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None.

### Medium (M)

**M1 — A4 assumption-validation-log row not updated after clean Phase 6 sweep**

- **File**: `.claude/specs/frameworks-and-routes/spec.md` line 70
- **Current state**: `A4 | Path-rewrite sweep catches all reference forms | Assumed (medium confidence) | Partially validated (Phase 2 — route shape) | ...`
- **Evidence for Validated status**: Phase 6 sweep (both evaluator Phase B and this review's F2 re-audit) returned zero hits on non-archive `.claude/` paths across 58 destination files. The archive-preservation carve-out was cleanly applied (23 archive path entries preserved byte-identical, two diagram frontmatter `spec:` fields documented as archive-preserved).
- **Required change**: Update A4's Current Status to `Validated (Phase 2 route shape + Phase 6 context shape)` and append an Outcome paragraph citing Phase 6's evidence. The review prompt's F2 section explicitly calls this out as a Medium finding when unchanged after a clean Phase 6 sweep, and the spec's own Assumption Validation Log is the contract for assumption tracking.
- **Suggested Outcome append**: "Phase 6: zero-hit grep sweep (both `.claude/(lessons|templates|references|docs|scripts|config|diagrams/*|skills)` and `.claude/specs/(?!archive)`) across 58 destination files in `context/praxis/`; archive-preservation carve-out correctly applied to the 23 archive entries in the live completed.yaml index (preserved byte-identical to source) and to two diagram frontmatter `spec:` fields. Context-shape path rewrites now validated at parity with Phase 2's route-shape validation; the ten-family rewrite table catches every reference form observed across both migration phases."

**M2 — Generator handoff misreports "added missing react category"**

- **File**: `.claude/specs/frameworks-and-routes/tasks/far-6-1/handoffs/generator-result-1.md` line 12
- **Claim**: "Overwrote empty stub with full 31-entry index; **added missing `react` category**"
- **Reality**: `diff .claude/lessons/index.yaml context/praxis/lessons/index.yaml` shows zero lines of difference. The source already has `react` in its categories list (line 9 of both files). The generator did not add any category — it copied the source verbatim.
- **Impact**: Low functional impact (file content is correct), but it is a documentation integrity finding: the handoff claims a transformation that did not happen. Future auditors reading this handoff would be misled. Counts as a Medium because handoff fidelity is the spec's audit contract — if generators can misreport their actions, sweep-table discipline loses its teeth.
- **Suggested fix**: No code change. A one-line correction to the generator handoff noting that `react` was already present in source would be sufficient if we revise the handoff, otherwise leave as audit-trail lesson for future generators. Flagging for lesson-system capture under "handoff-fidelity" or amendment to `sweep-table-in-handoff`.

### Low (L)

**L1 — Header comment substitution in `active.yaml` and `completed.yaml`**

The generator replaced the source headers of both `active.yaml` (originally two short prose lines referencing `.claude/` skills) and `completed.yaml` (originally `# Completed specs — historical record of finished specifications\n# All completed specs are archived in .claude/specs/archive/`) with reworded multi-line generic descriptions. The archive-reference count went from 24 in source to 23 in destination because the dropped header comment (`# All completed specs are archived in .claude/specs/archive/`) contained one matching reference. The evaluator caught this as a Minor observation and explicitly documented the count-difference reasoning (all 23 `path:` entries preserved verbatim). This is not a correctness issue — the substitution is contextually appropriate for the `context/praxis/` destination — but it is a subtle transparency-drift: a strict "copy with only path rewrites applied" reading of the task contract would preserve source comments. Keeping as Low since the sweep table accurately recorded the destination state and the evaluator cleanly diagnosed the discrepancy.

**L2 — Prompt's "57 destination files" count off-by-one vs. execution**

The review prompt for far-6-review states "57 destination files" (and "46 new + 11 overwrites"). The task-creation-result for far-6-1 says "57 destination files" too. Actual count on disk is 58 (`find context/praxis/ -type f | wc -l` → 58), and the generator correctly wrote 58 files per the scope. The discrepancy is that Family 1 is often described as "31 lessons" (which counts detail files only, dropping `index.yaml`) — but including the index brings Family 1 to 32 files. The generator's 58-count is internally consistent with the sweep table and the file-presence reality. This is a Low documentation drift in two upstream prompts; no content fix required. Future reviewers should trust the file-presence reality over either the prompt or the task-creation-result's written total.

### Process Observations

#### Common Friction Points

Only two friction items surfaced across three process reflections — both minor:

1. **Evaluator: `rg` look-ahead needed `--pcre2`** (from `process-reflection-evaluator.md`). Phase B step 2 used `(?!archive)` negative look-ahead; first attempt without `--pcre2` failed with "look-around not supported". Retried and succeeded. The evaluator prompt's command string could add `(use --pcre2 flag)` to prevent the retry. This is the only meaningful friction point in the entire phase.
2. **Generator: large upfront Read phase before any Write**. Reading 15+ source files before first Write is correct behaviour (path rewrites need to be identified first) but added latency. No tool failures; just volume. The generator flagged this as an observation, not a complaint.

No common friction across agents — each reflection was narrow and agent-specific. This is consistent with the task's bounded deterministic nature.

#### Effective Patterns

- **Scope manifest up front in the generator prompt**: The generator reflection notes no ambiguity about what to copy. Nine families enumerated with source paths, destination paths, and file lists made the copy work linear. Sweep table shape was obvious.
- **Runtime-read directives for drift-prone counts**: The plan's 29-30 lesson estimate was stale (actual: 31). The prompt's runtime-read directive meant the generator didn't get confused or try to match the plan — it read the source and matched disk. Same pattern applied to the active/archive spec classification in `completed.yaml`.
- **Evaluator prompt naming the four files to parse**: Prevented Phase C drift onto secondary targets. Each file had a concrete "not stub" smell-test criterion. The evaluator's Phase C report shows each file parsed and substantiated with concrete values (31/31, 1 entry, 25 entries, 4 JSON keys).
- **Sweep-table discipline prevents prose drift**: The generator did not write "the remaining files are clean" or group rows. Each source file got a row. This made my F2/F6 re-audit possible: I spot-checked specific rows against destination files and confirmed the decisions were correct.

#### Prompt Improvement Recommendations

1. **`.claude/templates/evaluator/prompt.md`** — For path-rewrite grep sweep commands that use PCRE features (look-around, named captures, etc.), the prompt should pre-add `--pcre2` to the command string. Cite: `process-reflection-evaluator.md` line 4-5. Applies to any future evaluator prompt that uses look-ahead/look-behind in `rg` sweeps.

2. **`.claude/templates/generator/general.md`** — When adapting for a bounded content copy task with path rewrites at scale (Phase 1 and Phase 6 pattern), document the "read-all-sources-before-any-write" pattern explicitly in the general.md template, so future adapters don't treat the upfront Read volume as a sign of bad prompt design. The generator reflection treated this as expected and correct; making it explicit in the template would confirm for future readers.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**Task far-6-1** prescribed `[fix-all-errors, sweep-table-in-handoff]`.

- **`fix-all-errors`**: Claimed as applied via "meticulous file-by-file verification" (session-013.md). The code evidence shows the generator did catch every path-rewrite site the sweep table records (verified by grep sweep returning zero hits). No evidence of partial fixes — either files have their rewrites or they don't. Effectively applied.
- **`sweep-table-in-handoff`**: Claimed as applied via a 58-row sweep table with no grouped rows. Code evidence: the sweep table exists, has 58 rows, each row has all five prescribed columns populated, and spot-checking five rows against destination files confirms the row decisions are correct. Strongly and genuinely applied — this is the highest-fidelity sweep-table execution in the spec so far (Phase 2's sweep was also good, but Phase 6's scope is larger and the table held up).

No discrepancies. Both prescribed lessons landed and the code evidence confirms genuine application, not citation-only.

### Suggested Actions

**Action 1 — Promote `sweep-table-in-handoff` from weight 2 (if current) to weight 3, or consider 4**

- **Rationale**: Applied successfully in Phase 1 (18-file copy), Phase 2 (routes migration with coordinated rewrites), and now Phase 6 (58-file copy with ten-family rewrite table). Three phases of consistent effective application with zero false-positive sweep rows detected by any reviewer. The lesson's review-time discipline (spot-check 5 random rows against destination files) has caught zero regressions, which either means the lesson works or the spot-checks were too shallow — given the 3-phase track record, the former interpretation is credible.
- **Caveat**: Check current weight in `.claude/lessons/index.yaml`. If already 3+, no change needed.

**Action 2 — Consider new lesson candidate: `handoff-claim-fidelity`**

- **Rationale**: Finding M2 flagged the generator claiming "added missing react category" when the category was already present in source. No malice — probably the generator internalised the "stub-overwrite" framing and conflated "wrote a non-empty file" with "added content". But the pattern is subtly corrosive: handoff audits depend on what the handoff says being what the file shows. A lesson framing "handoff claims must be verifiable against source/destination diff, not against mental model of what 'should have happened'" would guard against this.
- **Summary candidate**: "Every handoff claim of the form 'added X' or 'removed Y' must be verifiable by diffing source vs. destination. Mental-model claims that don't match the diff erode audit integrity."
- **Category**: `process` (adjacent to `sweep-table-in-handoff` but distinct — this is about claim fidelity, not row completeness).
- **Weight suggestion**: 2 (emerging, observed once in Phase 6 at Medium severity).

**Action 3 — No changes needed to `fix-all-errors`**

Applied cleanly; no drift observed.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**far-6-1** (task-creation-result.md read):

- **Prompt effectiveness**: The generator produced exactly what the task-creation reasoning intended. The scope manifest (nine families, enumerated), the ten path-rewrite families, the archive-preservation carve-out, the stub-overwrite discipline note, the runtime-read directive, and the sweep-table-in-handoff requirement all landed faithfully. No deviations recorded.
- **Prompt issues**: None surfaced. The only generator-side friction point (large upfront Read phase) was explicitly anticipated by the task-creation-result's "read before writing" requirement and treated as expected.
- **Template catalogue usage**: `generator/general.md` was adapted for bounded-copy-at-scale (second time for this pattern; Phase 1 was the first). The evaluator was heavily adapted — stripped all mechanical checks (type-check/lint/test/build/browser), replaced three-phase structure with four-phase (A file-presence, B grep sweep, C YAML/JSON parse, D qualitative). This adaptation is the second Phase-6-style deviation (Phase 5 was similar). Suggests an emerging template candidate.
- **Validations accuracy**: Empty validations array (`[]`) — correct. Phase 6 touches no runtime code. The evaluator ran grep + YAML parse inline. This is the same decision as far-1-1. No false misses.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| far-6-1 | `templates/base/standard-pipeline.yaml` | 6 customisations | Generator heavy (scope manifest, path-rewrite table, archive carve-out, stub discipline, runtime-read, sweep-table mandate); Evaluator heavy (four-phase replaces three-phase, all mechanical checks stripped); Documentation used as-is |

### Pattern Observations

**Customisation candidates**:

- **Generator `general.md` needs a "bounded-copy-with-path-rewrites" variant**. Phase 1 and Phase 6 both heavily adapted `general.md` for this shape: stripped runtime-code framing, added scope manifests, path-rewrite tables, archive carve-outs (Phase 6 only), stub-overwrite discipline (Phase 6 only), sweep-table requirement. These two phases exhibit nearly-identical customisation patterns. Proposing a new template variant would capture the shared structure and let future adaptations inherit it.

- **Evaluator `prompt.md` needs a "content-copy-audit" variant**. Phase 5 and Phase 6 both heavily adapted `prompt.md` for tasks that touch no runtime code: stripped mechanical checks (type-check, lint, test, build, browser), replaced three-phase with a file-presence + grep-sweep + parse-integrity + qualitative structure. Phase 5 was init validation; Phase 6 was content copy; both now exhibit the same "no runtime code → replace mechanical checks with structural checks" pattern. Two tasks this spec using the pattern is enough evidence for a template variant.

**Context removal candidates**: None applicable. far-6-1 deliberately had no static context files (`handoff-runtime-read` discipline). The generator runtime-read the three authoritative sources directly.

**Optional step candidates**: None in phase 6 (single task).

**Handoff format candidates**: None. The 58-row sweep table was fully parseable by the evaluator and by my F6 re-audit. No downstream friction.

### Specific Recommendations

**Recommendation 1** (priority: medium)

- **Template**: `.claude/templates/generator/content-copy-with-path-rewrites.md` (new variant)
- **Change**: Create a new generator template variant that prescribes the common structure used by Phase 1 (far-1-1) and Phase 6 (far-6-1) adaptations: scope manifest (families × source paths × destination paths × file lists), path-rewrite families table, archive-preservation carve-out (optional per task), stub-overwrite discipline note (optional per task), runtime-read directive for drift-prone counts, sweep-table requirement with prescribed schema.
- **Evidence**: far-1-1 and far-6-1 manifests both show the same customisation pattern against `generator/general.md`. Both tasks passed first iteration with no deviations, suggesting the pattern is well-understood and ready to capture as a template.
- **Rationale**: Future content-copy tasks (porting praxis to another project, migrating a spec between trees, etc.) would inherit the discipline instead of re-adapting `general.md` from scratch. Reduces prompt-authoring surface area and formalises the pattern.

**Recommendation 2** (priority: medium)

- **Template**: `.claude/templates/evaluator/content-copy-audit.md` (new variant)
- **Change**: Create a new evaluator template variant for tasks that touch no runtime code and where the verification surface is "X files at Y destinations with Z rewrites applied". Structure: Phase A file-presence audit against scope manifest, Phase B path-rewrite grep sweep (canonical commands), Phase C YAML/JSON parse integrity on named live-index files, Phase D qualitative review of handoff sweep-table and stub-overwrite cleanliness. Keep the two-pass-acceptance-audit invocation and error-capture-verbatim language.
- **Evidence**: Phase 5's `far-5-1` evaluator adaptation (init validation) and Phase 6's `far-6-1` evaluator adaptation exhibit the same "strip mechanical checks / add structural-audit phases" pattern. Two instances from the same spec qualify as a pattern for template-variant elevation.
- **Rationale**: Phase-5 and Phase-6-style tasks (infrastructure validation, content migration) will recur in future specs; capturing the four-phase structure as a template variant saves re-adaptation and ensures the cross-phase parsing of named live-index files is consistent.

**Recommendation 3** (priority: low)

- **Template**: `.claude/templates/evaluator/prompt.md` (existing, minor edit)
- **Change**: Where grep commands use PCRE features (look-ahead/look-behind), pre-pend `--pcre2` to the command string in the prompt. Specifically, the canonical negative-look-ahead pattern `(?!archive)` used in Phase 6 evaluator step B2.
- **Evidence**: `process-reflection-evaluator.md` explicitly reports the retry: first attempt failed without `--pcre2`, succeeded after adding it. One friction point, one retry, easily preventable.
- **Rationale**: Eliminates a known one-retry friction that will recur every time a PCRE pattern is needed in an rg command from an evaluator prompt.

---

## Recommendation: APPROVE

Phase 6 is clean, complete, and well-audited. All 58 destination files are present, all path rewrites are correctly applied (zero stale non-archive `.claude/` references across the 58-file tree), all 23 archive `path:` entries are preserved byte-identical to source, all four live indexes parse with real content and no stub residue, and all four validations pass. Scope containment is perfect — zero modifications outside `context/praxis/` and the spec folder. The sweep-table and two-pass-acceptance-audit disciplines were genuinely applied (not cited), as evidenced by re-audit spot-checks confirming the row decisions match destination file content.

Findings are all Medium/Low:

- **M1 (A4 assumption-log update)**: A small edit to `spec.md` — not a code change — and the spec is the contract for assumption tracking. Fix via `/review-fix` or a direct edit before Phase 7.
- **M2 (generator handoff claim fidelity)**: A misleading handoff note ("added missing react category") that does not match the diff. No code impact; flagging for lessons-system capture.
- **L1 (header comment substitution)**: Cosmetic drift with no correctness impact; evaluator already documented it.
- **L2 (prompt "57" off-by-one)**: Upstream documentation drift in the review prompt and task-creation-result; no content fix required.

None of these block Phase 7. The context side of the three-tree split is ready: `context/praxis/config/commands.json` has real project commands for CLAUDE.md to point at; `context/praxis/specs/active.yaml` and `completed.yaml` have their non-archive paths rewritten and archive entries preserved; `context/praxis/lessons/index.yaml` has all 31 lessons for downstream route-executions to route through. Phase 7 readiness (F7) is satisfied.

Recommend **APPROVE** with a small fix pass before Phase 7 begins:

1. Edit `spec.md` line 70 to update A4 Current Status to "Validated" with an Outcome paragraph citing Phase 6 evidence (M1).
2. Optional: note M2 as a lessons-system candidate ("handoff-claim-fidelity"), either as a new weight-2 lesson or as a clarifying addendum to `sweep-table-in-handoff.md`.

Both are under-5-minute edits and can run through the standard review-fix pipeline or be folded into the Phase 7 task preamble.
