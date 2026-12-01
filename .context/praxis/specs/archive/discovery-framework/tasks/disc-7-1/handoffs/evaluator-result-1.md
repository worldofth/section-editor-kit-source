```yaml
# Evaluator Result: disc-7-1

# Mechanical Results
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: passed

# Verdict
verdict: pass
iteration: 1
```

---

## Phase S — Structural Verification

**File existence.** `.frameworks/discovery/routes/synthesise-foundation/SKILL.md` exists on disk.

**H2 count.** `rg -n "^## "` returns exactly 8 headings in this order:

```
12:## Philosophy and Lifecycle Role
22:## Context Loading on Startup
36:## Pre-init / Insufficient-syntheses Refusal
76:## Phase-Gated Synthesis Flow
110:## The Three-Element Contract
146:## Per-Section Drafting Notes
166:## Boundaries
178:## What This Route Does NOT Do
```

Count is exactly 8. No ninth standalone H2 is present. The Phase 6 disc-6-1 drift trap (ninth H2 for a mandate-level concept) is not repeated.

**H3 headings.** `rg -n "^### "` returns exactly 6 headings:

```
80:### Phase 1 — Load
88:### Phase 2 — Draft Proposal
100:### Phase 3 — Human Acceptance and Write
114:### Element 1 — Foundation Schema
124:### Element 2 — Regeneration Preservation
138:### Element 3 — Provenance Discipline
```

All three required phase headings and all three required element headings are present. No spurious H3s.

**Git status.** Untracked and modified files are confined to `.frameworks/discovery/routes/synthesise-foundation/` (the deliverable), `.context/praxis/specs/discovery-framework/tasks/disc-7-1/handoffs/` (handoff artefacts), and `.context/praxis/specs/discovery-framework/tasks/disc-7-1/handoffs/index.yaml` (modified by the generator). No `.ts`, `.tsx`, `.php`, YAML outside the allowed tree, and crucially `.frameworks/discovery/routes.md` does not appear in `git status`. No scope bleed.

**Predecessor artefacts.** All six referenced SKILL.md files exist on disk: `.frameworks/discovery/routes/init/SKILL.md`, `.frameworks/discovery/routes/category-retrospective/SKILL.md`, `.frameworks/discovery/routes/review-questions/SKILL.md`, `.frameworks/praxis/routes/create-spec/SKILL.md`, `.frameworks/praxis/routes/review-spec/SKILL.md`, `.frameworks/praxis/routes/compact-lessons/SKILL.md`.

Phase S: **PASS**.

---

## Phase P — Pattern-Parity

**Frontmatter shape parity.** The SKILL.md frontmatter (lines 1–8) contains all six required fields:

- `name: synthesise-foundation` — present, exact value.
- `description:` — one-line description ending with the five trigger phrases "synthesise foundation", "create brand foundation", "generate foundation", "produce foundation document", "run foundation synthesis" — present, matches the routes.md entry convention.
- `argument-hint: <subject-id>` — single positional argument, no `<category>` — correct per the per-subject-across-all-categories spec.
- `user-invocable: true` — present.
- `model: sonnet` — present. Confirmed against tasks index: disc-7-1 has `default_model: sonnet`. The `category-retrospective` sibling uses `model: opus` because its own task entry has `default_model: opus`; the `synthesise-foundation` use of `sonnet` is correct for its task.
- `effort: max` — present, matches Phase 6 sibling convention.

