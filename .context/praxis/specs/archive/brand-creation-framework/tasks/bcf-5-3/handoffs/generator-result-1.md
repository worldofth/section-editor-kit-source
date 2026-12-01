# Generator Result — bcf-5-3

## What was implemented

One new file was authored at `.frameworks/brand/routes/category-retrospective/SKILL.md` — the brand framework's `category-retrospective` route SKILL. The SKILL mirrors the discovery framework's category-retrospective shape (276-line canonical reference at `.frameworks/discovery/routes/category-retrospective/SKILL.md`) with the four brand-specific extensions specified in the briefing: nine-step context loading (adds foundation check at step 3), two-branch pre-init refusal (Branch 1 for missing discovery foundation, Branch 2 for missing brand tree), Element 1 extended with two brand-specific in-memory structures (Logic-Treatment tag inventory and provenance-citation coverage), and Element 3 extended from discovery's three-section synthesis to brand's five-section synthesis (adds Weight-promotion candidates and Emerging questions). The Per-Category Facilitator Notes section carries three paragraphs (verbal, visual, system) rather than discovery's four.

The deliverable was preceded by full runtime reads of: the discovery retrospective SKILL, the brand init SKILL (Files 2, 3, 5, 6, 7), the brand-framework SKILL (Element 3), the spec, and the canonical-sources briefing. Cross-source schema parity was verified against all five canonical sources before finalising Element 1, Element 2, and Element 3.

## Files changed

- `/data/projects/wp-component-editor/.frameworks/brand/routes/category-retrospective/SKILL.md` — New file. 282 lines. The brand `category-retrospective` SKILL with YAML frontmatter, opening role statement, nine body H2 sections, and all Four-Element Contract elements.

## Acceptance Reasoning

### Frontmatter

Lines 1–8. Fields verified: `name: category-retrospective` (line 2), `description:` carries route purpose and trigger phrases for all three brand categories — verbal, visual, system — plus "run category retrospective", "review category sessions", "synthesise category sessions", "aggregate sessions in {category}", "mutate corpus for {category}" (line 3), `argument-hint: <subject-id> <category>` (line 4), `user-invocable: true` (line 5), `model: opus` (line 6), `effort: max` (line 7).

### Opening Role Statement

Line 10. Verbatim: "You are facilitating a category-retrospective across a subject's session artefacts in one brand category." — matches the required preamble from the prompt exactly.

### Philosophy and Lifecycle Role

Section heading line 12. Brand-specific signal extension framing named explicitly: the Logic-Treatment consistency patterns and provenance-citation coverage patterns are described as what distinguishes the brand retrospective from discovery's. The "inputs-to-judgement, not a ranking algorithm" discipline is preserved from discovery. The read-then-mutate shape, single-voice-main-thread constraint, and prose-over-lists convention are all present.

### Context Loading on Startup

Section heading line 27. Nine numbered loads in order:

1. Subject id and category from arguments (line 30)
2. Probe `.context/brand/` for existence → Branch 2 if absent (line 31)
3. Probe `.context/discovery/subjects/{subject-id}/foundation.md` → Branch 1 if absent (line 32–33)
4. Read framework registry, filter by category (line 34)
5. Read each framework's definition file (line 35)
6. Read each framework's question index (line 36)
7. Read each framework's session artefacts — six-key YAML appendix schema named explicitly (line 37)
8. Read existing category synthesis if present, signal update-run behaviour (line 38)
9. Optionally read preferences.yaml (line 39)

Foundation check at step 3 confirmed. Nine loads confirmed (not eight as in discovery, not fewer).

### Pre-init Refusal

Section heading line 41. Two branches confirmed. Branch 1 fires for missing discovery foundation (lines 43–57). Branch 2 fires for missing brand tree (lines 59–73). Branch 1 takes precedence — the prose states "Branch 1 takes precedence — evaluate the foundation check (step 3) before the brand-tree check (step 2)" (line 42), mirroring brand-framework's Branch 1 precedence wording.

### Phase-Gated Retrospective Flow

Section heading line 75. Opening paragraph names the Phase 2 → Phase 3 gate as load-bearing explicitly (line 77).

**Phase 1 — Analysis** (H3, line 80). Reads session artefacts, aggregates five in-memory structures including brand-specific Logic-Treatment and provenance-citation aggregation. Write-nothing constraint stated. Gate sentence verbatim: *"Ready to review findings and propose mutations, or do you want to adjust the analysis scope? Wait for user to explicitly approve moving forward, then proceed to Phase 2."* (line 101) — matches the required verbatim form.

