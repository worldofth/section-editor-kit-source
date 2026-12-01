# Code Review: marketing-framework - Phase 7: Corpus Evolution

## Summary

Phase 7 authored the marketing framework's trailing corpus-evolution tier: the two routes that mutate the shared question corpus, framework definitions, and category syntheses so the facilitator gets better across cycles. This is the *corpus-evolution loop* — distinct from and sharing no machinery with the *plan-evolution loop* Phase 6 built.

- **mf-7-1** — `category-retrospective` (`.frameworks/marketing/routes/category-retrospective/SKILL.md`, 352 lines, new): three gated phases (Analysis → Dialogic Review → Execution) aggregating a category's cycle-scoped session artefacts, proposing corpus mutations under a human-approval gate, and writing the cycle-scoped category synthesis. Evidence-driven, subject-and-cycle-scoped, commits its own writes.
- **mf-7-2** — `review-questions` (`.frameworks/marketing/routes/review-questions/SKILL.md`, 365 lines, new): subject-agnostic deliberate corpus work, one operation per invocation (add / update / retire / merge), each with per-operation four-phase gates. Intention-driven, no subject scope, does not commit.

Both are adaptations of brand donors (`.frameworks/brand/routes/category-retrospective/SKILL.md`, `.frameworks/brand/routes/review-questions/SKILL.md`), runtime-read as the authoritative shape per the phase-prescribed `cross-category-schema-parity-via-predecessor-read` lesson (w4). mf-7-1 is NOT pure vocabulary substitution — two brand-specific signal structures were deliberately re-keyed. mf-7-2 is the cleanest substitution, with one deliberate divergence handled correctly.

