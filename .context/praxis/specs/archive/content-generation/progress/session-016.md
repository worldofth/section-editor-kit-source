# Phase 5 Review Documentation — cg-5-review

Session 016 • timestamp: 2026-08-04T04:00:00Z

## Summary

**Verdict:** REQUEST_CHANGES (fix all) — successfully remediated by review-fix. Phase 5 (Derivative generation) is now passed and APPROVE-ready.

**Remediation scope:** One Medium finding (M1), one Low finding (L1); two template-catalogue recommendations approved and applied.

**Phase state:** Clean. The derivative-generation template is structurally sound; the internal contradiction between line 38 (field prohibition) and the frontmatter schema has been rescoped to clarify the two-surface distinction (marketing-tree emission vs. working-file frontmatter); the two supporting template edits (T1 cross-element self-consistency check, T2 registration-surface pre-citation) have been applied to prevent similar misses. 

**Assumption-log disposition:** A3 stays **Pending** — this is a behavioural assumption (facet-differentiated derivatives survive a lighter human-in-loop de-AI pass without re-entering slop) that only real derivative production against a real anchor can evidence. The mechanism is now in place (template, genuineness discipline, lighter-pass, recorded-weight machinery all sound), but terminal confirmation is deferred to a downstream real-content-run activity after A5 (human-judgement stopping condition) is itself evidenced. Keeping A3 Pending is the correct disposition and was endorsed by the human decision.

---

## Review Findings by Severity with Disposition

### Critical (C)
None.

### High (H)
None.

### Medium (M)

**M1 — Internal contradiction: line 38 prohibition vs. frontmatter schema — FIXED**

- **Finding:** Line 38 instructed the executing agent NOT to add `post_class:` or `derivative-of:` fields to "anything you write here," but the prescribed `./content/{piece}/derivatives/{channel}.md` frontmatter schema (lines 70, 78–79) requires exactly those two fields.
- **Root cause:** The prohibition and the schema each addressed a distinct surface (marketing-tree emission vs. working-file frontmatter), but line 38's absolute wording "to anything you write here" collided with the frontmatter requirement 40 lines later. This was an internal self-consistency miss caught only by independent cross-element verification, not by the generator's or evaluator's independent-element audits.
- **Failure scenario:** Two agents could diverge — one anchoring on the prohibition, one on the schema — producing structurally different derivative files, with the divergence landing on the `derivative-of` inference that cg-6-1 (log-emit) consumes.
- **Fix applied:** Review-fix rescoped line 38 to clarify the two surfaces: "You do not emit a `post_class:` or `derivative-of:` field *into the marketing tree* (the calendar piece or dated log entry) — that emission is log-emit's job (Phase 6), downstream of this step. You DO record the post-class stance in the derivative working file's OWN frontmatter (the `./content/{piece}/derivatives/{channel}.md` schema below); that recorded stance is precisely the evidence log-emit reads to set the marketing-tree field later." The frontmatter schema (lines 78–79) was left unchanged, preserving the `derivative_of` inference contract cg-6-1 consumes. The distinction is now explicit, and the two-surface reading is unambiguous.
- **Validation:** Markdown-review confirmed the rescope resolves the internal contradiction, the artefact citations remain intact, the facet-map execution contract is preserved, the runtime-reverification instruction is preserved, and the frontmatter schema is byte-identical to pre-fix.

### Low (L)

**L1 — Handoff-narrative overclaim — NO DELIVERABLE EDIT (disposition recorded)**

- **Finding:** The generator-result handoff stated "neither marketing session uses 'probe'" — one unrelated compound usage ("fit-probe") exists in `repurposing-engine-v1.md`.
- **Deliverable status:** The deliverable `derivative-generation.md` contains no session-absence assertion. It attributes the three-post-class taxonomy and the `derivative-of` inference only to `research-findings.md` §5, which is independently confirmed true.
- **Disposition:** The overclaim lives only in the already-committed generator handoff narrative (generator-result-1.md, lines 7 and 31), not in the template itself. Under "fix all," review-fix confirmed no source/deliverable edit was needed and recorded that L1 is closed with no template correction, consistent with the review's and human's framing. The evaluator already dispositioned this in evaluator-result-1.md Phase C, and session-015 recorded it accurately.

---

## Human Decisions

### Decision 1: Code Findings — REQUEST_CHANGES (fix all)
Human directed **REQUEST_CHANGES: fix all** — every severity (M1 and L1). Review-fix applied both per the human's routing:
- M1: Rescope line 38 to clarify marketing-tree (forbidden) vs. working-file-frontmatter (required) distinction; keep schema as-is.
- L1: Confirm no deliverable edit needed; disposition recorded.

### Decision 2: Lessons — Approve (no recommendations)
The review recommended no new lessons, no weight adjustments, no deprecations/merges. Human approved. No lessons-index edits.

### Decision 3: Template Catalogue — Approve (T1 + T2)
Human approved both template recommendations:
- **T1 (medium):** Add cross-element self-consistency check to `.context/praxis/templates/evaluator/prompt-markdown-only.md` Phase Q — when a template both states a field/emission prohibition and prescribes an artefact schema, read the two against each other and flag any contradiction (this specific gap let M1 through).
- **T2 (low):** In `.context/praxis/templates/generator/skill-implementation.md`, direct that when a task authors a new generator-template registration, pre-cite the `rg -n` anchors for both `composition-diagram.md` registration surfaces to save a discovery round.

---

## Remediation Applied

### Deliverable — derivative-generation.md

