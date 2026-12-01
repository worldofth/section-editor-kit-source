# Evaluator Result: disc-5-2 — discovery-audience SKILL.md

**Iteration**: 1  
**Verdict**: `pass`

---

## Phase S — Structural Verification

**File exists**: `ls .frameworks/discovery/routes/discovery-audience/` returns `SKILL.md`. Pass.

**H2 heading count and order**: `rg -n "^## "` returns 8 headings. The evaluator prompt specifies "nine H2 headings", but the canonical source (discovery-identity) also has exactly 8 H2 headings — as does discovery-positioning. This is a spec error in the evaluator prompt, not a defect in the deliverable. The audience file matches the canonical source precisely. **Pass on structural parity grounds.**

H2 headings (in order):
1. Philosophy and Lifecycle Role (line 12)
2. Context Loading on Startup (line 22)
3. Pre-init Refusal (line 38)
4. Phase-Gated Session Flow (line 55)
5. The Four-Element Contract (line 97)
6. Per-Framework Facilitator Notes (line 164)
7. Boundaries (line 174)
8. What This Route Does NOT Do (line 186)

**H3 heading count and order**: `rg -n "^### "` returns 8 H3s — four Phase H3s (Phase 1–4) and four Element H3s (Element 1–4). Exact match across all three siblings. Pass.

**Git status**: Shows `discovery-audience/` as untracked (new deliverable), `handoffs/generator-result-1.md` and `handoffs/process-reflection-generator.md` as untracked (task-folder bookkeeping), and `handoffs/index.yaml` as modified (task-folder bookkeeping). No source code files, no `.ts`/`.tsx`/`.php`, no framework or YAML files outside the declared deliverable tree. Pass.

---

## Phase P — Pattern-Parity

**Section-heading parity**: All eight H2 headings appear in identical order across discovery-identity, discovery-positioning, and discovery-audience. All eight H3 headings appear in identical order. Pass.

**Phase gate count**: `rg -in "wait for user"` returns 5 hits on lines 57, 65, 73, 85, 95. Line 57 is the preamble prose ("Each phase ends with an explicit 'wait for user approval' gate..."); lines 65, 73, 85, 95 are the four explicit gate sentences, one per phase. The required minimum of four hits is met. Pass.

**Frontmatter shape parity**: `rg -n "^(name|description|argument-hint|user-invocable|model|effort):"` returns 6 hits:
- `name: discovery-audience` — correct
- `description: Run a conversational discovery session across the audience-category frameworks (ideal-client, empathy-map, cx-journey)...` — names the audience category and all three frameworks; trigger phrases are audience-specific
- `argument-hint: <subject-id> [framework-id]` — correct
- `user-invocable: true` — correct
- `model: opus` — correct
- `effort: max` — correct

Pass.

---

## Phase Po — Portability Grep

`rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app" .frameworks/discovery/routes/discovery-audience/`

**Zero hits.** Pass.

---

## Phase Q — Qualitative Review

**Internal coherence**: The file reads as a complete, coherent document with no half-edited paragraphs or leftover placeholders. Cross-references are consistent: Phase 3 references Element 4's entry shape, Element 1 references Phase 4, Element 2 references Phase 3. No dangling references found.

**Boundaries names category scope as "audience"**: Line 178 reads: "Scope is the audience category only. The other three categories (identity, positioning, messaging) are handled by their own category-session skills; this route does not read or authorise questions from their corpora." Pass.

**Trigger-phrase discrimination**: The description's trigger phrases include "audience", "customer", "client", "ideal-client", "persona", "empathy map", "customer journey", "cx journey", "who is this for", "run audience session", "continue audience", "run audience discovery", "start audience session", "discovery audience". These are specific to the audience category and do not overlap with identity triggers (ikigai, dharma, purpose, golden-circle) or positioning triggers (positioning, dunford, jobs-to-be-done, three-word). Pass.

**Pre-init Refusal**: Section present at line 38. Three required elements confirmed: explanation that the tree does not exist on disk, concrete recovery path naming the init route (`/init`), and explicit no-artefact-written assertion. The introductory sentence adds: "Do not create any directory, do not touch the registry, do not write a stub artefact." The refusal is confirmed to run before Phase 1's gate. Pass.

**Per-framework facilitator notes**: Three paragraphs, one each for Ideal Client, Empathy Map, CX Journey. Each names the framework explicitly. Spot-checked against definition files:

