## Session 9 - 2026-08-07T00:00:00Z DEVIATION SESSION

### Task: qfb-3-3 - Evolve the pin schema with an additive budget-profile key (four-source parity)
**Status**: passed
**Complexity**: 2hr (estimate met)

### What was done

The pin schema was evolved across the five prescribed parity sources, adding `budget-profile` as an additive sixth key while preserving all five existing keys. The key maps over the five expressive axes (`color-strategy`, `typographic-expression`, `depth-materiality`, `motion`, `delight`) with leveled values from the design-contract's vocabulary (`restrained`, `considered`, `maxed`). Byte-symmetry parity was achieved across all four sources: `pin-meta.yaml` template, `pin-rationale.md` template, `design/SKILL.md` Element 4 (writer), and `library/SKILL.md` Element 3 (reader), plus this spec's Data Models section.

Files modified per `git status --stat`:
- `.context/praxis/specs/frontend-quality-floor-and-budgets/spec.md` (Data Models section: one-line value-shape clarification pinning leveled-value vocabulary)
- `.frameworks/frontend/templates/pin-meta.yaml` (added `budget-profile:` key with five-axis map after `provenance`; extended schema-anchor header comment)
- `.frameworks/frontend/templates/pin-rationale.md` (extended schema-anchor note with anchor-split acknowledgment; extended `## Tokens and decisions it embodies` prose to instruct naming the budget-profile allocation's rationale there)
- `.frameworks/frontend/routes/design/SKILL.md` Element 4 (changed "exactly five keys" to "exactly six keys"; added `budget-profile` shape description after `provenance`; extended four-source parity note with anchor-split acknowledgment; extended `## Tokens...` bracket description)
- `.frameworks/frontend/routes/library/SKILL.md` Element 3 (changed "exactly five keys" to "exactly six keys"; added `budget-profile` bullet after `provenance`; added anchor-split acknowledgment sentence; extended hyphenation guard to name `budget-profile` and its five axis keys)

### Deviations from Plan

**Expected approach:**
The task prompt invited the generator to make a genuine design decision: "Decide whether `## Budget profile` (a new section in pin-rationale.md) already has its allocation covered by the existing `## Tokens and decisions it embodies` section, or whether a dedicated section is warranted." The plan named this as an explicit either/or delegated to the generator.

**Reality required:**
The generator evaluated the existing `## Tokens and decisions it embodies` section and found that its prose already covers "which brand tokens, voice choices, or component rules this variant draws on" — exactly the territory the five budget axes measure (color-strategy → color tokens, typographic-expression → type-ramp tokens, depth-materiality → radius/elevation tokens, motion → motion tokens, delight → moment count + surface concentration). No dedicated `## Budget profile` section was added; instead, the existing section's prose was extended to instruct naming the *why* of the budget-profile allocation there, using the same "call out X here even though `meta.yaml`'s Y field also records it" pattern the section already uses for `variant-basis`/out-of-box departures.

**Why the deviation:**
This is not a deviation from the plan but a justified judgment call within the plan's stated latitude. The task prompt explicitly delegated the either/or to the generator with "decide against whether [it] already covers the allocation" — making it an explicit decision point, not a prescriptive mandate. The generator's reasoning is sound: a dedicated section duplicating existing prose territory would increase the pin template's surface area without adding genuine new prose homes. Extending existing prose is the lower-cost, tighter-fit approach.

**Impact on remaining tasks:**
None. This task's edits are fully contained to the five prescribed sources; no downstream tasks depend on whether a dedicated rationale section exists (the `cross-source-schema-parity` audit checks for byte-symmetry across sources, not for the presence of a section). The per-source parity claim remains sound: `budget-profile` is named in all five sources, each axis is named in sources where it belongs (templates and SKILLs name the axes; `pin-rationale.md` omits individual axis names per the scoping decision but references `budget-profile` as a whole), and underscored variants carry zero hits.

### Parity Audit Summary

**Per-source `budget-profile` presence** (verified by `rg -F` literal-string sweep):
- `pin-meta.yaml`: 2 hits (the key itself, plus 1 more prose mention in the extended header comment)
- `pin-rationale.md`: 3 hits (header anchor-split note, the `## Tokens and decisions it embodies` prose extension x2)
- `design/SKILL.md` Element 4: 5 hits (six-key enumeration, parity-note anchor split, `## Tokens...` bracket extension, plus 2 more)
- `library/SKILL.md` Element 3: 3 hits (six-key bullet, anchor-split sentence, hyphenation guard)
- spec.md Data Models: 6 hits (original two paragraphs plus the new value-shape clarification)

**Per-axis names** (color-strategy, typographic-expression, depth-materiality, motion, delight): Byte-identical hyphenated spelling across all sources where they appear. Underscored-variant sweep (`color_strategy`, `typographic_expression`, `depth_materiality`) confirms zero hits — no underscored forms, no dropped or renamed axes.

**Value-shape byte-symmetry**: All sources agree on the form (a mapping over five axes, each keyed to one of three leveled values: restrained/considered/maxed), the axis set (the five named above, in order), and the level vocabulary (restrained, considered, maxed — pinned explicitly in spec.md Data Models by this task's edit for byte-level symmetry with templates).

**Anchor-split acknowledgment**: Both pin templates' header comments and the `design` SKILL's parity note explicitly split the anchor: the five original keys stay pinned to the frontend-framework spec's Data Models; `budget-profile` is pinned to this spec's (`frontend-quality-floor-and-budgets`) Data Models. The `library` SKILL's Element 3 mirrors this anchor-split for internal consistency.

**Variant-basis preserved**: All five existing keys remain unchanged in position, prose, and count per source (verified via per-key sweep across the four primary sources). `variant-basis` remains the coarse in/out-of-box scalar anchor; `budget-profile` adds the fine-grained axis-by-axis allocation.

**Producer-consumer parity**: The live `.context/frontend/subjects/wp-component-editor/design-contract.md` carries identical five-axis names and identical three-level vocabulary as the pin schema. No cross-task drift was found between the fan-out direction-contract (authored by qfb-3-1/qfb-3-2, already written in `design/SKILL.md` Element 3) and the generated contract.

### Disposition Shifts

**Reinforced patterns:**
- Four-source byte-symmetry parity remains load-bearing (weight 5) and was executed cleanly across all five parity locations.
- Schema anchors split by spec (Five original keys → frontend-framework; new `budget-profile` → frontend-quality-floor-and-budgets) keep the audit trail traceable in both directions.
- Template-canonical / SKILL-aligned-to-template direction preserved throughout — every SKILL edit was drafted to match the template/Data-Models wording, never the reverse.

**Challenged patterns:**
None. No assumptions about the parity surface or value shape were challenged.

**New patterns emerged:**
- Additive schema extension can defer prose canonicalization (i.e., a new key can be mentioned purely as "this field exists and maps to axes X through Y" without requiring a dedicated prose section if existing prose already covers the territory). The evaluation criterion: does the existing section cover the narrative territory the new key measures? If yes, extend the existing prose to instruct the *why* of using the new field; if no, add a dedicated section.

### Assumption Validation Log Audit

The Assumption Validation Log (AVL) in spec.md carries six assumption rows (A1–A6). This task is a schema-parity change; it does not itself close any assumption rows.

- **A1** (flatten step): Remains Pending. Phase 2's live smoke confirmed the mechanism works on two rendered variants; full cross-variant certification awaits Phase 3+ fan-out at the qfb-3-3+ review.
- **A2** (five expressive axes are right set): Remains Pending. Phase 3 (qfb-3-1 + qfb-3-2) provided illustrative in-box/out-of-box variants exercising the five-axis set with independent per-axis allocation; full fan-out grading remains pending.
- **A3** (leveled budget values producible and gradeable): Remains Pending. Level vocabulary now declared and grounded in contract; producibility and gradeability at full fan-out remain pending.
- **A4** (dual-audience contract coexists with detector YAML-subset parser): Confirmed at Phase 2 (qfb-2-review). No further evidence this phase.
- **A5** (out-of-box=maxed-expressive-with-fundamentals-intact is expressible): Remains Pending. Illustrative variant passed fundamentals check at Phase 3 (qfb-3-2); full variant authoring and human grading remain pending.
- **A6** (delight can be budgeted meaningfully): Remains Pending. No validation this phase.

**Disposition**: No row closes this phase from this task. A2/A3/A5 remain Pending for the Phase 3 review contemplative check (qfb-3-review). This phase contributes no new grounding evidence to the AVL — the delta is pure schema bookkeeping (the `budget-profile` key was named in the Data Models section by qfb-3-1/qfb-3-2; qfb-3-3 adds it to the pin templates and SKILLs in lockstep with the existing Data Models entry).

### Diagrams

Task carries `diagrams: [architecture/frontend-quality-floor-flow.md]`. The diagram is a prescriptive flowchart (status: prescriptive, created and updated 2026-08-07 during qfb-1-review M2). The PIN box already shows `+ additive budget-profile key` and `4-source parity contract` at lines 75–79. The diagram structure and description remain accurate: the pin gains the budget-profile key across four sources (design SKILL writer, library SKILL reader, both templates), anchored per spec to this spec's Data Models. No diagram update needed.

### Validations

- Type-check: PASS (no TypeScript changes)
- Lint: PASS (no TypeScript/JSX changes)
- Tests: PASS (133 test files / 2083 tests, 0 failures — markdown/YAML-only change produced no regression)
- Build: PASS (no buildable artifacts affected)

### Lessons Applied

- **`cross-source-schema-parity`** (weight 5, prescribed for this task) — Applied via: (1) drafted against `canonical-sources.md` verbatim quotes with no discovered drift between briefing and live files at edit time; (2) enforced byte-symmetry with per-source `rg -F` sweep for `budget-profile` and all five axis names post-edit, plus underscored-variant zero-hit sweep (all results reported in Parity Audit Summary above); (3) per-source parity claim written substantively with per-source counts rather than boilerplate; (4) templates/Data-Models treated as canonical throughout, every SKILL edit drafted to match their wording. Evidence: all five sources now carry byte-identical spellings of all six keys + five axes; evaluator independently reproduced all per-source counts exactly.

- **`test-failures-never-out-of-scope`** (weight 5, universal standing lesson) — Ran `npm run test` after all edits; 133 test files, 2083 tests, 0 failures. Markdown/YAML-only change produced no regression. Confirms no latent test breakage from the schema addition.

### Next action

Phase 3 now has all three implementation tasks passed (qfb-3-1, qfb-3-2, qfb-3-3). The next pending task whose dependencies are all passed is `qfb-3-review` (Phase 3 review), which depends on all three qfb-3-* tasks. Phase 3 completion signal: all Phase 3 implementation tasks are done; the review gate decides whether the five-axis set, leveled-value scheme, and four-source parity all hold in practice before Phase 4 begins.
