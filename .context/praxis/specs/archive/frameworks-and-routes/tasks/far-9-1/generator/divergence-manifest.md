# Divergence Manifest — Phase 9 Backport Scope

This document enumerates every divergence between `.claude/` (the pre-migration source tree, still maintained during this spec) and the two new trees (`frameworks/praxis/`, `context/praxis/`) that Phase 9 must resolve. It was compiled during task authoring from authoritative diffs (`diff -qr` and per-file inspection) as of the start of Phase 9.

This is your SCOPE. Every row here is a candidate for backport action. Your job is to walk through each row, classify it per the rules in `decision-rubric.md`, pick the correct action, and apply it. Rows not listed here are out of scope — if you discover additional divergences during execution, surface them in your Deviations section rather than silently expanding scope.

## How to use this manifest

1. Read `decision-rubric.md` to understand the three divergence classifications (path-rewrite-only, content-divergent, new-only) and the action for each.
2. For each row below, confirm the classification matches reality by running the specific `diff` command listed, then apply the prescribed action.
3. Record your walk through every row as the Sweep Table in your handoff. No row may be silently skipped — if you classify a row as "no action" you must state why.

## Lessons tree (target: `context/praxis/lessons/`)

The context-side lessons tree was populated in Phase 6 from `.claude/lessons/`. Since then, three content drifts have accumulated between the two trees.

| # | Source file | Target file | Classification | Decision |
|---|-------------|-------------|----------------|----------|
| L1 | `.claude/lessons/index.yaml` | `context/praxis/lessons/index.yaml` | Content-divergent (weight bump) | Propagate the weight bump. `.claude/` shows `sweep-table-in-handoff` at weight 3; `context/praxis/` shows it at weight 2. The `.claude/` value is authoritative — `sweep-table-in-handoff.md` itself still documents "Promoted to weight 2" in its Validation section, but the index weight was bumped to 3 out of band; the lesson detail file's prose trails the index. Update `context/praxis/lessons/index.yaml` only. Do not touch the detail file's Validation prose in this task — that is lesson-content drift that belongs to a future `compact-lessons` pass, not a parity backport. |
| L2 | `.claude/lessons/three-layered-portability-discipline.md` | `context/praxis/lessons/three-layered-portability-discipline.md` | Path-rewrite-only | No action. The single line-5 diff is the `.claude/config/commands.json` vs `context/praxis/config/commands.json` reference — the context-side already has the correct new-tree path. `.claude/` retains the old path intentionally (the lesson was first authored against `.claude/config/`; its source copy should keep its native-era prose). This is a correctly-rewritten diff, not a backport target. |
| L3 | `.claude/lessons/fixture-isolation-for-round-trip-tests.md` | `context/praxis/lessons/fixture-isolation-for-round-trip-tests.md` | Path-rewrite-only | No action. Line-20 references `.claude/templates/evaluator/prompt.md` on the source side and `frameworks/praxis/templates/evaluator/prompt.md` on the target side. Correctly rewritten during Phase 6. |

## Templates tree — content parity (target: `frameworks/praxis/templates/`)

The framework-side templates tree was populated in Phase 1 from `.claude/templates/`. Since then, divergences have accumulated in both directions (some spec-authored additions landed in `.claude/`, others landed in `frameworks/praxis/` directly, and many files carry path-rewrite-only differences that are correct by design).

Use `diff <source> <target>` to inspect each row before acting. The **framework tree owns the new path references**; do not undo path rewrites the Phase 1/2 sweep already applied.