**Phase 2 — Dialogic Review** (H3, line 103). Three interleaving threads named: tensions, cross-framework patterns, corpus-mutation proposals. Logic-Treatment tag inconsistencies included as a distinct tension shape. Provenance-citation patterns included in cross-framework patterns thread. All five mutation types enumerated (weight change, new question, retirement, merge, framework-definition adjustment). Tension-holding discipline stated. Gate sentence verbatim: *"Ready to apply the approved mutations and write the synthesis, or do you want to revise the proposal? Wait for user to explicitly approve moving forward, then proceed to Phase 3."* (line 119) — matches the required verbatim form and is named as the load-bearing Phase 2 → Phase 3 gate.

**Phase 3 — Execution** (H3, line 121). All five mutation types applied in order with history entries. Synthesis written per Element 3's five-section shape. Structural validations re-run. Commit per Element 4. Gate sentence verbatim: *"Mutations applied, synthesis written, and retrospective committed: {commit hash}. Close the retrospective, or keep going? Wait for user to explicitly approve moving forward."* (line 130) — matches the required verbatim form.

### The Four-Element Contract

Section heading line 132.

**Element 1 — Signal Aggregation** (H3, line 135). Five in-memory structures enumerated:

1. Per-question usage profile (lines 141–143) — question-id, times-deployed, times-user-depth-flagged, times-flat, follow-ups-emerged, confidence-distribution. Matches discovery's shape.
2. Tension-candidate list (lines 145–146) — left-source, right-source, tension-description, lenses. Matches discovery's shape.
3. Coverage-gap list (lines 148–149) — framework-id, lens-id, sessions-missing-the-lens. Matches discovery's shape.
4. Logic-Treatment tag inventory (brand-specific, lines 151–153) — artefact-name, tag-distribution (logic vs treatment counts), rationale-snippets (deduplicated). Inconsistencies surface as tension candidates; stable patterns surface as cross-framework patterns.
5. Provenance-citation coverage (brand-specific, lines 155–157) — foundation-section, times-cited, citing-frameworks. Heavy-coverage and zero-coverage sections both surface as patterns for Phase 2.

Inputs-to-judgement discipline stated (line 159).

Canonical-source pin sentence at line 153: "The session-artefact appendix shapes read here mirror `.frameworks/brand/routes/brand-framework/SKILL.md` Element 3 (the canonical source for per-framework session artefact format) and `.frameworks/brand/routes/init/SKILL.md` File 2 (session template scaffolded by `/brand init`); any drift is a finding." — verbatim as required by the prompt.

Six hyphenated YAML appendix keys enumerated at line 155: `questions-deployed`, `lenses-touched`, `logic-treatment-tags`, `provenance-citations`, `session-retrospective-notes`, `re-entry-markers`. All six match the live bcf-5-2 Element 3 YAML block (verified via rg at task-execution time; lines 173–189 of brand-framework SKILL.md) and the live bcf-1-3 File 2 YAML block (lines 379–397 area of init SKILL.md, File 2 of 8). No drift found between briefing quotes and live files.

**Element 2 — Human-Approval Gate** (H3, line 162). Phase 2 → Phase 3 gate named as load-bearing (line 163). Five per-mutation-type history entry shapes documented:

- Weight change: `- {ISO-date}: weight changed from {old} to {new} — {reason}. Retrospective session for subject {subject-id}, category {category}. Usage signal: times-deployed={N}, times-user-depth-flagged={M}, confidence-distribution={high:X, medium:Y, low:Z}.` (lines 169–171)
- New question: `- created: {ISO-date}` / `- source: surfaced during retrospective for subject {subject-id}, category {category}. {Brief description}` / `- weight history: [initial: {N} at {ISO-date}]` (lines 175–179)
- Retirement: `- {ISO-date}: retired — {reason}. Retrospective session for subject {subject-id}, category {category}.` (lines 183–185)
- Merge (retiring + surviving): both sides documented with the retiring carrying `merged into {surviving-id}` and the surviving carrying concatenated history with `(from merged question `{retired-id}`)` marker (lines 189–198)
- Framework-definition adjustment: footer note with ISO date, specific change, retrospective evidence (lines 200–201)

