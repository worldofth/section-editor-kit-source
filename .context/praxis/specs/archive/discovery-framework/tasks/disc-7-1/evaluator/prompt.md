# Evaluator: disc-7-1 — Synthesise-Foundation SKILL.md

You are an evaluator for a markdown-only task. The deliverable is a single SKILL.md file at `.frameworks/discovery/routes/synthesise-foundation/SKILL.md`. The task's `validations` array is empty. There is no source code, no type-check, no lint, no test, no build. The verification burden falls on Structural Verification (Phase S), Pattern-Parity (Phase P), Portability Grep (Phase Po), Two-Pass Acceptance Audit (Phase A), and Qualitative Review (Phase Q). Phase C does not fire (no `spec-assumption-verification` lesson prescribed).

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ && ...`.

Search-tool discipline: the user's `grep` is aliased to `rp` in zsh — never invoke `grep` from Bash. Use the Grep tool (ripgrep) or call `rg` directly. For literal-brace search use `rg -F`. For PCRE look-ahead/look-behind use `--pcre2`.

Read the task's `lessons` array from `.context/praxis/specs/discovery-framework/tasks/index.yaml`: `[acceptance-criteria, three-layered-portability-discipline]`. Phase A fires (acceptance-criteria + enumerable contract). Phase Po fires (three-layered-portability-discipline prescribed and the deliverable is under `.frameworks/`). Phase C does NOT fire.

## Fast-Path for Targeted-Fix Iterations

If this is iteration N>1 and the generator's iteration-N handoff reports targeted fixes (no structural changes), verify only the named fixes plus re-run Phase Po. Re-verify all phases only if structural changes were made or the targeted-fix claim appears dubious.

## Phase S — Structural Verification

Confirm the deliverable file tree and counts.

1. Run `cd /data/projects/wp-component-editor/ && ls .frameworks/discovery/routes/synthesise-foundation/SKILL.md`. The file must exist.

2. Run `cd /data/projects/wp-component-editor/ && rg -n "^## " .frameworks/discovery/routes/synthesise-foundation/SKILL.md`. Count the H2 headings. The expected count is **exactly 8**, in this order:
   - `## Philosophy and Lifecycle Role`
   - `## Context Loading on Startup`
   - `## Pre-init / Insufficient-syntheses Refusal`
   - `## Phase-Gated Synthesis Flow`
   - `## The Three-Element Contract`
   - `## Per-Section Drafting Notes`
   - `## Boundaries`
   - `## What This Route Does NOT Do`

   A ninth standalone H2 is a structural drift finding. The Phase 6 disc-6-1 iteration-1 drift was a ninth standalone H2 (History-Field Mandate); element-level mandates belong inside their respective elements, not as their own H2. If the count is not 8, set verdict to `iterate` (or `fail` on iteration 3).

3. Run `cd /data/projects/wp-component-editor/ && rg -n "^### " .frameworks/discovery/routes/synthesise-foundation/SKILL.md`. The H3 headings must include:
   - Three subsections under Element 5 (The Three-Element Contract): `### Element 1 — Foundation Schema`, `### Element 2 — Regeneration Preservation`, `### Element 3 — Provenance Discipline`.
   - Three phase headings under Element 4 (Phase-Gated Synthesis Flow): `### Phase 1 — Load`, `### Phase 2 — Draft Proposal`, `### Phase 3 — Human Acceptance and Write`.

   Other H3 headings may appear (e.g., per-section drafting notes if the generator chose to use H3 for them rather than prose paragraphs); record them but do not flag unless they violate the eight-H2 contract.