| # | Source file | Target file | Classification | Decision |
|---|-------------|-------------|----------------|----------|
| T1 | `.claude/templates/composition-diagram.md` | `frameworks/praxis/templates/composition-diagram.md` | Content-divergent (source has extra sections) | Backport two new sections from source to target: "Two-Pass Acceptance-Criteria Audit (Markdown/YAML Deliverables)" and "Three-Layered Portability Discipline (Project-Portable Deliverables)". Both are spec-authored during frameworks-and-routes Phases 5–6 and reference the two new lessons (`two-pass-acceptance-audit`, `three-layered-portability-discipline`) that already exist on both sides. Place the new sections inside the existing "Evaluator Templates" section of the target file, in the same relative position they occupy in the source file (after "Task Splitting Near Test Boundaries"). Preserve the line-5 path reference on the target as `frameworks/praxis/templates/` — do not overwrite it back to `.claude/templates/`. |
| T2 | `.claude/templates/evaluator/content-copy-audit.md` | `frameworks/praxis/templates/evaluator/content-copy-audit.md` | New-only (source) | Copy the file from source to target. This is a net-new evaluator template authored during Phase 1 or 2 for the content-copy audit pattern. Before copying, scan the file for `.claude/` path references and rewrite them to the new-tree paths per the Phase 2 rewrite-family conventions (same rules the rest of `frameworks/praxis/templates/` follows): `.claude/templates/` → `frameworks/praxis/templates/`, `.claude/lessons/` → `context/praxis/lessons/`, `.claude/specs/` → `context/praxis/specs/`, `.claude/config/` → `context/praxis/config/`, `.claude/references/` → `frameworks/praxis/references/`, `.claude/diagrams/praxis/` → `frameworks/praxis/diagrams/`, `.claude/diagrams/architecture/` and `.claude/diagrams/preview/` → `context/praxis/diagrams/`, `.claude/scripts/` → `frameworks/praxis/scripts/`. |
| T3 | `.claude/templates/generator/content-copy-with-path-rewrites.md` | `frameworks/praxis/templates/generator/content-copy-with-path-rewrites.md` | New-only (source) | Copy the file from source to target with the same path-rewrite pass described in T2. |
| T4 | `.claude/templates/evaluator/prompt.md` | `frameworks/praxis/templates/evaluator/prompt.md` | Content-divergent — bidirectional (each side has unique content) | Merge. `.claude/` has unique content: (a) the "PCRE look-ahead/look-behind" paragraph after the literal-brace paragraph in the Search-Tool Discipline section, and (b) the "Path Conventions in Bash Commands" section after "Working Directory". `frameworks/praxis/` has unique content: the "Fast-Path for Targeted-Fix Iterations" section after "Working Directory" (two paragraphs). Both additions are useful and non-conflicting. Target resolution: the merged `frameworks/praxis/templates/evaluator/prompt.md` should contain all three additions. Preferred ordering inside the file: (1) Search-Tool Discipline (existing literal-brace paragraph + new PCRE paragraph), (2) Working Directory (unchanged), (3) Path Conventions in Bash Commands (from `.claude/`), (4) Fast-Path for Targeted-Fix Iterations (from `frameworks/praxis/`, retained in place). Do NOT overwrite path references already rewritten on the target side (e.g., line 13's `context/praxis/specs/` and line 15's `context/praxis/` remain target-side paths). |
| T5 | `.claude/templates/generator/skill-implementation.md` | `frameworks/praxis/templates/generator/skill-implementation.md` | Content-divergent — target has extra content | No backport action. The 3-line target-side addition ("Count from the list, not the heading") is spec-authored during a later phase on the framework side directly. Source side trails target. Parity direction for this row is reversed (target is ahead of source). You could optionally forward-port the addition back to `.claude/templates/generator/skill-implementation.md` to keep the source tree in sync, but the spec scope is "backport into frameworks/praxis/ and context/praxis/" — not "maintain source parity". Record this row in the Sweep Table with decision "no action, target already has it; source trails and is out of scope for backport direction". |
| T6 | `.claude/templates/documentation/deviation.md` | `frameworks/praxis/templates/documentation/deviation.md` | Path-rewrite-only | No action. All 3 line diffs are path-reference rewrites the Phase 1 sweep correctly applied (`.claude/specs/` → `context/praxis/specs/`, `.claude/templates/session.md` → `context/praxis/templates/session.md`, `.claude/templates/handoff/` → `frameworks/praxis/templates/handoff/`). |
| T7 | `.claude/templates/documentation/review.md` | `frameworks/praxis/templates/documentation/review.md` | Path-rewrite-only | No action. 2 line diffs, both path rewrites. |
| T8 | `.claude/templates/documentation/standard.md` | `frameworks/praxis/templates/documentation/standard.md` | Path-rewrite-only | No action. 4 line diffs, all path rewrites. |
| T9 | `.claude/templates/evaluator/php-evaluator.md` | `frameworks/praxis/templates/evaluator/php-evaluator.md` | Path-rewrite-only | No action. 2 line diffs, both path rewrites. |
| T10 | `.claude/templates/generator/audit-driven-coordinated-fix.md` | `frameworks/praxis/templates/generator/audit-driven-coordinated-fix.md` | Path-rewrite-only | No action. 1 line diff, path rewrite. |
| T11 | `.claude/templates/generator/audit-procedure-template.md` | `frameworks/praxis/templates/generator/audit-procedure-template.md` | Path-rewrite-only | No action. 2 line diffs, both path rewrites (one in a link target and one inline text). |
| T12 | `.claude/templates/handoff/documentation-result.md` | `frameworks/praxis/templates/handoff/documentation-result.md` | Path-rewrite-only | No action. 2 line diffs, both path rewrites in example strings. |

