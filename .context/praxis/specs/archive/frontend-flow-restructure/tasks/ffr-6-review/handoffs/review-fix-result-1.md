# Review-Fix Result — ffr-6-review (Phase 6: design Route Rework)

## Scope Applied

Human decision gate settled the scope ("approve all"):

- **Decision 1 (code findings)**: APPROVE — zero findings. No code fixes applied.
- **Decision 2 (lessons)**: No recommendations. No lesson changes applied.
- **Decision 3 (template catalogue)**: APPROVE BOTH. Applied exactly the two template-catalogue
  recommendations from the review's Section 3 — nothing else.

The browser road-test was NOT re-run (per prompt: render evidence routes back to the generator, not
here — and no finding concerned render evidence).

## Findings Addressed

| # | Severity | Source | Disposition |
|---|----------|--------|-------------|
| Section 3 Rec 1 | medium | phase-6-review § Section 3 | APPLIED — coordination-note origin location named in generator + evaluator route-authoring templates |
| Section 3 Rec 2 | low | phase-6-review § Section 3 | APPLIED — `playground/dist/index.html` nav-shell exception pre-cited in the design-route residue-grep guidance |

No code findings existed to address (Section 1 empty at all severities). No deferred findings. No new
coordination notes opened; no standing note flipped (this fix touches only praxis catalogue templates,
not the Phase-6 SKILL surface).

## Template Catalogue Changes Applied

### Edit 1 — `.context/praxis/templates/generator/praxis-route-update.md` (Recommendation 1)

Section: **Predecessor Output Runtime-Read** (§ predecessor-runtime-read discipline). Appended one
sentence-paragraph after the numbered runtime-read discipline (now line 100):

> For route-authoring tasks that close or carry forward a coordination note, the **origin text** of any
> predecessor's note lives in that predecessor's `handoffs/generator-result-N.md` "Coordination notes"
> section — NOT as an inline `COORDINATION-NOTE` comment in the SKILL files (inline comments are the
> convention only for infra scripts such as `scripts/generate-playground-nav.mjs`). Read the origin text
> there to cross-check a closure or carry-forward; do not sweep the `.frameworks/` SKILL tree for a
> marker that will not be present.

### Edit 2 — `.context/praxis/templates/evaluator/prompt-markdown-with-browser-roadtest.md` (Recommendations 1 + 2)

Placement note: the review named a "§ coordination-note verification" and a "§ Phase Q
index.html-residue grep guidance" in this evaluator template. Neither exists under those literal
headings — the template delegates Phases S/P/Q/Behavioural-S to `evaluator/prompt-markdown-only.md` and
states it "names which phases run and their task-specific bindings." The two additions were therefore
placed as explicit task-specific bindings immediately after that phase-delegation paragraph (the
template's designated home for bindings), which is the faithful intent of the recommendation.

Added two binding paragraphs (now lines 72–82):

> **Coordination-note origin binding (route-authoring tasks).** … coordination-note origin text lives
> in each predecessor's `handoffs/generator-result-N.md` "Coordination notes" section — NOT as an inline
> `COORDINATION-NOTE` comment in the SKILL files (inline comments are the convention only for infra
> scripts such as `scripts/generate-playground-nav.mjs`). Read the origin text there rather than
> sweeping the `.frameworks/` SKILL tree for a marker that will not be present. *(Recommendation 1)*

> **Design-route `index.html`-residue pre-cite.** … the only legitimate residual hits are the two
> `playground/dist/index.html` occurrences (the generated nav shell) — a permitted non-pin exception,
> not a rendered-half-naming residue. Treat those two as expected and do not re-flag them or re-derive
> the "genuinely different non-pin index.html" carve-out. *(Recommendation 2)*

### Composition-Diagram Sync

Not required. Both edits are prose clarifications to existing generator/evaluator template sections —
they add no pipeline step, alter no step wiring, and change no step ordering or handoff shape. The
composition model / pipeline diagram is unaffected.

## Post-Fix Scope Re-Check

The prompt's migration-axis and schema re-checks apply to code fixes in the Phase-6 SKILL surface.
No such fix was applied — the entire fix scope is two praxis-catalogue template edits — so those axes
are untouched by construction. Confirmations:

- **Four migration axes (render primitive / input / pin-write / rendered-half naming)** — untouched;
  no Phase-6 SKILL or spec file was edited.
- **Apparatus preserved (floor / motion / expressive-budget / adversarial)** — untouched; `design/SKILL.md`
  not in this diff.
- **Zero `index.html` rendered-half residue across the four parity sources** — unchanged; the design
  SKILL, library SKILL, `pin-meta.yaml`, and `pin-rationale.md` were not edited. (The only new
  `playground/dist/index.html` string introduced is inside the evaluator *template* as the pre-cited
  permitted nav-shell exception — catalogue guidance, not a parity source.)
- **Eight pin-schema keys untouched** — `pin-meta.yaml` not in this diff; keys/shapes/order intact.
- **`routes.md` "six routes"** — `routes.md` not edited; count unchanged.

## Files Edited (this step only)

- `.context/praxis/templates/generator/praxis-route-update.md` — +1 paragraph (Rec 1).
- `.context/praxis/templates/evaluator/prompt-markdown-with-browser-roadtest.md` — +2 binding paragraphs (Recs 1 + 2).

The other paths in `git diff --name-only` (`progress/session-011.md`, `progress/session-015.md`,
`tasks/ffr-6-review/handoffs/index.yaml`) are the preceding review step's coordination-note flips and
handoff bookkeeping — NOT edited by review-fix.

## Validation

Markdown-only diff (two praxis template files). No `.ts`/`.tsx`/`.php`/`.mjs`/`.css` source touched →
type-check / lint / build N/A; no test-regression surface. No git commit run (orchestrator commits).

## Status

Two approved template-catalogue edits applied; zero code fixes (none approved); zero lesson changes
(none recommended). No further action for review-fix. Ready for the documentation step to record the
passed Phase 6 state.