Both tasks passed their evaluators on iteration 1. My independent re-audit reproduced every prescribed grep and reconciled every schema surface against the canonical init/runner sources rather than trusting the evaluator passes. **No code findings at any severity.** Recommendation: **APPROVE**.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.frameworks/marketing/routes/category-retrospective/SKILL.md` | +352 (new) | PASS |
| `.frameworks/marketing/routes/review-questions/SKILL.md` | +365 (new) | PASS |
| `progress/session-026.md`, `session-027.md`, `progress/index.yaml` | +2 sessions | PASS |
| `tasks/index.yaml`, both tasks' `handoffs/*` | task records | PASS |

Git scope (`git diff 5f032736..d7810476 --name-status`) contains only the two new SKILLs plus praxis handoffs/progress/index bookkeeping. No source-code changes (this is a markdown/YAML framework-authoring phase). `routes.md` was NOT modified this phase — its two evolution catalogue entries (category-retrospective, review-questions) were authored once at mf-1-1 (commit `20a30650`) ahead of the machinery, per the sibling-framework precedent; both entries' trigger phrases match the landed SKILLs' `description:` triggers byte-for-byte, so no routes.md reconciliation is owed (unlike Phase 6's L1).

## Validation Results

Both tasks carry `validations: []` — markdown-only deliverables with no mechanical gate (no TypeScript/PHP/build/browser surface). This is the established mf-2-through-mf-6 convention; the phase's verification surface is the independent grep suite recorded in Appendices A–C.

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | No runtime surface; `validations: []` |
| Lint | N/A | No runtime surface; `validations: []` |
| Tests | N/A | No runtime surface; `validations: []` |
| Build | N/A | No runtime surface; `validations: []` |

## What's Good

- **Textbook execution of the prescribed lesson.** Both generators read the brand donor end-to-end for shape, then independently runtime-read every schema surface from live marketing-canonical sources (init Files, runner Element 3) rather than trusting the donor or a static copy. mf-7-2 additionally exercised the lesson's latest-predecessor-wins clause, mirroring mf-7-1's realised mutation schemas.
- **The two re-keyings in mf-7-1 are genuine, not cosmetic.** The assumption-tag inventory aggregates evidence-vs-assumption basis (not logic-vs-treatment); the provenance-coverage structure spans all three namespaces (foundation-section / discovery-session / brand-artefact). Both are register-appropriate and match spec Data Models line 162 exactly.
- **The subject-agnostic invariant in mf-7-2 is held hard.** `subjects/` appears only in negation prose (three hits, all scope-violation statements); the foundation check is explicitly skipped; the refusal chain is a single tree-absent branch. The one Critical failure mode this route could have had (a subject read/write path) does not occur.
- **The asymmetric commit disciplines are correct.** mf-7-1 carries Element 4 (single narrow commit covering mutations + synthesis, hash surfaced at close); mf-7-2 correctly carries no commit element, mirroring its donor.
- **Clean coordination-note ledger.** Phase 7 registered zero open coordination notes; the base-step-9 sweep found only mechanism-description prose and prior-phase closure records.

---

## Section 1: Code Findings

No findings at any severity. The two deliverables are a faithful, correct adaptation of their brand donors with the two deliberate re-keyings genuinely applied, both gate contracts intact, the subject-agnostic and history-entry mandates preserved, and zero portability or residue leakage. The phase-specific audits substantiating this verdict are recorded in Appendices A–C.

### Critical (C)

None.

### High (H)

None.

### Medium (M)

None.

### Low (L)

None. (Two candidate nits were considered and dismissed as donor-faithful: mf-7-1's Phase-3 framework-definition structural validation checks the H1/Purpose/Coverage-map/Facilitator-notes spine but not `## Consumes`/`## Primary sources` — this mirrors the donor's identical subset check and is adequate because the route only ever edits the Coverage-map and Facilitator-notes sections; and mf-7-2's Phase-3 and Phase-4 closing gates are the same verbatim sentence — this too mirrors the donor exactly. Neither is a defect.)

### Process Observations

#### Common Friction Points

- **Grep-census line-vs-substring counting (mf-7-1).** The mf-7-1 generator's handoff reported "Eleven lines matched" for the `rg -n 'brand'` census while the live grep returns 10 lines (line 211 alone carries 5 `brand` substrings). The evaluator caught and correctly dispositioned this as a non-blocking handoff arithmetic slip, not a deliverable defect — my own live grep confirms 10 lines. No impact on the SKILL; a documentation-precision teaching point only.
- **Mandated re-keying disclosure vs the three named legitimacy classes (mf-7-1).** The mf-7-1 evaluator had to open the generator prompt to confirm that the three "this structure replaces the brand donor's …" sentences (lines 201/209/211) are task-mandated content rather than residual donor vocabulary — the evaluator prompt's three named `brand` legitimacy classes (a/b/c) do not literally cover a mandated disclosure sentence. Reconciliation cost one extra read. Both the mf-7-1 evaluator reflection and documentation reflection flagged this same seam.

#### Effective Patterns

- Both generators located every runtime-read source on the first attempt (paths named explicitly in the prompts; no discovery loop) and ran their post-authoring self-check grep batteries in a single batched call with no corrections needed against the first draft.
- Both evaluators re-derived schema parity directly against the canonical init sources rather than trusting the deliverable's own citations, and mf-7-2's evaluator read the landed mf-7-1 deliverable directly to confirm the retrospective's actual marker string before accepting mf-7-2's zero-hit anti-grep — exactly the independence discipline first-consumer/cross-sibling audits require.

#### Prompt Improvement Recommendations

See Section 3. The two recurring seams above (census line-counting; the missing fourth legitimacy class for mandated re-keying disclosure) both point at the evaluator/generator prompt templates for adapted routes carrying deliberate re-keyings, and both were independently surfaced in the phase's own reflections.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

Both tasks prescribed exactly one lesson: `cross-category-schema-parity-via-predecessor-read` (w4).

- **mf-7-1** (`lessons_applied: [cross-category-schema-parity-via-predecessor-read]`): The generator read the brand donor as the authoritative shape and independently runtime-read every schema surface (init Files 1/3/4/5/6, runner Element 3, the synthesis five-H2 shape). The code evidence confirms it: the mutation schemas, the six-key appendix, the three provenance prefixes, and the synthesis section set all match the live marketing-canonical sources, not the brand donor's underscored/foundation-only variants. Genuinely applied.
- **mf-7-2** (`lessons_applied: [cross-category-schema-parity-via-predecessor-read]`): Applied with the latest-predecessor-wins clause exercised — the generator read the landed mf-7-1 SKILL for the shared questions-index / question-detail / framework-detail mutation schemas and history mandate, mirroring mf-7-1's realised shapes. Cross-sibling schema parity (Appendix B) confirms byte-level agreement on the shared surfaces, so the mirror was faithful. Genuinely applied.

The lesson demonstrably prevented the phase's two named risks (donor structures carried verbatim; schema drift against the init anchors). No claimed-but-contradicted or prescribed-but-unmentioned discrepancies.

### Suggested Actions

**No new lessons recommended, and no weight change.** `cross-category-schema-parity-via-predecessor-read` is already correctly weighted (w4) and has now held across mf-2, mf-3, and mf-7 including its latest-predecessor-wins clause under a two-source read (donor + landed sibling). It is neither under- nor over-firing. The one recurring evaluator seam this phase surfaced (mandated re-keying disclosure not covered by the three `brand` legitimacy classes) is an evaluator-prompt-template gap, not a lesson gap — routed to Section 3.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

- **mf-7-1** — *Prompt effectiveness:* high. The generator produced exactly what the task-creation reasoning intended: a faithful donor adaptation with the two re-keyings genuinely applied and the five-branch refusal chain (foundation → tree → subject → active-cycle → category-empty) extending mf-6-2's four-branch ordering. The prompt's Shape Declaration, explicit re-keying instructions with exact aggregation fields, and the residual-`brand` census requirement all did their job. *Prompt issues:* only the census line-vs-substring ambiguity (below). *Template usage:* `generator/session-skill.md` retrospective-loop branch matched the task shape squarely. *Validations accuracy:* `validations: []` correct; the evaluator's structural/pattern-parity/portability/qualitative greps carried the real signal and caught nothing because there was nothing to catch.
- **mf-7-2** — *Prompt effectiveness:* high. The cleanest substitution of the two routes; the triple-reinforced subject-agnostic invariant and the verbatim-carried provenance marker with indirectly-phrased contrast both landed correctly (the zero-hit retrospective-marker outcome is stronger than the "acceptable Low contrast quote" the prompt anticipated). *Prompt issues:* none material. *Template usage:* `generator/session-skill.md` deliberate-corpus-work branch, second predecessor read of mf-7-1 — within envelope. *Validations accuracy:* `validations: []` correct; the subject-agnostic and adaptation-completeness greps were the compensating net.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| mf-7-1 | `templates/base/standard-pipeline.yaml` (gen `session-skill.md`, eval `prompt-markdown-only.md`, doc `deviation.md`) | 7 | None beyond the two pre-approved re-keyings; documentation used deviation.md with standard-variant fallback |
| mf-7-2 | `templates/base/standard-pipeline.yaml` (gen `session-skill.md`, eval `prompt-markdown-only.md`, doc `deviation.md`) | 6 | None beyond the one pre-approved verbatim-marker divergence; deviation.md standard-variant fallback |

### Pattern Observations

- **Customisation candidates:** None. Both tasks used the same base pipeline and the same three step templates; the customisations are task-content (re-keyings, refusal-branch counts, subject-agnostic reinforcement), not template-fit workarounds.
- **Context removal candidates:** None. Both tasks ran `context: []` deliberately (the prescribed lesson runtime-reads live sources; static copies would rot) — consistent with mf-6-2. No unused context files to remove.
- **Optional step candidates:** None. No pipeline step was skipped.
- **Handoff format candidates:** The generator-result census sub-section is the one format seam (see Recommendation 2).

### Specific Recommendations

**Recommendation 1** (priority: low)
- **Template**: `.context/praxis/templates/evaluator/prompt-markdown-only.md` (the adaptation-completeness `brand`-census guidance)
- **Change**: When a task's carve-out set enumerates legitimate donor-vocabulary classes for an adapted route, add a standing fourth class — "task-mandated re-keying disclosure sentences (a required 'this structure replaces the donor's X' statement)" — and instruct the evaluator to confirm such sentences against the generator prompt's explicit instruction rather than treating them as residue.
- **Evidence**: mf-7-1's evaluator had to open the generator prompt to confirm lines 201/209/211 were mandated content, not residual vocabulary (`process-reflection-evaluator.md`, mf-7-1 documentation reflection point 3). This pattern recurs on any adapted route with a deliberate re-keying, which the framework will keep producing.
- **Rationale**: Closes a reconciliation seam that will recur; keeps the census audit replayable without a cross-prompt lookup.

**Recommendation 2** (priority: low)
- **Template**: `.context/praxis/templates/generator/session-skill.md` (and any prompt that asks for a `rg -n` census)
- **Change**: When directing a generator to produce a grep census, specify the count semantics explicitly — "report the count of matching lines (the `rg -n` line-number prefixes), not total substring occurrences."
- **Evidence**: mf-7-1's generator reported "Eleven lines" where the live grep returns 10 (line 211 carries 5 `brand` substrings); the evaluator spent a re-derivation pass establishing the discrepancy was an arithmetic slip, not a defect (`process-reflection-evaluator.md`, `process-reflection-documentation.md`).
- **Rationale**: Locks generator and evaluator counts into alignment before documentation, removing a predictable non-blocking discrepancy.

---

## Phase 7-Specific Analyses

### Appendix A — Adaptation-Completeness Audit (`brand` re-run across both SKILLs)

Independently re-ran the plan-prescribed `rg -n 'brand'` over each SKILL and reconciled every occurrence against the per-route carve-out set.

**mf-7-1 — `rg -n 'brand' .frameworks/marketing/routes/category-retrospective/SKILL.md`** → 10 matching lines (16, 159, 171, 201, 209, 211, 276, 306, 308, 312). Per-line reconciliation:

| Line | Class | Verdict |
|------|-------|---------|
| 16 | "which brand artefacts the category's sessions cite" — soft-gate consumption ref (class b) | LEGIT |
| 159 | "each `brand-artefact:` filename" + "plus brand artefacts" — provenance prefix (class a) + consumption (b) | LEGIT |
| 171 | "only one cites a brand artefact … under-grounded in voice" — consumption ref (b) | LEGIT |
| 201 | "replace the brand donor's Logic-Treatment tag inventory and foundation-only provenance-coverage structure" — task-mandated re-keying disclosure | LEGIT (mandated content) |
| 209 | "replaces the brand donor's Logic-Treatment tag inventory … the donor's logic-vs-treatment consistency signal" — mandated re-keying disclosure | LEGIT (mandated content) |
| 211 | "replaces the brand donor's foundation-only provenance-coverage structure" + `brand-artefact:` prefix (×) — mandated disclosure + class a | LEGIT |
| 276 | "across foundation sections, discovery sessions, and brand artefacts" — consumption ref (b) | LEGIT |
| 306, 308, 312 | "discovery-and-brand-grounded siblings", "`brand-artefact:` files such as the voice/messaging bundle", "brand voice and messaging proof points" — per-category consumption refs (b) + prefix (a) | LEGIT |

Lines 201/209/211 fall outside the three literally-named carve-out classes (brand-artefact prefix / soft-gate consumption / donor-path pins) but are the task's own explicitly-mandated re-keying-disclosure sentences (task-creation-result names them; generator prompt line 59 instructs "state explicitly that these replace the brand donor's Logic-Treatment and foundation-only structures"). They also match the established house style: the brand donor itself documents its lineage the same way ("three mirroring discovery's retrospective and two brand-specific extensions"). Not residue. **Census reconciled against the generator handoff** (which classified all lines; its "eleven" was a substring-vs-line arithmetic slip, live count is 10). **No stray "brand category / brand session / brand framework / brand corpus / brand registry".** PASS.

**mf-7-2 — `rg -n 'brand' .frameworks/marketing/routes/review-questions/SKILL.md`** → **0 matches**. The route reads no session appendices, so it has no brand-artefact surface; the carve-out permitted only donor-path pins, and it carries none either. Zero occurrences is a strict subset of "every occurrence is permitted" — vacuously clean, and narrower than mf-7-1's set as required. PASS.

**Brand-corpus-residue anti-greps** (0 hits each, commands shown, English-word collisions read in context):

| Grep | mf-7-1 | mf-7-2 | Verdict |
|------|--------|--------|---------|
| `rg -n 'logic-treatment-tags'` | 0 | 0 | PASS |
| `rg -ni 'verbal|visual' … ` (as category names) | 0 | 0 | PASS |
| `rg -ni 'aaker|vignelli|token-architecture|ai-voice|voice\.yaml'` | 0 | 0 | PASS |
| `rg -n '24 framework|24 frameworks'` | 0 | 0 | PASS |
| `rg -n 'coverage_lenses|provenance_citations|assumption_tags|cycle_id|framework_id|framework_category'` (underscored) | 0 | 0 | PASS |

The two `Logic-Treatment` (title-case) hits in mf-7-1 (lines 201, 209) are the re-keying-disclosure prose reconciled above — descriptions of what was replaced, not a surviving `logic-treatment-tags` key. **Appendix A verdict: PASS** — no residual donor vocabulary, no surviving donor key, no count mismatch.

### Appendix B — Schema-Parity & Cross-Sibling Reconciliation

**Half 1 — Every mutation-target schema re-verified against the canonical init sources (independently, not trusting the evaluators).**

| Surface | Canonical source | Re-check | Verdict |
|---------|------------------|----------|---------|
| Questions-index restatement (`{id, weight, lens, status, summary, file}`; hyphenated `coverage-lenses`; status enum `active|retired` + `merged-into`; NO `total_questions`) | init File 5 (lines 501–513) | Both SKILLs restate hyphenated top-level keys `framework-id`/`framework-category`/`coverage-lenses`/`questions`; per-entry shape matches; both explicitly note "does NOT carry a `total_questions` integer"; merge sets `merged-into` | PASS |
| Question-detail `## History` shape | init File 6 (lines 523–560) | H1 / Purpose / Expectation / optional Deployment hints / History; both routes cite File 6 | PASS |
| Framework-detail spine (H1 / Purpose / Coverage map / Facilitator notes / Consumes / Primary sources) | init File 2 (lines 290–351) | mf-7-2 Element 3 restates all six incl. `## Consumes` (correctly added vs brand donor File 7, which lacked it); mf-7-1 edits Coverage-map + Facilitator-notes only | PASS |
| mf-7-1 category-synthesis five H2 names (Tensions held / Cross-framework patterns / Weight-promotion candidates / Emerging questions / Session citations) — UNANCHORED grep (Element-3 prose, not headings) | init File 4 (lines 447–479) + spec Data Models | All five present in Element 3 (lines 275–279), the Phase-3 validation list (189), and the boundary (352); byte-exact | PASS |
| Cycle-scoped synthesis H1 `# Synthesis: {category} — {subject-id} — {cycle-id}` and path `cycles/{cycle-id}/syntheses/{category}.md` | init File 4 + spec Data Models tree (line 150) | Matches, cycle-id segment added | PASS |
| Six-key appendix order + three provenance prefixes | runner Element 3 + init File 3 | `questions-deployed, lenses-touched, assumption-tags, provenance-citations, session-retrospective-notes, re-entry-markers`; prefixes `foundation-section:`/`discovery-session:`/`brand-artefact:` | PASS |
| Instance grammar `{framework-id}[--{instance-id}]-v{n}.md` (BRACKETED) | runner + spec Data Models (line 149) | mf-7-1 lines 36, 279 carry the bracketed form; instance segment for the two repeatable frameworks, omitted for the fifteen singular | PASS |

**Half 2 — Cross-sibling reconciliation on shared surfaces.** The questions-index / question-detail / framework-detail mutation schemas match between the two siblings (mf-7-2 was authored by reading the landed mf-7-1 per the latest-predecessor-wins clause). The history-entry mandate ("No mutation without a history entry") is present in both (mf-7-1 lines 265, 334; mf-7-2 lines 318, 351). Exactly ONE deliberate difference — the provenance-marker substring:

- mf-7-1 writes `Retrospective session for subject {subject-id}, category {category}, cycle {cycle-id}` into its history entries (lines 228, 242, 248, 256). `rg -F 'deliberate corpus work by user via review-questions'` in mf-7-1 → **0 hits**.
- mf-7-2 writes `deliberate corpus work by user via review-questions` (carried verbatim from donor — correctly NOT re-keyed) — 3 raw occurrences. `rg -Fi 'retrospective session for subject'` in mf-7-2 → **0 hits**.

Disambiguation applied: mf-7-2 line 306 describes the retrospective's marker by *shape* ("a cycle-scoped marker naming the subject, category, and cycle instead") without quoting its string form. Under the appendix's rule this is not even the anticipated Low reword — the retrospective marker string is fully absent, the strongest possible outcome. No cross-contamination. **Appendix B per-surface verdict: PASS on every row; the single sanctioned sibling difference is present and correctly isolated.**

### Appendix C — Contract-Reconciliation & Boundary Audit

**Requirement 10 clause-by-clause:**

| Clause | SKILL location | Verdict |
|--------|----------------|---------|
| `category-retrospective` mirrors brand's human-gated mutation machinery | mf-7-1 Phases 1–3 + Element 2 gate | MET |
| `review-questions` mirrors brand's human-gated mutation machinery | mf-7-2 three operations × four phases + Element 2 | MET |
| WITH the history-entry mandate (both) | mf-7-1 265/334; mf-7-2 318/351 — "No mutation without a history entry" verbatim | MET |

**Requirement 11 conventions:** hyphenated YAML keys (no underscored variants, Appendix A) ✓; `## Boundaries` + `## What This Route Does NOT Do` present in both (mf-7-1 318/338; mf-7-2 330/353) ✓; `.frameworks/`/`.claude/` never written at runtime — both routes' "What This Route Does NOT Do" open with "Does not modify anything under `.claude/` or `.frameworks/`" ✓; verbatim gate sentences in these gated routes ✓ (below). **MET.**

**Requirement 9 (consumption / two-namespace provenance):** mf-7-1's provenance-coverage structure spans foundation-section + discovery-session + brand-artefact (the two-namespace span), and brand artefacts are treated as soft-gate consumption. **MET.**

**Refusal-branch inventory:**
- **mf-7-1 — five branches**, each with reason + recovery command + "No artefact was written." verified per branch: Branch 1 discovery-foundation-absent (lines 44–65), Branch 2 marketing-tree-absent (67–85), Branch 3 subject-not-bootstrapped (87–103), Branch 4 no-active-cycle (105–122), Branch 5 category-has-no-sessions (124–145). Foundation-check-before-tree-check ordering confirmed (Context Loading step 2 before step 3; Pre-init Refusal intro states the precedence explicitly). `rg -F -c "No artefact was written."` = 5. PASS.
- **mf-7-2 — single tree-absent branch** (lines 42–58) with the three required elements (tree-does-not-exist explanation, concrete init + re-invocation recovery, "No artefact was written."), plus the explicit foundation-check-skip statement (Context Loading step 3: "does NOT check for the discovery foundation … skip this step entirely"). PASS.

**Gate audit (replayable, negation-prose-disambiguated — both routes genuinely gated, so positive hits are real gates):**
- mf-7-1: `rg -F 'Wait for user to explicitly approve'` → exactly **3 retrospective-phase gates** (line 163 Phase 1→2, 179 Phase 2→3, 193 close). The Phase 2→3 gate is the human-approval-before-mutation anchor. Anti-collapse discipline stated (lines 149, 322). PASS.
- mf-7-2: same grep → **per-operation gates**, three operations each carrying its four-phase sequence with the Phase 2→3 approval present: Add (83/93/129/137), Update (151/167/189/195), Retire-or-merge (213/227/258/264). The three Phase-2→3 approval gates are lines 93, 167, 227. (Lines 64, 290 are the definitional preamble quoting the canonical form, correctly not counted as operation gates.) PASS.
- Both routes: main-thread, no subagent dispatch ("Runs in the main conversation thread. Does not spawn sub-agents." — mf-7-1 320, mf-7-2 332; single-voice facilitator statements at line 18 of each). PASS.

**mf-7-2 subject-scope audit:** `rg -n 'subjects/'` → 3 hits (338, 349, 363), each read in context, all negation prose naming the scope violation; no `subjects/` read or write target. The subject-agnostic contract is intact — **no Critical**. PASS.

**Asymmetric commit disciplines:** mf-7-1 carries Element 4 (lines 287–300: single commit covering corpus mutations + synthesis, staged narrowly by enumerated paths — never `git add .`/`-A` — validations before commit, hash surfaced at the close gate); the Boundaries section reaffirms "commits its own writes." mf-7-2 carries **no** commit element — matching its donor, whose Phase-3 close runs structural validations only; adding a commit to mf-7-2 would be an unwarranted divergence, and it was correctly not added. **No commit erroneously added to mf-7-2; Element 4 not dropped from mf-7-1.** PASS.

**A3/A7 observations (non-binding, evidence-only).** A3 (one shared corpus per repeatable workshop) is touched — both routes mutate the shared framework-scoped corpus, and mf-7-1's per-question usage profile explicitly sums `times-deployed` across instances for the two repeatable frameworks — but multi-instance corpus stress is Phase 8's behavioural surface. A7 (hard-discovery / soft-brand gate posture) is touched — mf-7-1 hard-refuses on absent foundation (Branch 1) and treats brand artefacts as soft consumption, while mf-7-2 correctly skips the foundation check as subject-agnostic — but the closing evidence is Phase 8's behavioural surface. Both AVL rows correctly remain `Pending`; **no row is recommended to move**, consistent with the phase's expectation. The documentation steps recorded the explicit "no row closes this phase" disposition for A3/A7.

**Contract-and-boundary verdict:** Requirement 10/11/9 fully met; both refusal chains, both gate contracts, the subject-agnostic invariant, the history mandate, and the asymmetric commit disciplines are all correct. No boundary defect.

---

## Recommendation: APPROVE

Both deliverables are faithful, correct adaptations of their brand donors. The defining check of this phase — the adaptation-fidelity audit — passes cleanly: mf-7-1's two re-keyings (assumption-tag inventory over logic-treatment; three-namespace provenance over foundation-only) are genuinely applied and match the spec Data Models; mf-7-2 is a clean vocabulary substitution with its one sanctioned divergence (the verbatim-carried provenance marker) correctly handled and no retrospective-marker cross-contamination. Both gate contracts are intact, both carry the history-entry mandate, mf-7-2 holds the subject-agnostic invariant hard (no Critical `subjects/` leak), and the asymmetric commit disciplines mirror the donors. The independent grep suite (Appendices A–C) reproduces every prescribed check with zero residue, zero portability leakage, zero schema drift, and zero cross-sibling disagreement beyond the one deliberate marker difference. The coordination-note sweep is clean (no open notes registered this phase). No AVL row is expected to move, and none is recommended to. There are no code findings; the only recommendations are two low-priority evaluator/generator prompt-template refinements (Section 3) that would smooth recurring reconciliation friction on future adapted routes.

Phase 7 is sound. Advance the phase boundary.