**Eight-H2 element shape parity.** The eight H2 names match the canonical Phase 6 sibling pattern with the three synthesise-foundation-specific substitutions applied: `Pre-init / Insufficient-syntheses Refusal` (extends sibling's single-branch `Pre-init Refusal`), `Phase-Gated Synthesis Flow` (replaces `Phase-Gated Retrospective Flow`), `Per-Section Drafting Notes` (replaces `Per-Category Facilitator Notes`). Remaining five H2s match verbatim.

**Gate-sentence parity.** `rg -c "Wait for user to explicitly approve"` returns 4. Phase 1 closing gate at line 86, Phase 2 closing gate at line 98, Phase 3 closing gate at line 108, plus the preamble reference at line 78. The Phase 2 → Phase 3 gate (line 98) precedes all write-step prose in Phase 3 (beginning at line 100). Gate-sentence form matches the praxis `create-spec` convention.

**Cross-source schema parity pin.** `rg -n "init/SKILL\.md.*File 4|File 4 of 9"` returns:

```
120:This schema mirrors `.frameworks/discovery/routes/init/SKILL.md` File 4 of 9; any drift is a finding.
```

One hit, inside Element 1 (H3 at line 114). Pin sentence contains all three required components: init/SKILL.md path in backticks, "File 4 of 9" marker, "any drift is a finding" tail.

**Foundation-schema H2 names in Element 1.** `rg -n "Brand purpose|Positioning statement|Audience|Core message|Brand narrative|The three words|Next steps|Provenance"` confirms all eight names appear, with the primary Element 1 enumeration at line 118: "Brand purpose, Positioning statement, Audience, Core message, Brand narrative, The three words, Next steps, Provenance." The two H3 subsection names under "The three words" (Positioning, Voice) are named at line 118, with the IS-vs-SOUNDS contrast explicitly preserved at lines 118–120.

Phase P: **PASS**.

---

## Phase Po — Portability Grep

`rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app" .frameworks/discovery/routes/synthesise-foundation/SKILL.md` returned zero matches (exit code 1, no output). The deliverable contains no project-specific identifiers. All path examples use generic placeholders (`{subject-id}`, `{category}`).

Phase Po: **PASS**.

---

## Phase A — Two-Pass Acceptance Audit

### Pass 1 — Handoff Substantiveness

The generator's `handoffs/generator-result-1.md` Acceptance Reasoning section is structured as eleven explicit subsections matching the contract elements specified in `generator/acceptance-reasoning-spec.md`. Each subsection provides the criterion, the location in the deliverable (file path with section heading and line numbers), and the exact on-disk state.

The section is not boilerplate. Each claim is specific: frontmatter fields are named individually with line numbers, H2 headings are listed by exact text with line numbers, gate sentences are quoted verbatim with the Phase 2 → Phase 3 gate's placement relative to write-step prose confirmed, the canonical-source pin is quoted verbatim (line 120), the eight Per-Section Drafting Notes paragraphs are described individually by framework and source synthesis, Boundaries exclusions are enumerated by path, the portability grep result is stated as "zero matches (grep exit code 1, no output)", and the communication-style adherence claim cites specific cases where lists are used versus prose.

All eleven contract elements are covered:

1. Frontmatter shape — six fields named with line numbers and values. PRESENT.
2. Eight H2 element sections — count (8) stated, names listed, no-ninth-H2 confirmed. PRESENT.
3. Three-phase structure with gate sentences — phases named, gate count stated (3 per-phase plus preamble), Phase 2 → Phase 3 gate placement confirmed. PRESENT.
4. Three H3 element subsections with canonical-source pin — pin quoted verbatim at line 120, IS-vs-SOUNDS contrast noted. PRESENT.
5. Pre-init / Insufficient-syntheses refusal — both branches, three structural elements per branch, gate-ordering confirmation. PRESENT.
6. Per-Section Drafting Notes — eight paragraphs described individually by section. PRESENT.
7. Boundaries write-scope — one path named, all seven exclusion categories enumerated. PRESENT.
8. Cross-source schema parity pin — pin quoted verbatim with three-component check. PRESENT.
9. Three-layered portability discipline — grep command and result stated. PRESENT.
10. Self-containment — each external reference listed with its runtime-load instruction. PRESENT.
11. Communication-style adherence — specific cases where lists are used versus prose enumerated. PRESENT.

Pass 1: **PASS**.

### Pass 2 — Independent Verification

**Frontmatter.** Read the YAML frontmatter (lines 1–8) directly. All six fields present with claimed values. `model: sonnet` confirmed; `argument-hint: <subject-id>` confirmed with no second argument. Trigger phrases in the `description` field match the handoff's claim and the routes.md entry verbatim.

**H2 / H3 counts.** `rg -n "^## "` returns 8 headings; `rg -n "^### "` returns 6 headings. Counts match the handoff's claimed values exactly.

**Gate sentences.** Count 4 (handoff claims 3 per-phase plus preamble sentence at line 78 — the preamble is a narrative reference, not a gate; the actual gates are at lines 86, 98, and 108, each containing the exact phrase "Wait for user to explicitly approve moving forward"). The count of 3 operational gates is consistent with the handoff's claim of "one per phase." The Phase 2 → Phase 3 gate at line 98 precedes the write-step prose in Phase 3 (starting at line 100). CONFIRMED.

**Canonical-source pin.** File contains at line 120: `This schema mirrors `.frameworks/discovery/routes/init/SKILL.md` File 4 of 9; any drift is a finding.` Matches the handoff's verbatim quote exactly. CONFIRMED.

**Foundation schema H2 names.** All eight names appear in Element 1 body (line 118). Two H3 names (Positioning, Voice) appear at line 118. IS-vs-SOUNDS contrast preserved at lines 118–120. CONFIRMED.

**Per-Section Drafting Notes (Element 6).** Eight paragraphs present (lines 148–164), one per foundation section in order. Each paragraph is section-specific:

- Brand purpose (line 148): names ikigai, dharma-statement, golden-circle — specific to identity synthesis.
- Positioning statement (line 150): names dunford-positioning, three-word-brief IS-axis, jobs-to-be-done — specific to positioning synthesis.
- Audience (line 152): names ideal-client, empathy-map, customer-journey — specific to audience synthesis.
- Core message (line 154): names StoryBrand external/internal/philosophical, value-proposition canvas, three-word-brief-voice — specific to messaging synthesis.
- Brand narrative (line 156): integrative across all four syntheses, drafted last — specific by design (cannot be swapped to any single-category section).
- The three words (lines 158–160): covers both Positioning H3 (three-word-brief IS-axis, positioning synthesis) and Voice H3 (three-word-brief-voice SOUNDS-axis, messaging synthesis) with IS-vs-SOUNDS contrast — section-specific.
- Next steps (line 162): names question-ledger path, downstream frameworks (design system, frontend, messaging architecture) — specific to this section's ledger-and-readiness purpose.
- Provenance (line 164): names init File 4 citation schema, `←` notation, integrative citation requirement — specific to this section's citation-index role.

Swapping any paragraph's section name would make it inaccurate. No generic-prose finding. CONFIRMED.

**Boundaries write-scope.** Element 7 (H2 at line 166) states one write path (line 174): `.context/discovery/subjects/{subject-id}/foundation.md`. Explicit exclusions confirmed at lines 172–176: session artefacts ("read-only"), category syntheses ("immutable inputs"), question ledger and corpus ("read-only"), framework registry ("read-only"), `.frameworks/` and `.claude/` ("Does not write to..."). Route does not invoke other skills, does not run init, does not spawn sub-agents — all three confirmed at lines 168 and 176. CONFIRMED.

**Pre-init / Insufficient-syntheses refusal.** Element 3 (H2 at line 36). Branch A (lines 40–55): explanation ("The .context/discovery/ tree does not exist on disk"), recovery path (run init, run sessions, run retrospectives, re-invoke), no-write assertion ("No artefact was written"). Branch B (lines 57–72): explanation (lists missing files by path), recovery path (run session, run /category-retrospective, re-invoke), no-write assertion ("No artefact was written"). Both branches have all three structural elements. Refusal H2 (line 36) precedes Phase-Gated Synthesis Flow H2 (line 76) — correct gate ordering. CONFIRMED.

**Regeneration-preservation discipline.** Element 2 (H3 at line 124). Rule (i) at lines 128–129: "propose changes-only against the existing file rather than full replacement" — stated in strong form. Rule (ii) at lines 130–133: "preserve any section the user has edited unless the source category synthesis has demonstrably moved" — stated with the content-not-mtime qualification. Rule (iii) at lines 134–137: "pause for explicit human adjudication on conflict... The skill does not silently overwrite. The skill does not heuristically reconcile." — stated in strong form, anti-patterns named explicitly. No discipline-weakening paraphrase found. CONFIRMED.

**Provenance discipline.** Element 3 (H3 at line 138). Walkability statement at line 142: "Citations are walkable: foundation → category synthesis → session artefacts." No-free-floating-assertions rule at line 144: "Free-floating assertions without provenance links are findings." CONFIRMED.

Pass 2: **PASS**.

---

## Phase Q — Qualitative Review

**Scope containment.** Only `.frameworks/discovery/routes/synthesise-foundation/SKILL.md` authored as the deliverable. `routes.md` not modified (disc-7-2's responsibility). PASS.

**Internal coherence.** Cross-references between sections are consistent. The Phase-Gated Synthesis Flow references Element 2 (Regeneration Preservation) at line 104 with "(see Element 2 — Regeneration Preservation below)" — correct directional reference. Context Loading references the Pre-init / Insufficient-syntheses Refusal section by name at lines 29–30. No dangling cross-references. No half-edited paragraphs. PASS.

**Trigger-phrase completeness.** The `description` frontmatter field ends with: "Triggers on 'synthesise foundation', 'create brand foundation', 'generate foundation', 'produce foundation document', 'run foundation synthesis'." All five required trigger phrases from the routes.md entry are present. PASS.

**Style adherence.** The SKILL.md follows prose-over-lists throughout. The main flow sections (Philosophy and Lifecycle Role, Context Loading, Pre-init Refusal, Phase-Gated Synthesis Flow, Per-Section Drafting Notes) are prose paragraphs. Lists appear only for: the numbered context-load order in Context Loading (step 1–5, where order is semantically significant), the two named refusal branches (Branch A and Branch B, structurally distinct), the three regeneration-preservation rules in Element 2 (enumerable discipline rules), and the exclusion list in Boundaries. This is consistent with the communication-style.md guidance. No bullet-fragment or bold-label-colon patterns in flow content. PASS.

**Regeneration-preservation discipline correctness.** Rule (i): "propose changes-only against the existing file rather than full replacement" (line 128–129). Rule (ii): "preserve any section the user has edited unless the source category synthesis has demonstrably moved" with "'Demonstrably moved' means the synthesis file's content has changed since the foundation's last write — not just the file's modification time" (lines 130–133). Rule (iii): "pause for explicit human adjudication on conflict... The skill does not silently overwrite. The skill does not heuristically reconcile." (lines 134–137). All three rules are stated in their strong, non-weakened form. PASS.

**Conflict-pause language.** `rg -n "pause|adjudication|silent overwrite|heuristic"` returns hits at lines 104, 132, 136. Line 104 in Phase 3 prose: "Do not silently overwrite the human-edited version. Do not heuristically reconcile the two. The pause is a deliberate constraint." Line 132 in Element 2: "pause for explicit human adjudication on conflict." Line 136: "The skill does not silently overwrite. The skill does not heuristically reconcile." No hint of heuristic reconciliation or silent merging. PASS.

**Insufficient-syntheses refusal correctness (Branch B).** Branch B triggers when fewer than four category syntheses exist for the subject. Recovery path directs user to run a category session for each missing category, then run `/category-retrospective {subject-id} {category}` to produce the synthesis, then re-invoke `/synthesise-foundation {subject-id}`. No-write assertion explicit. PASS.

**Three-vs-four-phase structure.** Exactly three phases under Element 4: Phase 1 — Load, Phase 2 — Draft Proposal, Phase 3 — Human Acceptance and Write. No Phase 0 or Phase 4. PASS.

**Per-section drafting notes specificity.** Already verified in Pass 2 above. Each paragraph is section-specific with named frameworks. PASS.

**Downstream-consumability constraint.** Line 16: "The output is a portable artefact. The foundation document is generic markdown, readable by any downstream framework without discovery-tooling assumptions." Line 188: "Does not embed discovery-tooling assumptions in the foundation document. The foundation must be readable as generic markdown by downstream frameworks." Multiple explicit references to downstream-consumability. PASS.

Phase Q: **PASS**.

---

## Summary

All five phases passed. The SKILL.md is structurally correct, pattern-parity clean, portability clean, contract-enumerable, and qualitatively sound. The generator's handoff is substantive and specific across all eleven contract elements. No findings.
