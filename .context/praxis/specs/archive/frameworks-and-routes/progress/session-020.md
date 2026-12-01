## Session 20 - 2026-04-23T01:00:00Z

### Task: far-9-1 - Backport spec-authored lessons and templates from .claude/ into frameworks/praxis/ and context/praxis/
**Status**: passed
**Complexity**: 2hr

### What was done

Phase 9 completed a coordinated parity backport from `.claude/` (the pre-migration source tree) into the two new trees (`frameworks/praxis/`, `context/praxis/`). The generator executed a manifest-driven sweep of 17 candidate rows across three divergence tables (lessons, framework templates, context templates), plus one discovered row from expected-residuals validation. Every row was inspected via `diff`, classified by divergence type (content-divergent, path-rewrite-only, new-only, or target-ahead), and either actioned or recorded as no-action with explicit reasoning. Five rows landed changes on disk; twelve rows were no-action (correctly rewritten during Phase 1–6 or out of scope).

**Actionable rows that landed changes:**

- **L1** (context/praxis/lessons/index.yaml): Bumped `sweep-table-in-handoff` weight from 2 to 3 to match authoritative `.claude/` source value. This is the only substantive index-level change; lesson detail files' prose trails the index and were excluded from scope per the task prompt.

- **T1** (frameworks/praxis/templates/composition-diagram.md): Added two new sections—"Two-Pass Acceptance-Criteria Audit" and "Three-Layered Portability Discipline"—inside the Evaluator Templates section after "Task Splitting Near Test Boundaries", matching the source file's structure. The internal lesson references (`two-pass-acceptance-criteria-audit`, `three-layered-portability-discipline`) are lesson IDs and required no path rewriting.

- **T2** (frameworks/praxis/templates/evaluator/content-copy-audit.md): Created new file by copying from `.claude/` source with targeted path rewrites applied. Rewrites executed: `.claude/specs/<spec>/tasks/<task-id>/` → `context/praxis/specs/<spec>/tasks/<task-id>/` (line 14), `.claude/` root context references → `context/praxis/` (line 15), template file references rewrites to `frameworks/praxis/` family (lines 6, 152). The PCRE look-around example code snippet (`rg --pcre2 '\.claude/specs/(?!archive)' context/praxis/`) was preserved as-is because it demonstrates a search pattern, not a path reference to ported content—rewriting it would break the pedagogical intent per the established illustrative-code-example exception.

- **T3** (frameworks/praxis/templates/generator/content-copy-with-path-rewrites.md): Created new file by copying from `.claude/` source. The source contained no substantive `.claude/` path references requiring rewrite (only the PCRE code snippet in a technical note, which was preserved). The resulting file is functionally identical to the source.

- **T4** (frameworks/praxis/templates/evaluator/prompt.md): Merged three unique content blocks from source and target into the target file as a superset. Merged blocks: (1) PCRE look-ahead/look-behind paragraph inserted after the literal-brace paragraph in Search-Tool Discipline section, (2) "Path Conventions in Bash Commands" section inserted after Working Directory, with `---` separator before "Fast-Path for Targeted-Fix Iterations" to maintain the target file's section-break formatting pattern, (3) "Fast-Path for Targeted-Fix Iterations" section preserved from target. Target-side path references on lines 13 and 15 (`context/praxis/specs/`, `context/praxis/`) were not overwritten because they correctly reference the new-tree location.

**No-action rows:**

- **L2, L3**: Path-rewrite-only diffs. Both files correctly rewritten during Phase 6 sweep.
- **T5**: Target-ahead divergence. Target has a 3-line addition ("Count from the list, not the heading") absent from source. Backport direction is unidirectional into new trees only; forward-port to source is explicitly out of scope. Recorded as no-action.
- **T6–T12**: All path-rewrite-only. All confirmed correct by Phase 1–6 sweep operations.
- **C1, C2, C3**: Confirmed path-rewrite-only via per-file `diff` inspection. No substantive content divergences.
- **D1** (discovered): Manifest directed verifying `context/praxis/templates/browser-testing/` contains three files (`form-interaction.md`, `navigation.md`, `visual-validation.md`). Confirmed present. No-action.

### Decisions Made