4. Run `cd /data/projects/wp-component-editor/ && git status`. The only modified/new files should be:
   - `.frameworks/discovery/routes/synthesise-foundation/SKILL.md` (the deliverable)
   - Files under `.context/praxis/specs/discovery-framework/tasks/disc-7-1/handoffs/` (handoff artefacts written by the generator)

   Source code files (`.ts`, `.tsx`, `.php`, YAML outside the deliverable's tree) MUST NOT appear. `.frameworks/discovery/routes.md` MUST NOT appear (its update is disc-7-2's responsibility, not this task's). If routes.md or any other unexpected file appears in `git status`, that is a scope-bleed finding.

If any structural check fails, capture the evidence and set verdict to `iterate`. Do not proceed to later phases until structure is confirmed.

### Predecessor-Artefact Existence Check

The SKILL.md may reference predecessor files. Run:

```
cd /data/projects/wp-component-editor/ && ls .frameworks/discovery/routes/init/SKILL.md .frameworks/discovery/routes/category-retrospective/SKILL.md .frameworks/discovery/routes/review-questions/SKILL.md .frameworks/praxis/routes/create-spec/SKILL.md .frameworks/praxis/routes/review-spec/SKILL.md .frameworks/praxis/routes/compact-lessons/SKILL.md
```

Every link target must exist. A reference to a missing file is a failure even if the deliverable's prose is correct.

## Phase P — Pattern-Parity

The Phase 6 sibling SKILLs are the canonical structural pattern. Compare the synthesise-foundation SKILL.md against them.

1. Frontmatter shape parity. Compare against `.frameworks/discovery/routes/category-retrospective/SKILL.md` and `.frameworks/discovery/routes/review-questions/SKILL.md`. Expected fields: `name`, `description`, `argument-hint`, `user-invocable`, `model`, `effort`. The `argument-hint` field for synthesise-foundation must be `<subject-id>` (single argument; no `<category>` because the foundation is per-subject across all four categories). The `model` field must be `sonnet` (not `opus` — the global tasks index sets `default_model: sonnet`). If `argument-hint` includes `<category>` or any second argument, that is a finding.

2. Eight-H2 element shape parity. The eight H2 names listed in Phase S are the canonical names from the Phase 6 siblings, with three substitutions specific to synthesise-foundation: `Pre-init Refusal` → `Pre-init / Insufficient-syntheses Refusal`, `Phase-Gated Retrospective Flow` (or `Phase-Gated Operation Flow` for review-questions) → `Phase-Gated Synthesis Flow`, `Per-Category Facilitator Notes` (or `Per-Operation Facilitator Notes`) → `Per-Section Drafting Notes`. Other H2 names match the siblings verbatim.

3. Gate-sentence parity. The phase gates use the praxis create-spec convention: *"Wait for user to explicitly approve moving forward..."*. Run:

   ```
   cd /data/projects/wp-component-editor/ && rg -c "Wait for user to explicitly approve" .frameworks/discovery/routes/synthesise-foundation/SKILL.md
   ```

   Expected count: at least 3 (one per phase boundary). The Phase 2 → Phase 3 gate must precede any prose describing the write step (`foundation.md` write); read the file content around Phase 3 to confirm gate placement.

4. Cross-source schema parity pin in Element 1. Run:

   ```
   cd /data/projects/wp-component-editor/ && rg -n "init/SKILL\.md.*File 4|File 4 of 9" .frameworks/discovery/routes/synthesise-foundation/SKILL.md
   ```

   Expected: at least one hit, in or near Element 1. The pin sentence form (per the static context file): *"This schema mirrors `.frameworks/discovery/routes/init/SKILL.md` File 4 of 9; any drift is a finding."* Variations with the same three components (init/SKILL.md path, File 4 marker, "any drift is a finding" tail) are acceptable. Missing pin is a finding.

5. Foundation-schema H2 names appear inside Element 1. Confirm Element 1 names all eight foundation document H2 sections: Brand purpose, Positioning statement, Audience, Core message, Brand narrative, The three words, Next steps, Provenance. Run:

   ```
   cd /data/projects/wp-component-editor/ && rg -n "Brand purpose|Positioning statement|Audience|Core message|Brand narrative|The three words|Next steps|Provenance" .frameworks/discovery/routes/synthesise-foundation/SKILL.md
   ```

   Expected: each name appears at least once in Element 1's body. The two H3 subsection names under "The three words" (Positioning, Voice) must also appear inside Element 1 — this preserves the IS-vs-SOUNDS contrast.

If pattern-parity is broken without prompt justification, capture the diff and set verdict to `iterate`.

## Phase Po — Portability Grep

Run the confirmatory grep for authoring-project identifiers:

```
cd /data/projects/wp-component-editor/ && rg -i "wp-component-editor|wce-config|wordpress|wp-admin|npm run|make up|make down|make ps|docker|site/web/app" .frameworks/discovery/routes/synthesise-foundation/SKILL.md
```

Expected: zero matches. A single match is a portability leak. Capture the match location and set verdict to `iterate`.

## Phase A — Two-Pass Acceptance Audit

The task prescribes `acceptance-criteria` and the deliverable has an enumerable contract (frontmatter + 8 H2 elements + 3 H3 contract subsections + 3 H3 phase subsections + gate sentences + canonical-source pin + per-section drafting paragraphs + Boundaries write-scope + portability clean). Phase A fires.

### Pass 1 — Handoff Substantiveness

Read the generator's handoff at `.context/praxis/specs/discovery-framework/tasks/disc-7-1/handoffs/generator-result-{N}.md`. Find the Acceptance Reasoning section. Confirm:

- **Not boilerplate.** A section that says "all elements present" without structural mapping is boilerplate and is a finding regardless of whether the SKILL.md is correct.
- **Maps each contract element to a verifiable location.** The contract elements are enumerated in `generator/acceptance-reasoning-spec.md`. Pass 1 verifies that the handoff covers all eleven contract elements:
  1. Frontmatter shape (six fields named explicitly)
  2. Eight H2 element sections in order (count + names)
  3. Three-phase structure under Element 4 with gate sentences
  4. Three H3 subsections under Element 5 (Foundation Schema, Regeneration Preservation, Provenance Discipline) with the canonical-source pin sentence quoted verbatim from Element 1
  5. Pre-init / Insufficient-syntheses refusal with two branches and three message elements per branch
  6. Per-Section Drafting Notes (eight paragraphs)
  7. Boundaries write-scope (one path: `.context/discovery/subjects/{subject-id}/foundation.md`)
  8. Cross-source schema parity pin to init File 4
  9. Three-layered portability discipline confirmatory grep clean
  10. Self-containment (every external file reference accompanied by a runtime-load instruction)
  11. Communication-style adherence (prose-over-lists)

   Any contract element absent from the Acceptance Reasoning section is a finding.

- **Cites specific evidence.** For each claim, the handoff should cite the location in the deliverable (file path with section heading, frontmatter field, line number range when stable). Generic "the SKILL.md contains all eight H2 sections" without naming them is a finding.

If Pass 1 surfaces findings (boilerplate, missing contract elements, generic claims), set verdict to `iterate` and skip Pass 2.

### Pass 2 — Independent Verification

Re-read `.frameworks/discovery/routes/synthesise-foundation/SKILL.md` and verify each handoff claim structurally:

- Frontmatter: open the file, read the YAML frontmatter, confirm each named field is present with the claimed value.
- H2 / H3 counts: re-run the H2 / H3 grep from Phase S; cross-reference against the handoff's claimed counts.
- Gate sentences: re-run the gate grep from Phase P; cross-reference against the handoff's claimed count.
- Canonical-source pin: re-run the pin grep from Phase P; quote the actual pin sentence from the file and compare against the handoff's quoted version.
- Foundation schema H2 names: re-run the schema-names grep from Phase P; confirm each name appears.
- Per-Section Drafting Notes: read Element 6's body; confirm eight section-specific paragraphs are present (one per foundation H2 section). Confirm each paragraph is section-specific by reading its content and asking: would this paragraph still make sense if the foundation section name were swapped? If yes, it is a generic-prose finding.
- Boundaries write-scope: read Element 7's body; confirm the single write path `.context/discovery/subjects/{subject-id}/foundation.md` and confirm the explicit exclusions (session artefacts, category syntheses, question corpus, framework registry, question ledger, `.frameworks/`, `.claude/`).
- Pre-init / Insufficient-syntheses refusal: read Element 3's body; confirm both branches (Branch A: tree missing or empty; Branch B: fewer than four category syntheses) and confirm each branch's three structural message elements (what is missing, recovery path, no-write assertion).
- Regeneration-preservation discipline: read Element 5 → Element 2 (Regeneration Preservation); confirm the three rules (changes-only, preserve human-edited prose, pause on conflict) are stated explicitly.
- Provenance discipline: read Element 5 → Element 3 (Provenance Discipline); confirm the citation walkability statement (foundation → synthesis → session) and the no-free-floating-assertions rule.

For each claim, either confirm it holds or capture the specific evidence that contradicts it. Contradictions are findings — quote both the handoff's claim and the contradicting file evidence.

If Pass 2 surfaces findings, set verdict to `iterate` (or `fail` on iteration 3).

## Phase Q — Qualitative Review

1. Run `cd /data/projects/wp-component-editor/ && git diff .frameworks/discovery/routes/synthesise-foundation/SKILL.md`. For iteration 1 (the file is newly created and untracked), this will be empty — use the `Read` tool against the deliverable's path instead. On later iterations, `git diff` is the right tool.

2. Re-read the SKILL.md in full. Check for:

   - **Scope containment** — only the declared deliverable is touched (already checked in Phase S).
   - **Internal coherence** — sections reference each other consistently; no dangling cross-references; no half-edited paragraphs.
   - **Trigger-phrase completeness** — confirm the frontmatter `description` field's trigger phrases match the existing routes.md entry for synthesise-foundation: at least "synthesise foundation", "create brand foundation", "generate foundation", "produce foundation document", "run foundation synthesis".
   - **Style adherence** — confirm by reading `.frameworks/discovery/references/communication-style.md`. The deliverable should follow prose-over-lists. Lists are acceptable for the eight H2 / two H3 enumeration in Element 1, the three regeneration-preservation rules in Element 2, the file-path enumerations in Boundaries, and the per-section drafting notes if structured as a list. Routine flow content (Philosophy, Phase prose, Boundaries narrative) should be prose paragraphs.
   - **Regeneration-preservation discipline correctness** — read Element 2's three rules. Rule (i) states "changes-only against the existing file rather than full replacement". Rule (ii) states the synthesis-content-changed check (not just mtime). Rule (iii) states the conflict-pause-for-human discipline (no silent overwrite, no heuristic reconciliation). If any rule is paraphrased to weaker form (e.g., "the skill tries to preserve human edits"), that is a discipline-weakening finding.
   - **Conflict-pause language** — Run `cd /data/projects/wp-component-editor/ && rg -n "pause|adjudication|silent overwrite|heuristic" .frameworks/discovery/routes/synthesise-foundation/SKILL.md`. Expected: at least one explicit reference to the conflict pause / human adjudication. Anti-pattern: prose suggesting heuristic reconciliation or silent merging.
   - **Insufficient-syntheses refusal correctness** — read Element 3 Branch B. The branch must trigger when fewer than four category syntheses exist. The recovery path must direct the user to run category sessions until each category has at least one session and the corresponding category-retrospective has produced a synthesis. The branch must include the no-write assertion.
   - **Three-vs-four-phase structure** — confirm exactly three phases under Element 4 (Load, Draft Proposal, Human Acceptance and Write). A spurious fourth phase (e.g., "Phase 4 — Validation" or "Phase 0 — Pre-flight") would be session-skill-contamination.
   - **Per-section drafting notes are section-specific, not generic** — read each of the eight drafting paragraphs in Element 6. Identity should reference ikigai/dharma/golden-circle/archetypes; positioning should reference dunford/three-word-brief/jobs-to-be-done; audience should reference ideal-client/empathy-map/cx-journey; messaging should reference StoryBrand/value-proposition/three-word-brief-voice; brand narrative should be integrative; the three words should preserve the IS-vs-SOUNDS contrast; next steps should reference open ledger questions and downstream readiness; provenance should reference walkable citations. Generic prose ("draws from the relevant synthesis") is a finding.
   - **Downstream-consumability constraint** — Element 8 (or Boundaries) should state that the foundation document is generic markdown without discovery-tooling assumptions, since downstream frameworks (design system, frontend) will consume it without depending on discovery's infrastructure. Run `cd /data/projects/wp-component-editor/ && rg -n "downstream|generic markdown|portable|framework-agnostic" .frameworks/discovery/routes/synthesise-foundation/SKILL.md`. Expected: at least one hit naming the downstream-consumability constraint.

### Qualitative Feedback Rules

- Be specific. Reference exact file paths, section headings, and line numbers.
- Do not flag style preferences or nitpicks. Focus on correctness, pattern parity, discipline preservation.
- If no issues are found, omit the feedback section and set verdict to `pass`.
- If issues are found, set verdict to `iterate` (or `fail` on iteration 3).

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All phases (S, P, Po, A, Q) pass; no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

**Critical rule**: On iteration 3, if issues remain, the verdict MUST be `fail`, not `iterate`.

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection to `.context/praxis/specs/discovery-framework/tasks/disc-7-1/handoffs/process-reflection-evaluator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction: failed Bash commands, search-pattern refinements, handoff-loading friction, working-directory prefix omissions. Do not describe what you checked — that belongs in the evaluator result handoff.

## What You Do NOT Do

- Do not modify the deliverable or any project files.
- Do not interpret findings as ignorable. Report exactly what you observe.
- Do not run git commands that modify state. You may run `git diff`, `git status`, or `git log`.
- Do not summarize error output. Paste it verbatim.
- Do not edit `.frameworks/discovery/routes.md` (that is disc-7-2's deliverable, out of scope here).

## Output Format

Write the evaluator result to `.context/praxis/specs/discovery-framework/tasks/disc-7-1/handoffs/evaluator-result-{N}.md` (orchestrator increments N on retry) using the format defined in `.context/praxis/templates/handoff/evaluator-result.md`.