## Templates tree — context-owned (target: `context/praxis/templates/`)

Scaffolds and project-bleed generator templates live in `context/praxis/templates/` by design (see spec.md: "these are project-specific scaffolds rather than framework-generic"). Three rows have content drift.

| # | Source file | Target file | Classification | Decision |
|---|-------------|-------------|----------------|----------|
| C1 | `.claude/templates/diagram.md` | `context/praxis/templates/diagram.md` | Content-divergent | Inspect both sides with `diff`. If `.claude/` has substantive content additions since the Phase 6 copy, backport them to `context/praxis/templates/diagram.md` with appropriate path rewrites. If the diff is path-rewrite-only, record as no action. Rationale for inspecting rather than prescribing: the scale of the diff was not surveyed during task authoring beyond "differs". |
| C2 | `.claude/templates/project-plan.md` | `context/praxis/templates/project-plan.md` | Content-divergent | Same procedure as C1. |
| C3 | `.claude/templates/generator/browser-procedure.md` | `context/praxis/templates/generator/browser-procedure.md` | Content-divergent | Same procedure as C1. |

## Templates tree — expected residuals (no action)

The following are `diff -qr` "Only in .claude/" or "Only in context/praxis/" entries that are structurally expected:

- `.claude/templates/` has scaffold files (`spec.md`, `session.md`, `project-plan.md`, `task.md`, `diagram.md`, `lesson-detail.md`, `tasks-index.yaml`, `progress-index.yaml`, `lessons-index.yaml`) and the three project-bleed generator templates (`add-field-type-yaml.md`, `test-values.md`, `browser-procedure.md`) and `browser-testing/`. These are **context-owned** content; the corresponding targets are in `context/praxis/templates/`, not `frameworks/praxis/templates/`. No "missing in frameworks" action is needed.
- `context/praxis/templates/` mirrors the scaffold set above. It has no `browser-testing/` subdirectory at the source of the diff since that directory is shared across both context and framework conceptually — verify during execution whether `context/praxis/templates/browser-testing/` contains `form-interaction.md`, `navigation.md`, `visual-validation.md` matching the source; if any are missing, treat as a New-only backport row (copy + path-rewrite) and add to the Sweep Table as a discovered row.

## Summary of actionable rows

- **L1**: update `context/praxis/lessons/index.yaml` weight entry for `sweep-table-in-handoff` from 2 to 3.
- **T1**: add two sections to `frameworks/praxis/templates/composition-diagram.md`.
- **T2**: copy `evaluator/content-copy-audit.md` into `frameworks/praxis/templates/evaluator/` with path rewrites.
- **T3**: copy `generator/content-copy-with-path-rewrites.md` into `frameworks/praxis/templates/generator/` with path rewrites.
- **T4**: merge three unique content blocks into `frameworks/praxis/templates/evaluator/prompt.md`.
- **C1**, **C2**, **C3**: inspect and conditionally backport content additions to `context/praxis/templates/{diagram.md,project-plan.md,generator/browser-procedure.md}`.

All other rows are no-action and must be recorded as such in the Sweep Table with the classification reason.

## Out-of-scope note

This task does NOT include the Phase 8 review's Recommendations R1–R4 (new `base/evaluator-first-pipeline.yaml` entry in composition-diagram, "Phase 1 replacement for migration/validation tasks" section in `evaluator/prompt.md`, "When to create a static context file" and iteration-1 fallback sections in `generator/general.md`). Those are authoring work that belongs to a future spec or post-spec backport pass. If you see any invitation to add those sections while working — in the merge of T4, for instance — resist and record the resistance in your Deviations section.