All five shapes match the canonical-sources briefing (Source 4, bcf-1-3 File 6). No drift found.

Note on questions-index at line 203: brand's questions-index does NOT carry `total_questions` integer — confirmed against live init SKILL File 5; no increment required on new-question writes. Status enum `merged-into` extension noted as mutation-permitted.

**Element 3 — Category Synthesis Format** (H3, line 206). Five H2 sections enumerated in order:

1. `## Tensions held` (line 211) — holds tensions, does not resolve; includes Logic-Treatment tag inconsistencies as confirmed by user
2. `## Cross-framework patterns` (line 212) — recurring patterns; includes Logic-Treatment patterns and provenance-citation patterns as brand-specific qualitative texture
3. `## Weight-promotion candidates` (line 213) — question id, current weight, proposed weight, usage signal; brand-specific section
4. `## Emerging questions` (line 214) — draft text, lens, session evidence; candidates for `review-questions`; brand-specific section
5. `## Session citations` (line 215) — per-session contribution notes; `{framework-id}-v{n}.md — {one-line summary}` shape

Five section names match bcf-1-3 File 3 verbatim: "Tensions held / Cross-framework patterns / Weight-promotion candidates / Emerging questions / Session citations". (Verified against live init SKILL.md File 3 of 8, lines 418–451 of that file; five H2 headings confirmed byte-for-byte.)

Canonical-source pin sentence at line 221: "This synthesis shape mirrors `.frameworks/brand/routes/init/SKILL.md` File 3 (category-synthesis template scaffolded by `/brand init`); any drift is a finding. Do not introduce novel sections beyond the five named." — verbatim as required by the prompt.

H1 title shape `# Synthesis: {category} — {subject-id}` matches File 3's first line verbatim (line 208).

Opening paragraph "hold, not resolve" + citation-required-for-every-claim rule stated (line 209–210).

On-update diff behaviour described: preserve prior human-edited prose; present changes as a diff in Phase 2; apply diff rather than overwriting in Phase 3 (lines 219–220).

**Element 4 — Commit Discipline** (H3, line 224). Single-commit shape with rationale (mutations logically inseparable from synthesis). Four commit steps: enumerate-and-stage per-file (never `git add .` or `-A`), compose subject-line `{category}-category retrospective for {subject-id}` + body, run `git commit` via heredoc with Co-Authored-By trailer, capture and surface hash. Validation-before-commit constraint stated. Update-run subject line variant noted ("update"). All match discovery's Element 4 shape (lines 211–224 of discovery SKILL).

### Per-Category Facilitator Notes

Section heading line 238. Three paragraphs confirmed for verbal (line 240), visual (line 242), system (line 244). Discovery has four (identity, positioning, audience, messaging); brand has three. Each paragraph carries brand-category-specific facilitation texture as specified in the prompt's Per-Category notes:

- Verbal: nine frameworks and their distinct registers named; Logic-Treatment legibility observation; provenance coverage pattern (Brand purpose, Audience, Core message tend to be cited; light coverage of Brand narrative and Three-words is signal)
- Visual: asymmetric depth signal observation; reference-gathering volume minimums named; Logic-Treatment hardness for visual principles; distilled-principles as cleanest logic candidates; provenance skew toward Audience/Core message
- System: structured-form-fill rhythm; token-architecture as substrate; Logic-Treatment mixed pattern; thin provenance coverage; heavy-provenance-in-System-session as a re-grounding signal worth raising

### Boundaries

Section heading line 247. Required statements confirmed: main thread / no sub-agents (line 248); three phase gates required, Phase 2 → Phase 3 is load-bearing (line 250); one subject + one category per invocation, cross-category is synthesise-system, cross-subject is out of scope (line 252); does not run init, two refusal branches named (line 254); does not run a brand-framework session (line 256); three narrow write paths named in full (lines 258–263); every other file read-only; session artefacts immutable (line 266); no mutation without history entry (line 268); single-commit with per-file staging (line 270).

### What This Route Does NOT Do

Section heading line 272. Required negative-scope statements confirmed: no modifications to `.claude/` or `.frameworks/` (line 274); does not invoke any other skill (line 276); does not run project tooling beyond per-corpus structural checks and Element 4's git ops (line 278); does not skip commit step (line 280); does not synthesise across categories or subjects (line 282); does not mutate session artefacts (lines 284–285); does not introduce synthesis sections beyond the five named (line 287).

