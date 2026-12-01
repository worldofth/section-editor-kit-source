# Review Fix Result — fr-2-review (Phase 2: Playground infrastructure)

Applied the human-approved remediation set from the Phase 2 review decision gate:
Decision 1 = REQUEST_CHANGES (fix all — M1/M2/L1), Decision 2 = Approve (no lesson changes),
Decision 3 = Approve both template recommendations (T1/T2). All changes are markdown/YAML spec- and
template-hygiene edits; no runtime source (`src/`, `includes/`, or any compiled surface) was touched.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| M1: spec.md endorses the invalidated "imports `src/index.css`" playground design in four places | Medium | Fixed | Corrected all four locations to the reality-tested unscoped-stylesheet design; recorded the refinement in the epistemic-humility narrative (the "What We Know / HIGH confidence" playground bullet). |
| M2: AVL row A3 still `Pending` though this review confirms it | Medium | Fixed | Flipped A3 `Pending → Confirmed`, Validated When = Phase 2 (fr-2-review), Method = fr-2-2 dual-path browser road-test. |
| L1: A6 partial render-surface evidence unrecorded | Low | Fixed | Recorded A6's partial render-surface evidence in its AVL row; Current Status kept `Pending` (port half unexercised — not overclaimed). |

## Template Catalogue Changes Applied (Decision 3)

| Rec | Template | Change |
|-----|----------|--------|
| T1 | `.context/praxis/templates/evaluator/prompt.md` (Screenshot Directory Setup) | Added note: the path passed to `agent-browser screenshot` must be **absolute**; a relative path is misparsed by the CLI as a CSS selector, so the capture silently writes nothing. |
| T2 | `.context/praxis/templates/generator/general.md` (after "Prefer surgical edits") | Added note: `cat`/`head`/`sed`/`rg` in Bash do **not** satisfy the Edit tool's read precondition — the file must be opened with the Read tool in-session first, else Edit fails. |

`generator/general.md` and `evaluator/prompt.md` are the exact templates fr-2-1 and fr-2-2 were
composed from (confirmed via both task manifests), so the notes land on the templates that produced
the friction.

## Composition Diagram Sync

`templates/composition-diagram.md` reviewed, **no changes needed**: T1/T2 add operational notes to two
existing templates. No template file was created, renamed, or removed, and neither template's
purpose/applicability changed — so the catalogue's selection entries remain accurate.

## Lesson Changes Applied

None. Decision 2 was Approve with no lesson recommendations to action (both prescribed weight-5 lessons
already applied cleanly; no new lessons, weight changes, or deprecations).

## Deferred Findings

None — "fix all" was honoured across every finding and both template recommendations.

## Detail: M1 edit sites (spec.md)

- Line ~43 (What We Know / HIGH confidence, playground bullet): rewritten to the unscoped-stylesheet
  form (`@import "tailwindcss"` + generated `src/styles/tokens.generated.css` token layer + small
  `@theme` map) and now carries the **refinement narrative** — Phase 2's reality-test refined the
  original "import `src/index.css`" design because `src/index.css` nests its `@tailwind utilities` /
  `@theme inline` under the `.sek-editor, .sek-admin` scope and would render the playground unstyled.
- Line ~134 (Implementation Phases table, Phase 2 row): "token wiring via `src/index.css`" →
  "token wiring via a dedicated unscoped playground stylesheet (the generated `--sek-*` token layer,
  not `src/index.css`)".
- Line ~151 (Requirements): "inherits the real `--sek-*` tokens by importing `src/index.css`" →
  "inherits the real `--sek-*` tokens via its own unscoped stylesheet (the generated token layer, not
  `src/index.css`, whose utilities are scope-nested under `.sek-editor, .sek-admin`)".
- Line ~183 (Architecture Overview): the "importing `src/index.css` … for free" sentence rewritten to
  the own-unscoped-stylesheet form, explicitly noting that importing `src/index.css` would render the
  playground unstyled because its utilities/`@theme inline` are scope-nested.

Post-edit `rg "src/index.css"` on spec.md confirms all remaining mentions now frame the file as the
scope to **avoid**, not a thing to import (implementation ground truth: `playground/playground.css`
authors its own `@import "tailwindcss"` + `@import "../src/styles/tokens.generated.css"` + `@theme`
map and explicitly does not import `src/index.css`).

## Validation

No runtime source changed — only `spec.md` (spec prose + AVL rows) and two praxis template markdown
files. The Phase 2 review independently re-ran and recorded all gates green at HEAD (type-check, lint,
build, build:free, root `vite.config.ts` empty-diff, nav idempotence); this pass touches no
compiled/executed surface, so that "green at HEAD" statement is unperturbed and no gate re-run is
required. Per the base template's post-closure clause, this is explicitly the markdown-only case, not
the runtime-source case.

## Git

Left unstaged per prompt instruction — the orchestrator commits after the documentation step.

## Recommendation

Fixes are metadata/spec-hygiene only and self-verifying by inspection. Proceed to the documentation
step (progress session + commit); a re-review is not warranted for these markdown/YAML corrections.