- **T4 section ordering**: When merging three unique blocks into evaluator/prompt.md, a structural decision was required: where to place "Path Conventions in Bash Commands" relative to "Fast-Path for Targeted-Fix Iterations". The generator chose to insert it before Fast-Path with a `---` separator, maintaining the file's established section-break formatting pattern (line breaks before major subsections). This preserves visual scanning clarity without changing the logical flow.

- **PCRE example preservation**: The code snippet `rg --pcre2 '\.claude/specs/(?!archive)' context/praxis/` appears in T2 and T3 output. Rather than rewriting the `.claude/specs/` substring to `context/praxis/specs/`, it was preserved as-is because it demonstrates a search pattern using look-ahead syntax—rewriting the pattern would defeat the pedagogical purpose (showing what to search for when using PCRE negation). This is consistent with the Phase 1 precedent for illustrative code examples in skill-implementation.md and is called out in the evaluator's acceptance analysis.

- **Scope boundary for lesson detail files**: L1 bumped the weight in the index only. The lesson's detail file (sweep-table-in-handoff.md) contains prose references to the weight value that would logically trail the index change. However, the task prompt explicitly states lesson detail content is "out of scope per task prompt", so only the authoritative index entry was updated. A future maintenance task can trail the prose when convenient.

- **Phase 8 R1–R4 carve-out**: The Phase 8 review recommendations (R1: evaluator-first pipeline catalogue, R2: Phase 1 replacement guidance, R3–R4: generator sections) were not included. The authoring work those recommendations describe is explicitly out of scope for this parity backport task. This carve-out is intentional and is documented in the evaluator's Phase 8 R1–R4 check section.

### Validations

- **Parity sweep**: PASS — All 17 manifest rows plus D1 addressed with explicit classifications. No silent skips.
- **Actionable-row verification**: PASS — L1 weight bump confirmed at 3 in `rg` output. T1 two sections confirmed present. T2 file exists. T3 file exists. T4 three unique blocks confirmed present via search.
- **Path-rewrite discipline**: PASS — Post-port `rg --pcre2` audit across frameworks/praxis/ and context/praxis/ found zero unintended `.claude/` path references in newly-ported files. The three PCRE illustrative examples are documented exceptions per the rubric.
- **Authoritative diff re-run**: PASS — `diff -qr .claude/lessons/ context/praxis/lessons/` shows L1 index diff resolved (no "index.yaml" line in output). Lessons tree residual diffs are acceptable (path-rewrite-only). `diff -qr .claude/templates/ frameworks/praxis/templates/` confirms all T1–T4 changes landed; all residual diffs are acceptable per rubric (path-rewrite-only, scaffold-owned content, or target-ahead).
- **Scope containment**: PASS — `git status --short` shows only expected files modified/created within scope: L1 target, T1–T4 targets, handoffs, process reflection.
- **Phase 8 R1–R4 carve-out verification**: PASS — No evaluator-first pipeline, Phase 1 replacement, or general.md generator sections leaked into the output. Carve-out respected.

### Issues encountered and fixed

None. The manifest validated exactly against disk reality at task start. All classification decisions matched observed diffs. All path rewrites applied cleanly with zero conflicts. The PCRE code snippet preservation decision was proactively documented in the generator's Deviations section to prevent audit confusion.

### Learnings

- **Manifest-driven inspection patterns**: The discovered-row mechanism (D1 browser-testing check) is effective for catching expected-residuals. The manifest directed the generator to add an expected check if the directory existed; all three files were present, so the check was recorded as a passing no-action discovery rather than a scope expansion. This is the rubric-correct treatment.

- **Illustrative code examples as non-rewritable content**: The PCRE example code snippet required explicit exception handling. The rule—rewrite all `.claude/` path references—has a documented exception for illustrative code that demonstrates search patterns. This exception was established in Phase 1 (skill-implementation.md) and correctly applied here. Future path-rewrite sweeps should cite this precedent.

- **Bidirectional merge discipline**: T4 required merging three blocks from two sources (source-ahead content + target-ahead content). Treating the target as the merge base and applying source additions while preserving target-extra sections ensures no information is lost. The section-break formatting choice (adding `---`) maintains the file's existing style without semantic changes.

