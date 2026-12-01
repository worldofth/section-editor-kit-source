## Session 15 - 2026-08-04T03:00:00Z REVIEW-FIX SESSION

### Task: cg-5-review - Phase 5 review — Derivative generation

**Status**: passed
**Complexity**: ~15min
**Type**: review-fix

### What was done

The Phase 5 review (recommendation: REQUEST_CHANGES; 0 Critical, 0 High, 1 Medium, 1 Low; Decision 2 lessons a no-op; Decision 3 Recommendations T1 and T2 both approved) was remediated per the human-decision scope contract (`handoffs/human-decision-result-1.md`, verdict "REQUEST_CHANGES: fix all"). All findings at every severity plus both approved template-catalogue recommendations were applied in one pass. Nothing deferred.

**M1 (Medium) — internal contradiction between line 38's field-emission prohibition and the `derivatives/{channel}.md` frontmatter schema.** `derivative-generation.md` line 38 forbade adding a `post_class:`/`derivative-of:` field to "anything you write here," but the prescribed working-file frontmatter schema (lines 70, 78–79) requires exactly those two fields. Rescoped line 38 to the marketing-emission surface it means: the prohibition now names the **marketing tree** (calendar piece / dated log entry — log-emit's Phase 6 job) explicitly, and the text now states plainly that recording the post-class stance in the derivative working file's OWN frontmatter is required and is the evidence log-emit reads. Added a one-clause note that the `derivative-of` (hyphen, §5 marketing-tree key) vs `derivative_of` (underscore, working-file frontmatter field) spelling divergence is deliberate, not a typo. The frontmatter schema (lines 70, 78–79) was left byte-identical, preserving the `derivative_of` inference contract cg-6-1 consumes.

**L1 (Low) — handoff-narrative overclaim.** Confirmed no deliverable/source edit is needed. The overclaim ("neither marketing session uses the terms ... at all," contradicted by the unrelated "fit-probe" compound in `repurposing-engine-v1.md`) lives ONLY in the already-committed generator handoff (`tasks/cg-5-1/handoffs/generator-result-1.md` lines 7 and 31), not in the template. Grepped `derivative-generation.md`: it carries no session-absence assertion — it only attributes the three-class taxonomy and the `derivative-of` inference to §5, which is independently confirmed true. Committed handoff history is not rewritten; the evaluator already dispositioned it (Phase C) and session-014 records it accurately. L1 closed with no edit.

**T1 (Decision 3, medium) — cross-element self-consistency check.** Added a `Cross-element self-consistency (prohibition vs prescribed schema)` bullet to `evaluator/prompt-markdown-only.md` Phase Q's "Check for:" list: when a deliverable both states a field/emission prohibition AND prescribes an artefact schema (frontmatter, YAML block, log-entry grammar, file shape), read the two against each other and flag any field the prohibition forbids that the schema then requires (or vice-versa), and confirm a genuine two-surface distinction is made explicit. This is the exact backstop that would have caught M1 (Phase Q had verified the prohibition and the schema independently and passed both).

**T2 (Decision 3, low) — registration-surface anchor pre-citation.** Extended `generator/skill-implementation.md`'s "Large-Catalogue Single-Section Reads — Pre-Cite an Anchor" section with a "New generator-template registration — pre-cite both registration surfaces" sub-paragraph: when a task authors a new `generator/<name>.md` registration, the runtime-read list pre-cites the `rg -n` anchor for BOTH `composition-diagram.md` surfaces (`^## Generator Templates` H3 block and `^## Template Reference` list), plus a post-write agreement check. Saves a discovery round and structurally prevents landing the registration on only one surface.

### Review findings summary

| ID | Severity | Status | Rationale |
|---|---|---|---|
| M1 | Medium | Fixed | `derivative-generation.md` line 38 rescoped to marketing-tree emission; two-surface distinction made explicit; intentional hyphen/underscore spelling noted; frontmatter schema (lines 70, 78–79) unchanged |
| L1 | Low | No edit (disposition recorded) | Overclaim lives only in committed `generator-result-1.md` narrative, not in the template; deliverable carries no session-absence claim; committed history not rewritten |
| T1 | Medium (Decision 3) | Fixed | Cross-element prohibition-vs-schema self-consistency check added to `evaluator/prompt-markdown-only.md` Phase Q |
| T2 | Low (Decision 3) | Fixed | Two-surface registration-anchor pre-citation added to `generator/skill-implementation.md` |

