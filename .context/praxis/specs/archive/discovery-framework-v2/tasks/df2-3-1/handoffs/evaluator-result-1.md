# Evaluator Result: df2-3-1

## Phase S — Structural Verification

### S1 — Eight files exist at exact paths
All eight paths returned without error:
- `.frameworks/discovery/templates/categories/identity.md`
- `.frameworks/discovery/templates/categories/positioning.md`
- `.frameworks/discovery/templates/categories/audience.md`
- `.frameworks/discovery/templates/categories/messaging.md`
- `.context/discovery/categories/identity.md`
- `.context/discovery/categories/positioning.md`
- `.context/discovery/categories/audience.md`
- `.context/discovery/categories/messaging.md`

Result: pass.

### S2 — Two new directories exist
Both `.frameworks/discovery/templates/categories/` and `.context/discovery/categories/` returned without error.

Result: pass.

### S3 — Pair byte-identity
All four diffs returned zero output: identity, positioning, audience, messaging pairs are byte-identical.

Result: pass.

### S4 — H1 spine
All eight files carry the correct capitalised H1: two hits per category pair (one per file), eight total.

Result: pass.

### S5 — H2 spine
`## Character`: eight hits across all eight files. `## Default ordering`: eight hits across all eight files.

Result: pass.

### S6 — No additional H2 sections
Exactly sixteen H2 hits total (two per file × eight files). Every heading is either `## Character` or `## Default ordering`. No additional headings present.

Result: pass.

### S7 — No v1 SKILL names referenced
All four rg -F sweeps (`discovery-identity`, `discovery-positioning`, `discovery-audience`, `discovery-messaging`) returned zero matches.

Result: pass.

### S8 — No bullets or numbered lists
Both anti-pattern greps (`^[*-] ` and `^[0-9]+\. `) returned zero matches.

Result: pass.

### S9 — Scope containment
`git status` shows only: the two new directories (`.context/discovery/categories/` and `.frameworks/discovery/templates/categories/`), the modified task-folder handoffs index, and three new handoff/process-reflection files under `.context/praxis/specs/discovery-framework-v2/tasks/df2-3-1/`. No source files (.ts, .tsx, .php), no v1 category SKILLs, no framework registry, no subject artefacts appear.

Result: pass.

### S10 — Predecessor-artefact existence
All four v1 source SKILLs confirmed present:
- `.frameworks/discovery/routes/discovery-identity/SKILL.md`
- `.frameworks/discovery/routes/discovery-positioning/SKILL.md`
- `.frameworks/discovery/routes/discovery-audience/SKILL.md`
- `.frameworks/discovery/routes/discovery-messaging/SKILL.md`

Result: pass.

---

## Phase P — Pattern-Parity

### P1 — Per-category source-paragraph parity

**Identity.** The v1 identity SKILL's Philosophy and Lifecycle Role section (lines 14–18) carries only generic long-arc-accretion meta-paragraphs — no category-specific coaching paragraph distinct to identity. The new `## Character` paragraph reflects this correctly: it composes from the long-arc-accretion opening, the framework-list sentence (ikigai, dharma, golden-circle, archetypes), and the read-widely-write-narrowly discipline. The paragraph is correspondingly thin relative to the three category-specific files, matching the absence of distinct v1 substance for identity. Naturalising edits are appropriate: "the skill facilitates" → "Sessions in this category facilitate"; "this route" → "the category." The Default ordering paragraph is drawn from v1's Phase 2 ordering rationale (line 69): ikigai opens broadly, dharma deepens, golden-circle sharpens, archetypes anchors. Substance preserved.

**Positioning.** The v1 positioning SKILL's Philosophy section (line 18) carries a category-specific paragraph: "Positioning conversations tend to converge toward a single articulation rather than holding tensions open the way identity sessions do." This paragraph is lifted faithfully into the new `## Character` section — the full substance including the decisional-vs-contemplative closing texture is preserved without rewriting. The Default ordering paragraph reflects the Phase 2 rationale with registry-order adjustment (see P3 below).

**Audience.** The v1 audience SKILL's Philosophy section (line 18) carries the canonical category-specific paragraph: "Audience conversations tend to oscillate between abstraction and specificity more than other categories." This paragraph is lifted verbatim into the new `## Character` section — the full lens-by-lens characterisation (ideal-client toward abstraction, empathy-map toward interiority, cx-journey toward sequence) is present, including the three-part facilitation discipline at the close. The Default ordering paragraph is drawn from v1's Phase 2 ordering rationale (lines 71–72) and lifted faithfully, including the full rationale chain through empathy-map's interior portrait and cx-journey's relationship-arc animation. The canonical positive case passes.

**Messaging.** The v1 messaging SKILL's Philosophy section (line 18) carries the category-specific paragraph: "Messaging conversations tend to converge across two registers simultaneously — the structural register (narrative, fit model) and the textural register (voice, tone)." This paragraph is lifted faithfully. The naturalising edit for the self-reference is appropriate: the v1 source says "the per-framework facilitator guidance for `three-word-brief-voice`" in its original context refers to the SKILL's own Per-Framework Facilitator Notes section — the new file reads "the per-framework facilitator guidance for `three-word-brief-voice` develops it in full," which redirects the self-reference naturally to the standalone framework guidance. The Default ordering paragraph is drawn from v1's Phase 2 ordering rationale (lines 71–72) and lifted faithfully, including the storybrand-to-value-proposition narrative-to-fit-model bridge and the three-word-brief-voice editorial-filter close.

Result: pass.

### P2 — Naturalising-edit appropriateness