- **Index-vs-detail separation**: L1's weight bump touches the index only, trailing the decision that lesson detail prose is out of scope. This pattern (index as authoritative, detail as advisory) is standard in the frameworks-and-routes architecture. Future backports can maintain this discipline.

### Sub-phase table

| Row ID | Target File | What Changed | Verdict |
|--------|-------------|--------------|---------|
| L1 | context/praxis/lessons/index.yaml | Bumped sweep-table-in-handoff weight 2→3 | Passed |
| T1 | frameworks/praxis/templates/composition-diagram.md | Added "Two-Pass Acceptance-Criteria Audit" + "Three-Layered Portability Discipline" sections in Evaluator Templates | Passed |
| T2 | frameworks/praxis/templates/evaluator/content-copy-audit.md | Created new file with path rewrites applied; PCRE example preserved | Passed |
| T3 | frameworks/praxis/templates/generator/content-copy-with-path-rewrites.md | Created new file; no substantive rewrites needed (PCRE example preserved) | Passed |
| T4 | frameworks/praxis/templates/evaluator/prompt.md | Merged PCRE paragraph + "Path Conventions in Bash Commands" section from source; "Fast-Path" section from target preserved | Passed |
| L2 | .claude/lessons/fixture-isolation-for-round-trip-tests.md | Path-rewrite-only; no action | No-action |
| L3 | .claude/lessons/three-layered-portability-discipline.md | Path-rewrite-only; no action | No-action |
| T5 | frameworks/praxis/templates/generator/skill-implementation.md | Target-ahead; source trails. Forward-port out of scope; no action | No-action |
| T6–T12 | Various templates | All path-rewrite-only; correctly rewritten in Phase 1–6 | No-action |
| C1–C3 | context/praxis/templates/ | All path-rewrite-only; confirmed by per-file diff | No-action |
| D1 | context/praxis/templates/browser-testing/ | Directory check: all three files present; no missing content | No-action |

### Lessons Applied

**sweep-table-in-handoff** — The Sweep Table above documents all 17 manifest rows plus one discovered row (D1), with explicit classification, decision, and reasoning for each. No row was silently skipped. Rows classified as no-action appear with substantive rationale (e.g., "correctly rewritten during Phase 1", "target-ahead / source trails", "path-rewrite-only confirmed by diff"). This is the load-bearing artefact of this task's audit trail.

**fix-all-errors** — During T2 and T3 file creation, every `.claude/` reference in the source content was audited. The PCRE example code snippets are illustrative search-pattern strings (demonstrating `(?!archive)` negative look-ahead syntax), not path references to content, and were correctly preserved per the established exception. A post-port `rg --pcre2` audit across the new-tree directories confirmed zero unintended `.claude/` path references remaining in the newly-ported files.

**handoff-runtime-read** — The evaluator result confirmed that no source-tree drift exists from Phase 8's footprint (bootstrap cycle and grep sweep only, no template/lesson modifications). The manifest was compiled against the validated Phase 8 state. The authoritative `diff -qr` runs at task start confirmed the manifest matched disk reality exactly—no new divergences had appeared and no manifest rows had resolved themselves.

### Scope Carve-out: Phase 8 Review Recommendations

The Phase 8 review produced four recommendations (R1–R4): (1) add "evaluator-first pipeline" catalogue section to composition-diagram.md, (2) add "Phase 1 replacement for migration/validation tasks" guidance to evaluator/prompt.md, (3–4) add new sections to generator/general.md. These recommendations describe authoring work to enhance the templates beyond parity with `.claude/`. The Phase 9 task scope is strictly parity backport—propagate accumulated divergence into new trees, not author new framework sections. Per the evaluator's R1–R4 carve-out check, none of these recommendations leaked into the output. This scope boundary is recorded here to protect the audit trail: if a future reader asks why R1–R4 did not land during Phase 9, the answer is "intentionally out of scope for the parity backport task; carry forward for a future spec or post-spec authoring pass."

### Next action

Phase 9 implementation is complete. The next task is far-9-review (Phase 9 review — backport sweep), which depends on far-9-1 being passed. The review agent will verify the sweep table, validate that no unacceptable residuals remain, and check that the scope carve-out (R1–R4) was respected.

---