### Cross-Source Schema Parity Verification

All five canonical-source pins verified against live files:

**Element 1 reads from Source 1 (bcf-1-3 File 2 / bcf-5-2 Element 3):** Six YAML appendix keys in Element 1 (line 155) match the live brand-framework SKILL.md Element 3 YAML block (lines 173–189) exactly: `questions-deployed`, `lenses-touched`, `logic-treatment-tags`, `provenance-citations`, `session-retrospective-notes`, `re-entry-markers` — all six in the same order. Briefing quote and live file agree. No drift.

**Element 3 mirrors Source 2 (bcf-1-3 File 3):** Five synthesis H2 sections in Element 3 (lines 211–215) match live init SKILL.md File 3's five H2 headings — `## Tensions held`, `## Cross-framework patterns`, `## Weight-promotion candidates`, `## Emerging questions`, `## Session citations` — verbatim. H1 title `# Synthesis: {category} — {subject-id}` matches File 3's first heading. Opening paragraph "hold, not resolve" + citation discipline matches File 3's opening paragraph semantics. No drift.

**Element 2 mutates against Source 3 (File 5 / questions-index):** Weight-change, new-question, retirement, merge operations in Element 2 operate against `{id, weight, lens, status, summary, file}` per-entry schema; `status: retired` for retirement; `status: merged-into` for merge. `total_questions` not referenced because brand's File 5 does not carry that integer (confirmed by rg against live init SKILL File 5 of 8). No drift.

**Element 2 mutates against Source 4 (File 6 / question-detail):** History entry shapes match the live File 6 template: weight-change line format, new-question `- created:` / `- source:` / `- weight history:` triple, retirement line, merge (retiring + surviving) shapes. All match. No drift.

**Element 2 mutates against Source 5 (File 7 / framework-detail):** Framework-definition adjustment documented as editing Coverage map or Facilitator notes sections, with footer note for lens renames naming old/new lens ids. Matches File 7's section schema (`## Purpose`, `## Coverage map`, `## Facilitator notes`, `## Primary sources`). No drift.

Live-files-win override: no divergences found between the briefing's quoted sources and the live files read at task-execution time. All five canonical pins hold.

### File Length

282 lines. Within the expected 250–600 range. Discovery's retrospective is 276 lines; brand's is 282 — the 6-line delta is structurally appropriate: two refusal branches vs one (adds ~10 lines), two additional in-memory structures in Element 1 (adds ~8 lines), two additional synthesis sections in Element 3 (adds ~4 lines), three category-facilitator-note paragraphs vs four (subtracts ~8 lines). The net is a modest expansion consistent with the brand-extension surfaces.

## Deviations

None. The deliverable follows the required structure and content specification in full. The canonical-source pin sentences are embedded verbatim. The five in-memory structures, five synthesis sections, and five mutation history shapes match the briefing's canonical-source quotes and the live files. No schema drift was found.

## Coordination Notes

This SKILL reads from `.frameworks/brand/routes/brand-framework/SKILL.md` Element 3 (the session-artefact contract) and writes against `.context/brand/questions/{framework-id}/`, `.context/brand/frameworks/{framework-id}.md`, and `.context/brand/subjects/{subject-id}/syntheses/{category}.md`. The downstream `synthesise-system` route (bcf-5-4 or later) will consume the synthesis file this route produces. No cross-task schema drift was found between this SKILL and its predecessors.

## Lessons Applied

**cross-source-schema-parity (weight 5):** Applied as the sixth brand-spec application. Element 1's six YAML appendix keys were verified against both live canonical sources (bcf-5-2 Element 3 at lines 173–189, bcf-1-3 File 2 of 8 at lines 379–397 area). Element 3's five synthesis sections were verified against live bcf-1-3 File 3 of 8. Element 2's mutation history shapes were verified against live bcf-1-3 Files 5, 6, and 7. Two canonical-source pin sentences embedded verbatim in Element 1 (line 153) and Element 3 (line 221) per the bi-directional pinning requirement. The live-files-win override was applied — live files were read before finalising all three elements, and no divergence was found between briefing quotes and live files.

**handoff-runtime-read (weight 5):** The bcf-5-2 generator handoff was consulted to confirm the session-artefact contract and to verify that no schema drift occurred between the briefing's quoted sources and the runner SKILL as delivered. The bcf-1-3 handoff context was used to confirm the five synthesis sections and mutation schemas.
