# Review-Fix Result — cg-5-review (Phase 5, Derivative generation)

Applies the human's `REQUEST_CHANGES: fix all` verdict on Decision 1 (M1 + L1) plus the approved Decision 3 template-catalogue recommendations (T1 + T2). No lessons-index edits (Decision 2 carried no recommendations). No `git` staging/commits — the orchestrator commits after the documentation step.

## Findings addressed

### M1 (Medium) — Internal contradiction: line 38 prohibition vs. frontmatter schema — FIXED

**File:** `.context/praxis/templates/generator/derivative-generation.md`, line 38.

The fix rescopes the prohibition to the marketing-emission surface it means, makes the two-surface distinction explicit, and adds the intentional-spelling clause. The `derivatives/{channel}.md` frontmatter schema (lines ~70, 78–79) is unchanged, as directed.

**Before:**
> §5 states the inference rule verbatim: *"Post class is inferred, not fielded: drive-to-article sets `derivative-of` to the anchor; native-value and probe omit it."* You do not add a `post_class:` field or a `derivative-of:` field to anything you write here — that emission is log-emit's job (Phase 6), downstream of this step. What you own is the **stance** each derivative takes, which shapes how you write it; the field itself gets set later, from the stance you record.

**After:**
> §5 states the inference rule verbatim: *"Post class is inferred, not fielded: drive-to-article sets `derivative-of` to the anchor; native-value and probe omit it."* That rule governs the **marketing tree**, not this step's working files: you do not emit a `post_class:` or `derivative-of:` field *into the marketing tree* (the calendar piece or dated log entry) — that emission is log-emit's job (Phase 6), downstream of this step. You DO record the post-class stance in the derivative working file's OWN frontmatter (the `./content/{piece}/derivatives/{channel}.md` schema below); that recorded stance is precisely the evidence log-emit reads to set the marketing-tree field later. The two surfaces are distinct — marketing-tree emission is forbidden here; frontmatter recording in the working file is required. (The differing spellings are deliberate, not a typo: `derivative-of`, hyphenated, is §5's marketing-tree key that log-emit sets; `derivative_of`, underscored, is the YAML frontmatter field in the working file below.) What you own is the **stance** each derivative takes, which shapes how you write it and which you record in the working file's frontmatter; the marketing-tree field gets set later by log-emit, from the stance you recorded.

This resolves the contradiction the two-agent failure scenario described: an agent anchoring on the prohibition and an agent anchoring on the schema now read a single consistent instruction — the marketing-tree emission is log-emit's, the working-file frontmatter stance is Phase 5's and required. The frontmatter schema (lines 78–79) was left exactly as-is, so the `derivative_of` inference contract cg-6-1 consumes is preserved.

### L1 (Low) — Handoff-narrative overclaim — NO DELIVERABLE EDIT (disposition recorded)

Under "fix all," verified that the overclaim requires no source/deliverable edit and that the claim is not present in the template.

- **Where the claim lives:** `.context/praxis/specs/content-generation/tasks/cg-5-1/handoffs/generator-result-1.md` — line 7 ("...neither marketing session uses the terms 'drive-to-article,' 'native-value,' or 'probe' at all") and line 31 ("neither marketing session uses the terms ... I read both sessions in full and confirmed their absence"). This is an **already-committed generator handoff narrative**.
- **Where the claim is NOT:** the deliverable `derivative-generation.md` carries no session-absence assertion. Grepping the deliverable for the three terms and for absence phrasing (`neither`/`does not use`/`no session`/`absent`) returns only the three post-class *definitions* (lines 34–36) and the §5 taxonomy attribution — all independently confirmed true. The template attributes the three-class taxonomy and the `derivative-of` inference to §5; it never claims the marketing sessions lack the word "probe" (the actual overclaim, contradicted by the unrelated "fit-probe" compound in `repurposing-engine-v1.md`).
- **Disposition:** No template/source correction needed. The overclaim exists only in committed handoff history, which is not rewritten (the evaluator already dispositioned it in `evaluator-result-1.md` Phase C, and `session-014.md` records it accurately as "with one 'fit-probe' compound usage unrelated to the taxonomy"). L1 is closed with no edit, consistent with the reviewer's and the human's "no source/deliverable edit needed" framing.

## Template-catalogue changes applied (Decision 3)

### T1 (medium) — Cross-element self-consistency check added to Phase Q — APPLIED

**File:** `.context/praxis/templates/evaluator/prompt-markdown-only.md`, Phase Q "Check for:" list (after the "Internal coherence" bullet).

