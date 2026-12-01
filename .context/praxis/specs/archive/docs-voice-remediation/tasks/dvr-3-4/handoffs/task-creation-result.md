# Task Creation Result: dvr-3-4

## Task overview

dvr-3-4 is batch B of the `defining-sections/` split: cli, global-sections-authoring, config-editor. Beyond the construction-aware em-dash removal it carries the phase's `content type` → `post type` terminology fix (global-sections-authoring L23/L35/L55/L59) and the concentrated A4 heading-policy judgment (config-editor: keep `Config Editor`/`Post Types`, sentence-case the rest). It depends on dvr-1-2 and on dvr-3-3 (batch A), whose conversion conventions it mirrors.

## Template catalogue patterns referenced

Generator adapts `generator/product-docs-content.md` as a construction-aware line-edit (keeps truthfulness pin + Discipline 5 + prose-only conventions; drops screenshot-manifest and source-of-definition disciplines), citing sba-7-1's glyph-vs-prose discriminator (`composition-diagram.md:177`), and additionally runtime-reads dvr-3-3's handoff for batch-A convention parity. Evaluator adapts `evaluator/prompt-markdown-only.md`; documentation uses `documentation/deviation.md`.

## Validations rationale

`[docs-build]`: confirmed in `config/commands.json`; composed as evaluator Phase 0 (documented override). This task adds a second prompt-level completeness gate, `rg -c 'content type'` = 0, alongside the per-page em-dash sweep; both are prompt-level acceptance gates, not commands.json tokens.

## Prompt design choices

Optimised for a construction-aware line-edit plus a terminology sweep, under the truthfulness pin. The generator runtime-reads batch A's handoff so the two `defining-sections/` halves read consistently. The terminology fix is framed as a completeness contract (whole-page `content type` sweep, not the four flagged line numbers) per enumerate-then-reconcile. Evaluator Phase E runs both sweeps; Phase Q carries the meaning-preservation read, a terminology-integrity check (no mangled `Post Types` label), and the concentrated A4 heading check.

## Concerns and risks

- **A4 is concentrated here.** config-editor's headings are the phase's main label-vs-sentence-case judgment; the evaluator checks that retained capitalization names genuine UI labels.
- **Terminology-integrity trap.** A blind `content type` → `post type` replace could corrupt a genuine "Post Types" UI label or a code identifier containing the substring; the prompt and evaluator both guard this.
- **Cross-batch consistency.** Depends on dvr-3-3; if batch A's conventions were idiosyncratic, this batch inherits them by design (consistency over local optimum).