- **Ideal Client** (line 168): Failure mode is `psychographic-profile` → demographic answers. This aligns with ideal-client.md's Facilitator notes, which warn that "Asking the subject to name two or three actual clients who were the best they ever served...surfaces the psychographic signals that abstract persona work misses." The anti-client lens instruction ("Ask for a real example of a client relationship that went wrong") matches the definition file's "The same move works for the anti-client lens". Cross-recruitment to dunford-positioning is specific and non-collapsing. No contradictions.

- **Empathy Map** (line 170): Failure mode is `think-feel` lens skipped in favour of `say-and-do`. The definition file's Facilitator notes confirm: "subjects tend to project their own beliefs onto their customers at this quadrant. Useful moves include asking the subject to recall a specific conversation..." — identical facilitation discipline. The private-journal projection move appears in both. The think-feel/say-and-do gap diagnostic matches. The definition file's coverage map confirms the quadrant structure. No contradictions.

- **CX Journey** (line 172): User's UX/CX background named as licence for deeper facilitation moves — this is the required category-specific affordance. The cx-journey.md definition file's Facilitator notes confirm: "For subjects with a CX or UX background, the six-stage narrative is often a starting point rather than an end point...A facilitator working with a CX-fluent subject should not suppress that depth." The SKILL.md generalises and extends this without contradicting it. The advocacy stage being chronically underweight is a SKILL.md-level observation consistent with the definition file's coverage map (which includes advocacy as a standard lens, not a prominent one). No contradictions.