Added a new **Cross-element self-consistency (prohibition vs prescribed schema)** bullet directing the evaluator, when a deliverable both states a field/emission prohibition AND prescribes an artefact schema (frontmatter, YAML block, log-entry grammar, file shape), to read the two against each other and flag any field the prohibition forbids that the schema then requires (or vice-versa). The bullet also directs confirming that a genuine two-surface distinction (marketing-tree emission forbidden vs. working-file frontmatter field required) is made explicit — an unqualified prohibition colliding with a later schema is a finding even when the intended distinction is defensible. Carries the cg-5-review M1 origin note so the check stays traceable to the miss it closes.

This is the specific backstop that would have caught M1: Phase Q previously verified the prohibition and the frontmatter example independently and passed both.

### T2 (low) — Registration-surface anchor pre-citation added — APPLIED

**File:** `.context/praxis/templates/generator/skill-implementation.md`, "Large-Catalogue Single-Section Reads — Pre-Cite an Anchor" section (appended after the existing guidance paragraph).

Added a **New generator-template registration — pre-cite both registration surfaces** sub-paragraph directing that when a task authors a new `generator/<name>.md` registration into `composition-diagram.md`, the runtime-read list pre-cites the `rg -n` anchor for both registration surfaces:
1. `## Generator Templates` H3 block — `rg -n '^## Generator Templates' .context/praxis/templates/composition-diagram.md`
2. `## Template Reference` list — `rg -n '^## Template Reference' .context/praxis/templates/composition-diagram.md`

It notes that pre-citing both anchors saves a discovery round and structurally prevents landing the registration on only one surface, and directs a post-write agreement check. Carries the cg-5-review Recommendation 2 origin note.

### Composition-diagram sync — NOT REQUIRED THIS PASS

No template-catalogue recommendation added or corrected `derivative-generation.md`'s catalogue entry. cg-5-1's inline registration already landed correctly on both surfaces (review Appendix A contract 8 PASS: H3 subsection at `composition-diagram.md:783` under `## Generator Templates`, Template Reference line at `:1155`, in agreement). No edit to `composition-diagram.md` was needed and none was made.

## Lesson-index changes

None. Decision 2 was "approve (no recommendations)"; no `.context/praxis/lessons/index.yaml` edit was made or required.

## Assumption-log discipline

No `spec.md` Assumption Validation Log edit. A3 stays **Pending** (behavioural — not evidenced by structural authoring), A5 stays **Pending**, A1/A2/A4 stay **Confirmed**, per the human decision and the review's Appendix B. No A3/A5 advancement was applied.

## Validation outcome (markdown-review, not a runtime suite)

There is no type-check/lint/test/build gate for a template-authoring diff (`validations: []`); validation is markdown-review. Re-read the changed `derivative-generation.md` in full and confirmed:

- **M1 resolved / internally coherent** — the rescoped line 38 no longer collides with the lines 78–79 frontmatter schema; the prohibition (marketing tree) and the requirement (working-file frontmatter) name distinct surfaces and the text states so explicitly.
- **Artefact citations still match** — `translate-to-angle.md` (facet-map schema comment), `draft-de-ai.md` (D2 "Lighter — inline highlight-and-ask", D4 re-inspection), `de-ai-checklist.md`, and `research-findings.md` §5 references are untouched and still read correctly.
- **Facet-map execution contract intact** — the immutable-`angle.md` read-from-frozen-map contract (lines 18, 26, 90) is untouched; nothing in the edit re-derives channel assignments or introduces an edit path into `angle.md`.
- **Runtime-reverification instruction intact** — the global (line 14) and per-section level-2 re-read instructions still read as load-bearing.
- **Frontmatter schema unchanged** — lines 70, 78–79 are byte-identical to pre-fix; the `derivative_of`-present-only-for-drive-to-article rule is preserved.
- **T1/T2 edits** — re-read both edited template files; the additions are internally coherent, mirror their sections' existing bullet/subsection shape, carry origin notes, and introduce no dangling cross-references.

Validation result: **PASS (markdown-review)**. Absent runtime gate is by design, not a failure.

## Re-review recommendation

The remediation is **low-complexity**: one one-paragraph rescope on the deliverable (schema untouched), two additive template-catalogue insertions, one no-op disposition (L1), zero composition-diagram / lesson-index / spec.md edits. A full re-review is not strictly required, but a light re-verification of the M1 rescope against the frontmatter schema before Phase 6 (cg-6-1) consumes the `derivative-of` contract is reasonable. On a clean re-read this phase is APPROVE-ready.

## Files changed (deliverable + catalogue)

- `.context/praxis/templates/generator/derivative-generation.md` — M1 rescope of line 38 (frontmatter schema unchanged).
- `.context/praxis/templates/evaluator/prompt-markdown-only.md` — T1 cross-element self-consistency check added to Phase Q.
- `.context/praxis/templates/generator/skill-implementation.md` — T2 registration-surface anchor pre-citation added to the Large-Catalogue Single-Section Reads section.

(No edit to `composition-diagram.md`, `lessons/index.yaml`, or `spec.md`.)
