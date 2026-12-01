# Review-Fix Result Handoff — skt-4-review (Phase 4: Canonical vocabulary + shared assets)

**Path taken:** inline (all three fixes are self-contained markdown/template edits; no
task-creation path warranted). No mechanical gate to re-run — the two deliverable fixes are on
`validations: []` markdown files, and the template edit is a doc-catalogue change.

## Scope confirmation (recorded decisions honoured, not re-asked)

Per `human-decision-result-1.md`:

- **Decision 1 — Code findings: REQUEST_CHANGES (fix all).** Both Low findings remediated (L1, L2).
- **Decision 2 — Lessons: Approve (None).** Lessons index left untouched, as directed.
- **Decision 3 — Template catalogue: Approve Rec 1.** Applied inline.

## What was applied

### L1 — AVL annotation asymmetry (deliverable fix)

`spec.md`, assumption A6 row (`Terse header comments stay accurate without an automated check`).
Added a parallel breadcrumb for parity with A8's annotation style:

- **Validated When:** `Phase 4 (skt-4-4) — groundwork; empirical test Phase 5/6`
- **Validation Method:** populated — the commented-template convention document
  (`conventions/commented-template-convention.md`) formally establishes the terse three-part
  header-comment format with a dual-engine Hero worked example; groundwork that defines the
  convention, not an exercise of whether terse comments stay accurate in practice.
- **Outcome:** populated — convention defined on paper (3-part header, dual-engine byte-identical
  parity, cta-1 contrast); accuracy-without-automated-check is only tested empirically in Phases
  5/6 when the twelve real section templates are authored against it.

**Status column stays `Pending`** — only the annotation asymmetry with A8 was corrected; no
validation was overclaimed. Verified the cited convention-doc path exists before citing it
(`conventions/commented-template-convention.md` present).

### L2 — 35-vs-36 field-type count presentation (deliverable fix)

`vocabulary/fieldwork-vocabulary.md`, the former "### The 35-type count, and the `global-section`
exclusion" section (now "### Field-type coverage: 35 showcased types (`global-section` excluded)").

- **Single authoritative headline:** the section now leads unambiguously with **"The free kit
  showcases 35 field types"** (35 = content-hierarchy.md's 36-type baseline minus the premium-
  excluded `global-section`). The `35` is the only headline figure a reader meets first.
- **Honesty note preserved but subordinated:** the independent-enumeration-totals-36 disclosure,
  its content-hierarchy.md arithmetic-inconsistency tracing (the `select-single`/block-3 and
  `address`/`map`/`location`/block-11 examples), and the full 36-type alphabetical list are all
  moved into a single subordinate `> ` blockquote "Reconciliation footnote". Every `36` mention
  now lives inside that footnote or is the derivation source for 35; no competing headline figure
  remains in the body.
- **Not fabricated:** verified the count against the doc's own per-block tables/list — the
  alphabetical enumeration genuinely contains 36 distinct types (`wc -l` = 36), so the footnote's
  "36 actually assigned" statement is retained truthfully rather than being falsified to match the
  headline 35. The tension the reviewer flagged (nominal-35 vs. literal-36) is presented honestly:
  35 as the documented/pre-approved headline, 36 as the subordinate literal re-count, with Phase 5
  named as the empirical settler.

### Template Rec 1 (template-catalogue edit, inline)

`.context/praxis/templates/generator/general.md`. Added a one-line "Batch shell commands (array
loops)" note to the existing zsh/ripgrep shell-guidance blockquote: inline Bash-tool array loops
in this environment must use zsh-safe syntax or be written to an explicit `#!/usr/bin/env bash`
script file, since bash-only array constructs can misparse under the user's zsh. Cites skt-4-3's
12-image batch-curl one-shot friction as the evidence.

## Files changed

| File | Change |
|---|---|
| `.context/praxis/specs/starterkit-themes/spec.md` | A6 AVL row — added `Phase 4 (skt-4-4) — groundwork` Validated-When breadcrumb + Method/Outcome; Status unchanged (`Pending`) |
| `.context/praxis/specs/starterkit-themes/vocabulary/fieldwork-vocabulary.md` | Count section reframed to a single `35` headline; 36-detail honesty note subordinated to a footnote blockquote |
| `.context/praxis/templates/generator/general.md` | Added zsh-safe batch-array-loop one-line note to the shell-guidance blockquote |

## Not touched (as directed)

- **Lessons index** — Decision 2 was Approve-None; `lessons/index.yaml` and detail files untouched.
- **`templates/composition-diagram.md`** — no file under `templates/` was added, renamed, or
  removed (only in-place content edit to `general.md`), so no composition-diagram update is owed.
- No PHP/React/section-YAML surface exists this phase; no PHPUnit/Vitest/browser leg applies. The
  icon build-script and demo-image deliverables were not among the approved fixes, so
  `npm run design:icons` / demo-image re-fetch were correctly not re-run.

## Re-verification

- Re-read all three edited regions; edits landed as intended.
- `rg '\b3[56]\b' vocabulary/fieldwork-vocabulary.md` confirms `35` appears only as the headline
  and derivation; all `36` mentions are inside the subordinate footnote.
- `rg 'The 35-type count'` returns no lingering references to the old heading anywhere in the spec.
- A6 row confirmed to carry the new annotations with Status still `Pending`.

## Recommended next step

Re-review is recommended per the review-fix template. The scope was two documentation-consistency
nits plus one low-priority template note — all cosmetic/audit-trail, none touching a correctness
surface — so a light confirmatory re-review (or folding the check into the documentation step that
marks skt-4-review `passed`) is sufficient. Per the routing summary, **documentation runs next to
mark skt-4-review `passed`** and to record the `type: review-fix` progress session (bookkeeping is
the documentation step's responsibility in this pipeline, not review-fix's).
