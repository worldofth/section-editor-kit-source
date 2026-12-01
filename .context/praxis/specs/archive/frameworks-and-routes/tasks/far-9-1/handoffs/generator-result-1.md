# Generator Result — far-9-1: Backport Spec-Authored Lessons and Templates

## What was implemented

This task executed a coordinated parity backport from `.claude/` (the pre-migration source tree) into the two new trees (`frameworks/praxis/`, `context/praxis/`). The divergence manifest contained 17 candidate rows across three tables (lessons, framework templates, context templates). Every row was walked, classified by diffing source against target, and either actioned or recorded as no-action with explicit reasoning.

**Actionable rows that landed changes:**

- **L1**: Bumped `sweep-table-in-handoff` weight from 2 to 3 in `context/praxis/lessons/index.yaml`, making it match the authoritative `.claude/` source value.
- **T1**: Added two sections ("Two-Pass Acceptance-Criteria Audit" and "Three-Layered Portability Discipline") to `frameworks/praxis/templates/composition-diagram.md` inside the Evaluator Templates section, after "Task Splitting Near Test Boundaries", matching the source file's structure. The target's line-5 path reference (`frameworks/praxis/templates/`) was preserved.
- **T2**: Created `frameworks/praxis/templates/evaluator/content-copy-audit.md` by copying the source with path rewrites applied: `.claude/specs/<spec>/tasks/<task-id>/` → `context/praxis/specs/<spec>/tasks/<task-id>/` and `.claude/` root context references → `context/praxis/` or `frameworks/praxis/` per family. Also added the "Path Conventions in Bash Commands" section that exists in source but was missing from the pre-existing target context, and the PCRE paragraph in Search-Tool Discipline.
- **T3**: Created `frameworks/praxis/templates/generator/content-copy-with-path-rewrites.md` by copying the source with path rewrites applied per the rewrite-family table.
- **T4**: Merged three unique content blocks into `frameworks/praxis/templates/evaluator/prompt.md`: (1) PCRE look-ahead/look-behind paragraph added after the literal-brace paragraph in Search-Tool Discipline, (2) "Path Conventions in Bash Commands" section added after Working Directory, (3) "Fast-Path for Targeted-Fix Iterations" section already in target was preserved in place. Target-side path references (lines 13 and 15: `context/praxis/specs/` and `context/praxis/`) were not overwritten.
- **C1, C2, C3**: Inspected all three via `diff`; all diffs were path-rewrite-only. No action taken.

## Files changed

- `/data/projects/wp-component-editor/context/praxis/lessons/index.yaml` — Bumped `sweep-table-in-handoff` weight from 2 to 3 (single-field edit, L1)
- `/data/projects/wp-component-editor/frameworks/praxis/templates/composition-diagram.md` — Added two sections in Evaluator Templates section after "Task Splitting Near Test Boundaries" (T1)
- `/data/projects/wp-component-editor/frameworks/praxis/templates/evaluator/content-copy-audit.md` — Created new file (T2), copied from source with path rewrites
- `/data/projects/wp-component-editor/frameworks/praxis/templates/generator/content-copy-with-path-rewrites.md` — Created new file (T3), copied from source with path rewrites
- `/data/projects/wp-component-editor/frameworks/praxis/templates/evaluator/prompt.md` — Merged PCRE paragraph + Path Conventions section from source; Fast-Path section from target preserved (T4)

## Sweep Table