- **M1 rescope:** Line 38 re-scoped from "You do not add a `post_class:` field or a `derivative-of:` field to anything you write here" to "You do not emit a `post_class:` or `derivative-of:` field *into the marketing tree* (the calendar piece or dated log entry) — that emission is log-emit's job (Phase 6), downstream of this step. You DO record the post-class stance in the derivative working file's OWN frontmatter (the `./content/{piece}/derivatives/{channel}.md` schema below); that recorded stance is precisely the evidence log-emit reads to set the marketing-tree field later." Added explicit two-surface distinction and noted that the differing spellings (`derivative-of` hyphenated vs. `derivative_of` underscored) are deliberate. Frontmatter schema (lines 70, 78–79) unchanged.
- **Validation:** Full markdown-review pass; all external contracts verified; internal contradiction resolved.

### Templates Catalogue

**T1 — Cross-element self-consistency check:** Added to `.context/praxis/templates/evaluator/prompt-markdown-only.md`, Phase Q "Check for:" list. New bullet: *"Cross-element self-consistency (prohibition vs. prescribed schema): When a deliverable both states a field/emission prohibition and prescribes an artefact schema (frontmatter, YAML block, log-entry grammar, file shape), read the two against each other and flag any field the prohibition forbids that the schema then requires (or vice-versa). Confirm that a genuine two-surface distinction is made explicit — an unqualified prohibition colliding with a later schema is a finding even when the intended distinction is defensible."* Origin note: `cg-5-review Phase Q miss (M1)`.

**T2 — Registration-surface pre-citation:** Added to `.context/praxis/templates/generator/skill-implementation.md` (Large-Catalogue Single-Section Reads section). New sub-paragraph: *"New generator-template registration — pre-cite both registration surfaces: When a task authors a new `generator/<name>.md` registration into `composition-diagram.md`, pre-cite the `rg -n` anchors for both registration surfaces: (1) `## Generator Templates` H3 block — `rg -n '^## Generator Templates' .context/praxis/templates/composition-diagram.md`; (2) `## Template Reference` list — `rg -n '^## Template Reference' .context/praxis/templates/composition-diagram.md`. Pre-citing both anchors saves a discovery round and structurally prevents landing the registration on only one surface; perform a post-write agreement check."* Origin note: `cg-5-review Recommendation 2 (pre-citation, cg-5-1 process friction)`.

### Lessons Index
None. Decision 2 carried no recommendations.

### Spec Assumption Validation Log
No edits. A3 stays **Pending** per review's Appendix B disposition and human endorsement.

---

## Deferrals

None for Phase 5. The deferred behavioural gate (A3 production via real derivative set, plan's A5 anchor) is correctly recorded as downstream real-content-run activity (cg-6-1 log-emit depends on this phase; real-derivative validation is a later phase). Open coordination-note sweep in review Appendix B confirmed no live notes exist in Phase 5 surfaces.

---

## Follow-on Tasks Suggested

**Immediate next task:** cg-6-1 (log-emit step, Phase 6).

**Precondition:** cg-6-1 consumes the `derivative-of` inference contract recorded in the derivative working file's frontmatter (`./content/{piece}/derivatives/{channel}.md`). The M1 fix rescoped line 38 to clarify that this frontmatter field is Phase 5's responsibility (recorded in the working file) and marketing-tree emission is Phase 6's responsibility. Before cg-6-1 runs against real content, a light re-verification that the frontmatter schema remains the canonical source of the `derivative_of` recording discipline would be prudent — the M1 rescope touches that contract's boundary, and a quick schema confirmation (no code changes, just verification) would be low-cost insurance.

---

## Lessons Applied

None. No lessons were approved, amended, or newly codified in Decision 2 or Session 015.

---

## Validation — Markdown-Review Outcome

**No runtime suite.** The phase is markdown/YAML (validations array is empty); there is no type-check/lint/test/build gate by design. Validation substance lives in structural contracts and markdown-review parity.

**Markdown-review result: PASS.** Review-fix re-read the changed `derivative-generation.md` in full and independently confirmed:
- M1 internal contradiction resolved — line 38 and the frontmatter schema now name distinct surfaces (marketing-tree emission forbidden; frontmatter recording required) and the text states so explicitly.
- Artefact citations intact — `translate-to-angle.md` (facet-map schema), `draft-de-ai.md` (D2 "Lighter" heading, D4 re-inspection), `de-ai-checklist.md`, and `research-findings.md` §5 references untouched and correct.
- Facet-map execution contract preserved — the immutable-`angle.md` read-from-frozen-map never-re-derive rule (lines 18, 26, 90) untouched; no path re-derives channel assignments or introduces an edit path into angle.
- Runtime-reverification instruction intact — the global (line 14) and per-section level-2 re-read instructions (lines 26, 32, 54, 60) remain load-bearing.
- Frontmatter schema unchanged — lines 70, 78–79 byte-identical to pre-fix; the `derivative_of`-present-only-for-drive-to-article rule preserved.
- Template-catalogue edits coherent — T1/T2 additions mirror their sections' existing bullet/subsection shape, carry origin notes, introduce no dangling cross-references.

**Behavioural gate (A3 production).** Correctly deferred as downstream real-content-run activity. The plan's gate ("generate a derivative set from a real anchor across the three classes") requires a real co-authored anchor that this praxis-expansion spec does not produce. Not a finding; by design.

---

## Re-Review Recommendation

**A light re-verification (not a full re-review) is recommended before cg-6-1 runs.** The M1 remediation is low-complexity (one paragraph rescope; schema untouched; two additive template edits; no composition-diagram/lessons/spec edits), and review-fix's markdown-review pass confirms internal coherence. However, since the rescope touches the `derivative-of` frontmatter-field boundary that cg-6-1 depends on, a 15-minute spot-check that the frontmatter schema remains the canonical source for Phase 5's recorded stance is prudent before Phase 6 production begins. Expect no changes; verification is insurance, not a suspected defect.