All four files apply naturalising edits only where v1 self-references no longer fit standalone-guidance context. No substantive content was added beyond what v1 carried. No rewriting for clarity or flow that drifts from v1's substantive content. Edits observed:

- Identity: "the skill facilitates" → "Sessions in this category facilitate"; "this route" → "the category"; "skip-log entries on the framework registry" dropped (route-specific write-scope detail not applicable to standalone guidance). Each edit adjusts the self-reference only.
- Positioning: no self-reference required editing in the v1 category-specific paragraph; paragraph already in third-person framing.
- Audience: no self-reference required editing in the v1 category-specific paragraph.
- Messaging: "the Per-Framework Facilitator Notes section of this SKILL.md" implicit in v1 becomes "the per-framework facilitator guidance for `three-word-brief-voice`" — adjusts the self-reference without altering the substance.

Result: pass.

### P3 — Registry-order conformance

Registry order from `.context/discovery/frameworks/index.yaml`:
- Identity: ikigai (1), dharma (2), golden-circle (3), archetypes (4)
- Positioning: dunford-positioning (5), three-word-brief (6), jobs-to-be-done (7)
- Audience: ideal-client (8), empathy-map (9), cx-journey (10)
- Messaging: storybrand (11), value-proposition (12), three-word-brief-voice (13)

New file ordering:
- Identity Default ordering: ikigai, dharma, golden-circle, archetypes — matches registry rows 1–4.
- Positioning Default ordering: dunford-positioning, three-word-brief, jobs-to-be-done — matches registry rows 5–7. The v1 Phase 2 ordering (line 71) placed jobs-to-be-done first; the generator applied the one permitted substantive edit to conform to registry order. The rewritten rationale (dunford-positioning opens as the structural positioning bet, three-word-brief compresses, jobs-to-be-done closes with situational grounding) preserves the rationale-style prose while following registry order.
- Audience Default ordering: ideal-client, empathy-map, cx-journey — matches registry rows 8–10.
- Messaging Default ordering: storybrand, value-proposition, three-word-brief-voice — matches registry rows 11–13.

Result: pass.

---

## Phase Po — Portability

### Template-half run

`rg -i 'wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app' .frameworks/discovery/templates/categories/` returned zero matches.

Result: pass.

### Context-half skip rationale

1. **What the deliverable is**: the four context-half files at `.context/discovery/categories/{identity,positioning,audience,messaging}.md`. They are the working corpus copy for this project's already-bootstrapped discovery tree; init scaffolding places the template half into new projects.
2. **Why project-bound is the correct framing**: these files are praxis-framework data authored at this project for this project's discovery corpus. Other projects receive the template half via init; the context half does not propagate.
3. **What the standard grep would surface and why not findings**: in normal authoring, the context-half content (category-substance prose extracted from the v1 SKILLs) does not name project identifiers — the grep returns zero hits regardless. The skip rationale is contract-framing, not noise suppression.
4. **Why running the phase anyway would be worse than skipping**: the byte-identity audit in Phase S3 guarantees the grep against the context half cannot surface different findings than the grep against the template half. Running the same grep twice is redundant while the byte-identity contract holds.
5. **Exemption claim**: the `three-layered-portability-discipline` lesson is satisfied via the template-half run. The context-half files are exempt from the second run because byte-identity collapses the two grep targets into one effective scope.

---

## Phase Q — Qualitative Review

### Q1 — Faithfulness to v1 substance

All four files preserve v1 substance faithfully. The audience-category's oscillation between abstraction and specificity (v1 line 18) reaches the new Character section verbatim. The identity category's meta-paragraphs (the only substance v1 carries for that category) are represented without inflation or deflation. The positioning and messaging categories' category-specific paragraphs are lifted substantively with only the necessary naturalising edits. The positioning Default ordering paragraph is rewritten for registry order while preserving the rationale-style prose form. No new framing added beyond what v1 carried.

Result: pass.

### Q2 — Naturalising-edit quality

All naturalising edits read naturally as standalone guidance. A reader unfamiliar with the v1 SKILLs would not detect the extraction. The identity file's "Sessions in this category facilitate" flows without awkwardness. The messaging file's "the per-framework facilitator guidance for `three-word-brief-voice` develops it in full" reads as an authorial reference to elsewhere in the framework, which is what a standalone guidance file would produce naturally.

Result: pass.

### Q3 — Single-paragraph discipline per H2 section

Every file has exactly one prose paragraph under `## Character` and one under `## Default ordering`. No double-paragraph runs detected in any of the eight files.

Result: pass.

### Q4 — Framework-name spelling and registry-order conformance

All framework names are spelled in lowercase-hyphenated form matching the registry: `ikigai`, `dharma`, `golden-circle`, `archetypes`, `dunford-positioning`, `three-word-brief`, `jobs-to-be-done`, `ideal-client`, `empathy-map`, `cx-journey`, `storybrand`, `value-proposition`, `three-word-brief-voice`. No misspellings or alternate forms. Registry order confirmed in all four Default ordering paragraphs.

Result: pass.

### Q5 — Communication-style adherence

All four files flow as natural prose. No rapid-fire short sentences, no over-use of bold or italics (none used), no headings-of-headings. The prose-over-lists convention is respected throughout.

Result: pass.

### Q6 — File-pair byte-identity sanity

Phase S3 confirmed byte-identity mechanically (all four diffs zero output). Qualitative reading of both halves confirms the byte-identity is intentional and visible — the content is category-substance prose in both cases with no authoring-project-specific identifiers that could create invisible drift.

Result: pass.

---

## Mechanical Results

```yaml
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: passed
```

## Verdict

```yaml
verdict: pass
iteration: 1
```