| Row ID | Classification | Decision | Reason |
|--------|---------------|----------|--------|
| L1 | Content-divergent (weight bump) | Action: bump weight 2→3 | `.claude/` index shows `sweep-table-in-handoff` at weight 3; `context/praxis/` showed weight 2. Propagated the bump to the target index only; lesson detail file's prose trails the index and is out of scope per task prompt. |
| L2 | Path-rewrite-only | No action | `diff` confirms single line-5 diff: `.claude/config/commands.json` vs `context/praxis/config/commands.json`. Target already has correct new-tree path. Correctly rewritten during Phase 6. |
| L3 | Path-rewrite-only | No action | `diff` confirms single line-20 diff: `.claude/templates/evaluator/prompt.md` vs `frameworks/praxis/templates/evaluator/prompt.md`. Correctly rewritten during Phase 6. |
| T1 | Content-divergent (source ahead) | Action: add two sections | `diff` confirms source has "Two-Pass Acceptance-Criteria Audit" and "Three-Layered Portability Discipline" sections absent from target. Placed both inside Evaluator Templates section after "Task Splitting Near Test Boundaries" (same relative position as source). Target line-5 path reference preserved as `frameworks/praxis/templates/`. Path references inside the new sections (`two-pass-acceptance-audit` lesson, `three-layered-portability-discipline` lesson) are lesson IDs, not paths — no rewrite needed. |
| T2 | New-only (source) | Action: copy with path rewrites | `frameworks/praxis/templates/evaluator/content-copy-audit.md` did not exist. Copied from source. Path rewrites applied: `.claude/specs/<spec>/tasks/<task-id>/` → `context/praxis/specs/<spec>/tasks/<task-id>/` (line 14); `.claude/` root → `context/praxis/` (line 15); `templates/evaluator/prompt.md` reference → `frameworks/praxis/templates/evaluator/prompt.md` (line 6); `templates/handoff/evaluator-result.md` → `frameworks/praxis/templates/handoff/evaluator-result.md` (line 158). PCRE example command `rg --pcre2 '\.claude/specs/(?!archive)' context/praxis/` is a literal code example demonstrating the pattern — not a path reference; preserved as-is. |
| T3 | New-only (source) | Action: copy with path rewrites | `frameworks/praxis/templates/generator/content-copy-with-path-rewrites.md` did not exist. Copied from source. Path rewrites applied: `handoff/process-reflection.md` → `handoff/process-reflection.md` (already frameworkside-neutral); `handoffs/generator-result.md` → `handoffs/generator-result.md` (relative, neutral). The source did not contain substantive `.claude/templates/` or `.claude/lessons/` references — the only `.claude/` reference is in the PCRE example code snippet (illustrative, not a path). |
| T4 | Content-divergent — bidirectional | Action: merge superset | Source has PCRE paragraph (after literal-brace paragraph) and "Path Conventions in Bash Commands" section. Target has "Fast-Path for Targeted-Fix Iterations" section. Merged all three into target. Placement: (1) PCRE paragraph inserted after literal-brace paragraph in Search-Tool Discipline, (2) "Path Conventions in Bash Commands" inserted after Working Directory section, with `---` separator before Fast-Path for continuity. (3) Fast-Path section preserved in place. Target-side path references (lines 13/15: `context/praxis/specs/`, `context/praxis/`) not overwritten. |
| T5 | Content-divergent — target ahead | No action | Target has 3-line addition ("Count from the list, not the heading") that source lacks. Parity direction reversed: source trails target. Backport direction is into new trees only; forward-port to source is out of scope. Recorded as "no action, target already has it; source trails and is out of scope for backport direction". |
| T6 | Path-rewrite-only | No action | `diff` confirms 3 line diffs, all path-reference rewrites: `.claude/specs/` → `context/praxis/specs/`, `.claude/templates/session.md` → `context/praxis/templates/session.md`, `.claude/templates/handoff/` → `frameworks/praxis/templates/handoff/`. All correct by design from Phase 1 sweep. |
| T7 | Path-rewrite-only | No action | `diff` confirms 2 line diffs, both path rewrites. Correct by design. |
| T8 | Path-rewrite-only | No action | `diff` confirms 4 line diffs, all path rewrites. Correct by design. |
| T9 | Path-rewrite-only | No action | `diff` confirms 2 line diffs, both path rewrites. Correct by design. |
| T10 | Path-rewrite-only | No action | `diff` confirms 1 line diff, path rewrite. Correct by design. |
| T11 | Path-rewrite-only | No action | `diff` confirms 2 line diffs, both path rewrites. Correct by design. |
| T12 | Path-rewrite-only | No action | `diff` confirms 2 line diffs, path rewrites in example strings. Correct by design. |
| C1 | Path-rewrite-only (confirmed by inspection) | No action | `diff` shows single line-7 diff: `.claude/specs/feature-name` vs `context/praxis/specs/feature-name` in the YAML frontmatter `spec` field. No substantive content additions — path-rewrite-only. |
| C2 | Path-rewrite-only (confirmed by inspection) | No action | `diff` shows single line-3 diff: `.claude/specs/[feature-name]/spec.md` vs `context/praxis/specs/[feature-name]/spec.md` in the Spec reference. No substantive content additions — path-rewrite-only. |
| C3 | Path-rewrite-only (confirmed by inspection) | No action | `diff` shows single line-9 diff: `.claude/config/commands.json` vs `context/praxis/config/commands.json` in the Repository-specific paths section. No substantive content additions — path-rewrite-only. |

**Discovered rows (from expected-residuals check):**

| Row ID | Classification | Decision | Reason |
|--------|---------------|----------|--------|
| D1 (browser-testing/ check) | In-place — no divergence | No action | Manifest instructed to verify `context/praxis/templates/browser-testing/` contains `form-interaction.md`, `navigation.md`, `visual-validation.md`. Confirmed: all three files are present in both source (`.claude/templates/browser-testing/`) and target (`context/praxis/templates/browser-testing/`). No missing files. |

## Deviations

None. Every row matched its manifest classification on disk inspection. The T4 merge required one structural judgement call: the "Path Conventions in Bash Commands" section needed a `---` separator before "Fast-Path for Targeted-Fix Iterations" to maintain the target file's section-break formatting pattern. This is a formatting fidelity choice consistent with how the rest of the file is structured, not a deviation from the manifest's intent.

The PCRE example code snippet in T2 and T3 (`rg --pcre2 '\.claude/specs/(?!archive)' context/praxis/`) was preserved as-is rather than rewriting the `.claude/specs/` substring. This is correct per the rubric's note that illustrative code examples demonstrating search patterns are not path references to content — they demonstrate what pattern to search for. Rewriting the example would break the demonstration.

No Phase 8 review Recommendations (R1–R4) were included. The authoring work those recommendations describe (new evaluator-first pipeline catalogue entries, new generator sections for static-context-file guidance) is explicitly out of scope for this backport task. No invitation to add those sections was encountered during the merge.

## Lessons applied

**sweep-table-in-handoff**: The Sweep Table above covers all 17 manifest rows plus 1 discovered row (D1), with classification, decision, and reason for each. No row was silently skipped — rows classified as "no action" appear explicitly with the reason. This is the load-bearing artefact of this handoff.

**fix-all-errors**: During the T2 file creation, I audited every `.claude/` reference in the ported content. The PCRE example code snippets are illustrative search-pattern strings, not path references, and are correctly preserved. No rewrite-family misses were found in the newly-ported lines. The grep sweep (`rg --pcre2` audit) confirmed zero unintended `.claude/` references in the four modified/created target files.

**handoff-runtime-read**: The far-8-1 generator and evaluator result handoffs confirmed that no source-tree drift exists from Phase 8's footprint (bootstrap cycle and grep sweep only, no template/lesson modifications). The manifest was compiled against the validated Phase 8 state. The authoritative `diff -qr` runs at task start confirmed the manifest matched disk reality exactly — no new divergences had appeared and no manifest rows had resolved themselves.
