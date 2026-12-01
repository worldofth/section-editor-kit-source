# Generator Result — bcf-6-1: Author synthesise-system SKILL (iteration 2)

## Iteration Context

This is iter-2 after the iter-1 evaluator (`evaluator-result-1.md`) returned verdict `iterate` with one High finding and two Medium findings. The iter-1 deliverable is preserved at `generator-result-1.md`; this handoff documents only the delta — three targeted edits to the existing SKILL at `.frameworks/brand/routes/synthesise-system/SKILL.md`.

## What Was Fixed

### S6-F1 (High) — `terminology-bank` sub-field count inconsistency in Element 1

The Element 1 narrative description of `voice.yaml` (formerly line 164) included `disambiguation` as a fourth sub-field of `terminology-bank`, diverging from both the schema-parity assertion paragraph (three sub-fields) and `spec.md` Data Models (three sub-fields: `preferred, banned, synonyms`).

Fix: removed `disambiguation` from the narrative description. The line now reads `terminology-bank (preferred, banned, synonyms)`, aligning with the spec's canonical three-field form and with the schema-parity paragraph already present in the same Element 1 section. Both the narrative and the parity paragraph now agree with `spec.md` Data Models. No spec-drift note is warranted — `disambiguation` does not appear in the spec's abbreviated Bundle outputs schema.

### P5-F1 (Medium) — Two of five category-synthesis H2 section names absent from Phase 1

The Phase 1 synthesis-reading instruction named only three of the five category-synthesis H2 section names (`Session citations`, `Cross-framework patterns`, `Tensions held`), leaving `Weight-promotion candidates` and `Emerging questions` unnamed.

Fix: replaced the Phase 1 opening paragraph with a revised version that explicitly enumerates all five H2 section names (`## Tensions held`, `## Cross-framework patterns`, `## Weight-promotion candidates`, `## Emerging questions`, `## Session citations`) and distinguishes the three that are synthesis inputs from the two that are corpus-mutation signal. The new text states: "The other two sections — `Weight-promotion candidates` and `Emerging questions` — are corpus-mutation signal consumed by `review-questions`, not synthesis inputs for this route; acknowledge their presence but do not read them into the bundle composition."

### S8-F1 (Medium) — Boundaries section missing transform-not-author cross-reference to Element 5

The Boundaries section lacked an explicit transform-not-author cross-reference to Element 5. The reference was present only in What-Route-NOT-Do.

Fix: added a new paragraph to the Boundaries section between the AC11 lazy-context-loading paragraph and the "Does not run init" paragraph. The new paragraph reads: "The synthesis is a TRANSFORM, not original authorship — it composes and re-renders source content from session artefacts, category syntheses, and foundation; it does not invent content the workshop sessions did not produce. See Element 5 (Transform-Not-Author) for the four specific discipline constraints this imposes."

## Files Changed in This Iteration

| File | Change |
|------|--------|
| `/data/projects/wp-component-editor/.frameworks/brand/routes/synthesise-system/SKILL.md` | Three targeted edits: (1) removed `disambiguation` from voice.yaml terminology-bank narrative in Element 1 line 164; (2) replaced Phase 1 opening paragraph to enumerate all five category-synthesis H2 section names with explicit acknowledged-but-not-consumed note for Weight-promotion candidates and Emerging questions; (3) added transform-not-author cross-reference paragraph to Boundaries section. Line count: 293 (within 280–380 range). |

## No Changes to Other Files

The remaining structure of the SKILL — frontmatter, Philosophy, Context Loading, Pre-init / Insufficient-Syntheses Refusal, Phase 2, Phase 3, Elements 2–5, Boundaries (non-new paragraph), and What-Route-NOT-Do — is unchanged from the iter-1 deliverable. See `generator-result-1.md` lines 5–137 for the full iter-1 baseline that remains intact.

## Acceptance Reasoning

Acceptance reasoning is unchanged from iter-1 except for the three fixed items enumerated above. See `generator-result-1.md` lines 16–104. The following supplementary confirmations apply to iter-2:

**S6-F1 fix confirmation.** The voice.yaml narrative description in Element 1 now reads `terminology-bank (preferred, banned, synonyms)` — three sub-fields, matching `spec.md` Data Models and the Element 1 schema-parity paragraph. Running `rg -F "terminology-bank" .frameworks/brand/routes/synthesise-system/SKILL.md` returns three hits: (1) the narrative description with three sub-fields, (2) the schema-parity paragraph with `{preferred, banned, synonyms}`, (3) What-Route-NOT-Do reference. All three are consistent. Running `rg -F "disambiguation"` returns exit 1 (zero hits) — the field is fully removed.

**P5-F1 fix confirmation.** Phase 1 (line 114) now names all five H2 sections explicitly in backtick-quoted form: `## Tensions held`, `## Cross-framework patterns`, `## Weight-promotion candidates`, `## Emerging questions`, `## Session citations`. The paragraph distinguishes synthesis inputs (Tensions held, Cross-framework patterns, Session citations) from corpus-mutation signal (Weight-promotion candidates, Emerging questions) with an explicit "acknowledge their presence but do not read them into the bundle composition" instruction.

**S8-F1 fix confirmation.** The Boundaries section at line 267 now carries: "The synthesis is a TRANSFORM, not original authorship — it composes and re-renders source content from session artefacts, category syntheses, and foundation; it does not invent content the workshop sessions did not produce. See Element 5 (Transform-Not-Author) for the four specific discipline constraints this imposes." The cross-reference to Element 5 is explicit and by name.

**Schema parity self-check re-run.** All 13 self-check greps still return at least one hit after iter-2 edits: DTCG v1 (4 hits), Zeroheight (2), llms.txt (6), llms-full.txt (5), persona (4), voice-chart (2), tone-by-context (2), terminology-bank (3), do-dont-pairs (5), target=wp (9), theme.json (10), Transform-Not-Author (3), provenance-citations (3). No regression from the three targeted edits.

## Deviations

None in iter-2. The three edits are precisely those prescribed by evaluator-result-1.md's Recommended Next Steps.

## Coordination notes

None. Same as iter-1.

## Lessons applied

**cross-source-schema-parity (weight 5)** — Carry-forward unchanged from `generator-result-1.md` lines 134–137. Additionally, the S6-F1 fix in iter-2 demonstrates the lesson's value in the negative: the iter-1 deviation of treating `disambiguation` as "supplementary detail" rather than as an out-of-spec field was the root cause of the High finding. The lesson's "added field beyond the canonical set is a finding" rule applies regardless of whether the addition is in the parity paragraph or the narrative description — both locations must agree with the spec.

**handoff-runtime-read (weight 5)** — Carry-forward unchanged from `generator-result-1.md` lines 136–137.