### Human decisions accepted

- **Decision 1 — Code Findings: REQUEST_CHANGES (fix all).** M1 fixed; L1 dispositioned no-edit. Both in scope.
- **Decision 2 — Lessons: Approve (no-op).** No lesson recommendations; no `lessons/index.yaml` edit made.
- **Decision 3 — Template Catalogue: Approve T1 + T2.** Both landed.
- **A3 stays Pending; A5 stays Pending; A1/A2/A4 stay Confirmed.** No `spec.md` assumption-log edit made in review-fix (A3 is behavioural, not evidenced by structural authoring).

### Files modified by review-fix

- `.context/praxis/templates/generator/derivative-generation.md` — M1 rescope of line 38 to the marketing-tree emission surface with explicit two-surface distinction and intentional-spelling clause; frontmatter schema untouched.
- `.context/praxis/templates/evaluator/prompt-markdown-only.md` — T1 cross-element self-consistency (prohibition vs prescribed schema) bullet added to Phase Q.
- `.context/praxis/templates/generator/skill-implementation.md` — T2 new-generator-template-registration two-surface anchor pre-citation added to the Large-Catalogue Single-Section Reads section.

No `./content` draft, no `spec.md` assumption-log row, no `composition-diagram.md` edit (cg-5-1's inline registration already landed correctly on both surfaces — Appendix A contract 8 PASS), no `lessons/index.yaml` edit, and no protected sibling template (`angle.md` / `translate-to-angle.md`, `draft-de-ai.md`, `de-ai-checklist.md`) was touched.

### Validation

Markdown template-authoring deliverable — no runtime type-check / lint / test / build gate (`validations: []`, not a finding). Markdown-review validation performed:
- Re-read the corrected `derivative-generation.md` in full: M1 resolved (the rescoped line 38 no longer collides with the lines 78–79 frontmatter schema; prohibition names the marketing tree, requirement names the working-file frontmatter — distinct surfaces, stated explicitly). The fix REPLACES the old wording (no stale wording left alongside).
- Artefact citations still match: `translate-to-angle.md` (facet-map schema comment), `draft-de-ai.md` (D2 "Lighter — inline highlight-and-ask", D4 re-inspection), `de-ai-checklist.md`, `research-findings.md` §5 — all untouched and still correct.
- Facet-map execution contract intact: the read-from-immutable-`angle.md`, never-re-derive contract (lines 18, 26, 90) is untouched; no edit path into `angle.md` was introduced; the runtime-reverification instruction (line 14, plus per-section) still reads as load-bearing.
- Frontmatter schema (lines 70, 78–79) byte-identical to pre-fix; `derivative_of`-present-only-for-drive-to-article rule preserved.
- Re-read both edited template files (T1, T2): additions are coherent, mirror their sections' existing shape, carry origin notes, no dangling cross-references.

Validation result: PASS (markdown-review). Absent runtime gate is by design, not a failure.

### Deferrals

None. All findings (M1, L1) and both approved recommendations (T1, T2) landed in one pass.

### Re-review recommendation

Remediation was low-complexity and non-structural: a one-paragraph rescope on the deliverable (frontmatter schema untouched), one no-op disposition (L1), and two purely additive template-catalogue insertions. A full re-review is not strictly warranted; a light re-verification of the M1 rescope against the frontmatter schema before cg-6-1 consumes the `derivative-of` contract is sufficient. On a clean re-read this phase is APPROVE-ready.

### Next action

Phase 5 review remediation complete. Orchestrator owns the commit (no git staging/commit run here). Register this session as session-015 (type review-fix, status passed) in `progress/index.yaml`, then let the documentation step mark cg-5-review reviewed before commit.