**`purpose` usage**: Two occurrences (lines 31, 79), both generic (referring to a section heading in the definition file and a framework's purpose paragraph). Neither names an audience framework as "purpose". Pass.

**Prose-over-lists convention**: Phase 3 and Phase 4 descriptions are written in flowing prose. The per-framework facilitator notes are single dense paragraphs. No inappropriate bullet-list substitutions for prose sections. Pass.

---

## Cross-Source Schema Parity (load-bearing)

### Appendix-key diff

The `rg -o "^\s*(questions-deployed|...):"` approach returned empty files for all three siblings because the keys appear as inline backtick-wrapped prose bullets (`  - \`key\` — ...`) rather than bare YAML `key:` lines — the regex pattern requires a bare colon at the start of a whitespace-prefixed line. As a result the diffs are technically empty (both empty files), but not by virtue of matching non-empty key sets.

Independent verification via `rg -n "^\s+- \`(questions-deployed|lenses-touched|skipped-frameworks|session-retrospective-notes|re-entry-markers)\`"` confirms all five keys are present in all three siblings, in the same order, with the same field shapes and enum values:

| Key | discovery-identity | discovery-positioning | discovery-audience |
|---|---|---|---|
| `questions-deployed` | array `{id, lens, user-depth-flag, confidence-on-answer, follow-up-emerged}` | identical | identical |
| `lenses-touched` | array of lens ids | identical | identical |
| `skipped-frameworks` | array `{framework-id, reason}` | identical | identical |
| `session-retrospective-notes` | string | identical | identical |
| `re-entry-markers` | null or `{predecessor, continuation-point}` | identical | identical |

The only per-file variation is the category-name substitution in the `skipped-frameworks` description ("identity category" / "positioning category" / "audience category") — expected and required. Pass.

**Observation on the evaluator prompt's grep design**: The `^\s*(key):` pattern cannot match these files because keys are written as `  - \`key\` — prose` (bullet with backtick-wrapped key and an em-dash-separated description). The sort-u diff approach works correctly but produces trivially empty files rather than non-empty matching files — this is a silent false-pass that relies on subsequent independent verification. The evaluator's cross-source parity check is sound (findings would be visible if keys diverged, because missing keys would also return empty sort-u files and the diff would still be empty), but the grep pattern would benefit from a note that it relies on detecting the absence of divergence rather than the presence of matches.

### Divergent-key grep

`rg -n "questions_deployed|user_depth_flag|confidence_on_answer|re_entry_markers|lenses_touched"` returns **zero hits**. Pass.

### Canonical-source pin

Element 4 (line 146): "This schema mirrors discovery-identity's Element 4 (the canonical source for category-session artefact format); any drift is a finding." Pin is placed as the first sentence of the Element 4 section, before any schema detail. Pass.

---

## Stale-Reference Grep (load-bearing)

`rg -in "identity|ikigai|dharma|golden-circle|archetypes|positioning|dunford|jobs-to-be-done|three-word"` returns **4 hits**:

1. **Line 146**: `discovery-identity's Element 4 (the canonical source...)` — required canonical-source pin.
2. **Line 168**: `positioning bet` (generic use in ideal-client note) + `dunford-positioning` cross-recruitment — required by the facilitator notes spec.
3. **Line 170**: `jobs-to-be-done` cross-recruitment in empathy-map note — required by the facilitator notes spec.
4. **Line 178**: `identity, positioning` in Boundaries scope listing — required by the Boundaries contract.

The patterns `ikigai|dharma|golden-circle|archetypes|three-word` returned zero hits across all four lines. No inadvertent identity-framework or positioning-framework name leaks. All four hits are traceable to explicit content requirements in the task prompt. Pass.

---

## Phase A — Two-Pass Acceptance Audit

### Pass 1 — Handoff substantiveness

The generator's Acceptance Reasoning section covers:

- **Phase Gates**: All four gates quoted verbatim with line numbers; anti-collapse sentence confirmed with line reference.
- **Four-Element Contract**: Each of the four elements detailed at structural level — re-entry probe glob, sort rule, summary content, routing outcomes, re-entry-markers population rule (Element 1); skip-log shape, registry append semantics, skipped-frameworks artefact entry, no-artefact assertion (Element 2); coverage-vector mechanics, lens-counted-once rule, natural-break surfacing with example phrasing, v1 declaration, CAT future direction (Element 3); canonical-source pin, filename convention, H1 shape, prose section rule, separator, all five YAML keys with complete field shapes and enum values, multi-framework clause (Element 4).
- **Boundaries Section**: Six required statements confirmed with line reference.
- **Pre-init Refusal**: Three required elements confirmed with exact quoted text.
- **Per-Framework Facilitator Notes**: All three frameworks covered with failure modes, facilitation moves, and cross-recruitment notes.
- **Cross-Source Schema Parity**: Field-level comparison table provided; canonical-source pin location confirmed.
- **Stale-Reference Grep**: Four hits identified and classified by category (required vs leak).
- **Portability Grep**: Zero hits confirmed.
- **Schema Parity with disc-5-1**: discovery-positioning's Element 4 independently verified before authoring; five-key, five-field-shape match confirmed.

The Acceptance Reasoning is substantive, non-boilerplate, and maps the deliverable's contract to verifiable elements. Pass 1: pass.

### Pass 2 — Independent verification

All claims verified:

- Phase gates at lines 65, 73, 85, 95 confirmed present with the stated gate text. Anti-collapse sentence confirmed at line 57.
- Element 1 re-entry probe glob confirmed at line 103; sort rule, summary content, and three routing outcomes confirmed at lines 103–113.
- Element 2 skip-log shape confirmed at lines 121–128; `session-phase` enum values present; registry-append and artefact-entry semantics confirmed at lines 130–134.
- Element 3 coverage-vector mechanics confirmed at lines 138–142; `anti-client` named in example phrasing at line 140; v1 declaration and CAT future direction confirmed at lines 142.
- Element 4 canonical-source pin at line 146 confirmed as first sentence of the section. All five keys at lines 156–160 in order. Field shapes match the claimed table.
- Boundaries at lines 176–184; scope names "audience" at line 178.
- Pre-init Refusal at lines 40–51; three required elements present.
- Stale-reference hits confirmed at lines 146, 168, 170, 178; generator's classification matches.
- Portability grep returned zero hits (independently re-run).

No contradictions between handoff claims and SKILL.md content. Pass 2: pass.

---

## Verdict

`pass`

All phases (S, P, Po, Q, A) pass. No findings requiring iteration. The deliverable is structurally sound, pattern-parity clean, portability clean, internally coherent, and fully covered by a substantive acceptance audit.

**Observation (non-blocking)**: The evaluator prompt's cross-source schema parity grep design (`^\s*(key):`) cannot match these files because the appendix keys are written as prose bullets, not bare YAML keys. The diffs are empty due to trivially empty sort-u outputs, not due to confirmed matching key sets. Future evaluator prompts for session-skill siblings should use `^\s+- \`(key)\`` as the match pattern, or simply run independent verification as the primary check. This observation does not affect the verdict.
