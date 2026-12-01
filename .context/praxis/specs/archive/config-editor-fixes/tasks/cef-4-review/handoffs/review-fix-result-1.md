# Review Fix Result: cef-4-review (iteration 1)

## Scoped decisions honoured

From `handoffs/human-decision-result-1.md`:

- **Decision 1 (code)**: REQUEST_CHANGES — M1 only. L1, L2, L3 (code findings) not addressed.
- **Decision 2 (lessons)**: All four approved (L1 weight bump, L2 summary expansion, L3 new, L4 new).
- **Decision 3 (templates)**: T1 through T5 approved. T6 no change.

## Inline code fixes applied

### M1 — spec.md Assumption Validation Log A2

- `/data/projects/wp-component-editor/.claude/specs/config-editor-fixes/spec.md` — Row A2 updated from `Pending / - / - / -` to `Validated / 2026-04-16 / Phase 4 implementation (cef-4-1..5) / Five surgical patches closed all seven findings: two case-branch updates and one reconciliation guard (cef-4-1), two key renames (cef-4-2), one field-type YAML + two transformer cases (cef-4-3), one case reorder (cef-4-4), one serialiser flag (cef-4-5). No architectural changes.`

No source code changes. Single-row markdown edit.

## Lesson-catalogue changes applied

- `/data/projects/wp-component-editor/.claude/lessons/index.yaml`:
  - `total_lessons`: 22 → 24
  - `fix-all-errors`: weight 2 → 3 (L1)
  - `reconciliation-awareness`: summary extended with the remediation signature sentence "Remediation signature: declare every key the transformer reads as a hidden form field if not user-facing." (L2)
  - New entry `handoff-runtime-read` (weight 1, category process) appended with summary (L3)
  - New entry `sweep-table-in-handoff` (weight 1, category process) appended with summary (L4)
- `/data/projects/wp-component-editor/.claude/lessons/handoff-runtime-read.md` — New detail file following the lesson-detail template (What we learned / Origin story / When it applies / Counter-examples / Validation). Origin cites cef-4-1..5 sequential-on-same-file pattern. (L3)
- `/data/projects/wp-component-editor/.claude/lessons/sweep-table-in-handoff.md` — New detail file. Origin cites cef-4-4 sibling-case table and cef-4-5 call-site catalogue. (L4)

## Template-catalogue changes applied

- `/data/projects/wp-component-editor/.claude/templates/generator/coordinated-fix.md` — **New file** (T1). Codifies the cef-4-1 bundled-findings pattern: confirm each named finding is addressable, require a sweep table in the handoff, license third-level fixes uncovered via reconciliation tracing, prescribes `fix-all-errors` + `reconciliation-awareness` by default, embeds the `handoff-runtime-read` pattern and the grep/rg alias warning.
- `/data/projects/wp-component-editor/.claude/templates/generator/general.md`:
  - New `### Predecessor Handoff Runtime Read` subsection under Context (T2) — directs generators to read `generator-result-*.md` of predecessors that modified the same file and re-locate edit sites by structural markers rather than line numbers.
  - New paragraph **Synthetic regression tests when the natural site has been eliminated** (T3) — instructs the generator to state in the handoff when a test is synthetic (because a prior fix eliminated the natural regression site) and name the layer the synthetic fixture exercises.
  - New blockquote box with the grep/rg alias warning plus `-F` literal-brace guidance (T5) inserted immediately before the cross-cutting-change section.
- `/data/projects/wp-component-editor/.claude/templates/evaluator/prompt.md` — New `### Search-Tool Discipline` subsection under How to Work (T5), with the blockquote-boxed grep/rg alias warning + `-F` note.
- `/data/projects/wp-component-editor/.claude/templates/evaluator/php-evaluator.md` — Same `### Search-Tool Discipline` subsection added (T5).
- `/data/projects/wp-component-editor/.claude/templates/handoff/generator-result.md` — New `## Sweep Table (optional; required when fix-all-errors is prescribed)` section (T4) with column definitions (candidate-site / decision / reason) and a worked example drawn from cef-4-4.
- `/data/projects/wp-component-editor/.claude/templates/composition-diagram.md`:
  - New catalogue entry for `generator/coordinated-fix.md` under Generator Templates (T1), describing when to select it vs `general.md` and giving bundled-finding examples.
  - Added the same template to the Template Reference Generator Templates list.

T6 — No change required (human approval explicit). The `php-evaluator.md` vs default `evaluator/prompt.md` selection rule is intact.

## Validation

No source-code changes were made. Nothing under `src/`, `site/web/app/plugins/wp-component-editor/`, or any build-system file was touched. All edits are to:

- `.claude/specs/config-editor-fixes/spec.md` (markdown)
- `.claude/lessons/*.md`, `.claude/lessons/index.yaml` (lesson catalogue)
- `.claude/templates/...` (template catalogue)

No validation commands need to be run; there is no compiled output to verify, no test coverage that exercises these files, and no risk of regressing shipping functionality. The review-fix is documentation-only.

## Re-review recommendation

**Not required.** All changes are documentation-only edits. The human already approved each change in `human-decision-result-1.md`. The original review report explicitly states: "Re-review is not necessary if the human accepts M1 as a markdown-only edit. If the human wants the lesson weight change and the R1/R2 template edits also made in review-fix, those are likewise small edits that don't warrant re-review."

Proceed to the documentation step; orchestrator commits thereafter.
