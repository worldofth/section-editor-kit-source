# Full-Spec Review: slash-command-dispatch

## Executive Summary

The `slash-command-dispatch` spec lands as a coherent whole. The dispatch surface (Phase 1's two thin `.claude/skills/<fw>/SKILL.md` files) is contract-complete and byte-symmetric except for the documented substitutions; the routing protocol (`.frameworks/README.md` H2 + three load-bearing cross-references) is fully retired without surviving prose residue; and the 87 surface-area consequences across praxis docs, praxis routes, and discovery routes are swept to the namespaced form. The four R-Sec3-* template-catalogue additions promoted by the Phase 3 review-fix are well-grounded by three consecutive sweep tasks and the new `deterministic-dispatch-vs-dynamic-execution` lesson faithfully encodes the spec's framing. The remaining behavioural acceptance criteria (AC1–AC4 / A1, A4, A5) are deferred to the human-decision step's Closure-Phase Sidebar and explicitly named there.

## Changes Overview

| File | Phase | Changes | Assessment |
|------|-------|---------|------------|
| `.claude/skills/praxis/SKILL.md` | 1 | new file (35 lines) | PASS |
| `.claude/skills/discovery/SKILL.md` | 1 | new file (35 lines) | PASS |
| `.frameworks/README.md` | 2 | `## Routing Protocol` H2 deleted, line-3 intro clause trimmed | PASS |
| `.claude/CLAUDE.md` | 2 | line 7 rewritten (slash-command pointer) | PASS |
| `.frameworks/praxis/routes.md` | 2 | line-3 opening paragraph rewritten | PASS |
| `.frameworks/discovery/routes.md` | 2 | line-3 opening paragraph rewritten (lockstep with praxis) | PASS |
| `.frameworks/praxis/docs/*` + `diagrams/orchestrator-control-flow.md` | 3 | 65 bare → namespaced backtick references | PASS |
| `.frameworks/praxis/routes/{generate-diagram,work-next,create-tasks,review-spec}/SKILL.md` | 3 | 9 bare → namespaced references | PASS |
| `.frameworks/discovery/routes/{7 files}/SKILL.md` | 3 | 13 bare → namespaced (three form variants) | PASS |
| `.context/praxis/lessons/deterministic-dispatch-vs-dynamic-execution.md` | 3 | new lesson detail file (five sections) | PASS |
| `.context/praxis/lessons/index.yaml` | 3 | append entry, `total_lessons` 57 → 58 | PASS |
| `.context/praxis/templates/generator/mechanical-sweep.md` | 3-fix | new (R-Sec3-1) | PASS |
| `.context/praxis/templates/evaluator/sweep-verification.md` | 3-fix | new (R-Sec3-2) | PASS |
| `.context/praxis/templates/evaluator/prompt-markdown-only.md` | 3-fix | Phase Po cross-reference (R-Sec3-3) | PASS |
| `.context/praxis/templates/generator/{general,skill-implementation,refactor,mechanical-sweep}.md` | 3-fix | Enumeration Discipline subsection (R-Sec3-4) | PASS |
| `.context/praxis/templates/composition-diagram.md` | 3-fix | registers two new templates as H3 anchors | PASS |
| `.frameworks/discovery/routes/discovery/SKILL.md` | 3-fix | M-1: `/init discovery` → `/discovery init` (line 53) | PASS |
| `.frameworks/praxis/docs/*` + `diagrams/*` | 3-fix | L-1: fenced code-block examples swept to namespaced form | PASS |

## What's Good

- The two dispatch skill files are byte-symmetric except for exactly seven hunks, all classifying as expected substitutions per the documented substitution table (framework name token, route catalogue path, dispatch command form). The cross-source schema parity discipline that scd-1-2's manifest pinned the entire deliverable around held perfectly and still holds at HEAD.
- The dispatch contract (three branches; three anti-inference directives as a contiguous bold block; arg-relay-verbatim discipline; empty-arg fallback; unknown-route fail-fast) is present verbatim in both skill files and is not contradicted by any surviving prose in `.frameworks/` or `.claude/`. The Phase 2 deletion was complete and the Phase 3 sweep reflects the namespaced form consistently in docs.
- Three consecutive single-iteration passes per phase (zero deviations across all nine implementation tasks). The clean run reflects well-scoped task prompts with frozen catalogues, frozen file inventories, lockstep authoring discipline, and per-file grep verification baked in at the prompt layer.
- The accumulated catalogue evolution is grounded in the work: scd-3-2 authored a new lesson during execution; Phase 3 review-fix promoted two sweep-specific templates (`generator/mechanical-sweep.md`, `evaluator/sweep-verification.md`) and codified two cross-cutting disciplines (Phase Po skip-with-rationale anchor; lessons-applied enumeration discipline across four generator templates). All four R-Sec3-* additions are wired into `composition-diagram.md`.
- The component boundary is clean: `.claude/skills/` (host-layer dispatch) does not embed framework-internal logic; `.frameworks/` (framework infrastructure) does not refer to host-layer artefacts beyond the slash-command invocation surface; `.context/praxis/` (praxis tooling) accepts the new lesson and templates without entangling them with the dispatch layer.

---

## Section 1: Code Findings

Issues found across all phases. Categorised by severity, numbered sequentially.

### Critical (C)

None.

### High (H)

None.

### Medium (M)

None.

The phase-3 review's Medium finding (M-1: `/init discovery` residual at `discovery/SKILL.md:53`) was resolved inline during the Phase 3 review-fix; the file at HEAD reads `/discovery init` at line 53, and `rg '/init discovery' .frameworks/discovery/` returns zero hits (Appendix B grep set, run independently). The phase-2 review's Medium observation (M-1: `.frameworks/README.md` mentioned twice in `CLAUDE.md:7`) was an explicit documentation-quality note that the prompt allowed under generator judgement; it remains at HEAD as a stylistic carry-forward rather than a code-correctness issue, and the Phase 2 review's recommendation was "leave as-is". The full-spec review does not re-elevate it.

### Low (L)

None.

The phase-3 review's Low findings (L-1: code-fence examples in praxis docs; L-2: generator handoff wording precision) were both resolved by the Phase 3 review-fix. L-1's fenced bare-form examples are gone from `getting-started.md` and `skills-reference.md` (independent grep at HEAD returns zero in-scope hits). L-2's wording discipline was promoted into four generator templates as the R-Sec3-4 Enumeration Discipline subsection (Appendix B grep #6 returns matches in all four files). Neither residual surfaces at HEAD.

### End-to-End Data Flow Analysis

The dispatch contract flows cleanly through all three phases:

**Phase 1 establishes the contract.** Each skill file's body articulates three branches (Dispatch, Empty Arg, Unknown Route) with the same nine-step shape after substitution. The three anti-inference directives ("Do not preload additional context." / "Do not summarise the route file." / "Do not insert clarifying questions between dispatch and route execution.") appear as a contiguous bold block at the end of the Dispatch branch in both files. The arg-relay-verbatim directive ("Relay any remaining positional arguments verbatim into the route's execution context. Do not parse, validate, or interpret them — per-route argument shapes are the route file's contract.") is byte-identical across both files at step 4 of the Dispatch branch. The empty-arg fallback explicitly forbids inference ("Do not guess based on recent context or session history."). The unknown-route branch explicitly forbids autocomplete ("Do not autocomplete to the closest match. Do not silently fall back to any other route."). Every contract element the spec named is present in both files at HEAD.

**Phase 2 retires the inference layer.** `.frameworks/README.md` at HEAD contains no `## Routing Protocol` H2 and no `four-case` prose; the intro paragraph names the file as "the framework registry" with no protocol vocabulary. `.claude/CLAUDE.md:7` names the slash-command invocation form with no "read it first to understand the routing protocol" instruction. Both `routes.md` files' opening paragraphs name the dispatch skill as the reader rather than cross-referencing `.frameworks/README.md`. The independent residue grep for `'Routing Protocol|routing protocol|pointed here|four-case'` against `.frameworks/` and `.claude/` returns zero hits (Appendix B grep #3).

**Phase 3 sweeps the surface-area consequences.** Praxis docs and diagrams: 65 backtick-anchored bare forms rewritten to `/praxis <route>`; independent grep at HEAD returns zero in-scope hits. Praxis route SKILL.md files: 9 references rewritten across four files; independent grep returns zero in-scope hits. Discovery route SKILL.md files: 13 references rewritten across seven files in three form variants (code-block, unbackticked inline, backticked inline); discriminator-aware grep returns zero in-scope hits.

No break or contradiction between phases. The contract element asserted in Phase 1 is consistent with the absence of inference-layer prose in Phase 2 and the namespaced surface in Phase 3.

### Cross-Phase Consistency

**Lockstep parity holds at HEAD.**

The two skill files (Phase 1 lockstep authoring): an independent `diff` between `.claude/skills/praxis/SKILL.md` and `.claude/skills/discovery/SKILL.md` produces exactly seven hunks, every one of which is an expected substitution per the documented table (framework name token + route catalogue path + dispatch command form). Substitution coverage confirmed: `rg -n praxis .claude/skills/discovery/SKILL.md` returns zero hits and `rg -n discovery .claude/skills/praxis/SKILL.md` returns zero hits.

The two `routes.md` files (Phase 2 lockstep rewrite): the line-3 opening paragraphs reduce to identical text under the documented two-entry substitution table (`praxis ↔ discovery`, `` /praxis <route> ↔ /discovery <route> ``). The line-5 "Route files are lazily loaded" sentence is preserved verbatim in both. Discovery's `## Status` H2 (which praxis does not have) is preserved correctly per the asymmetry-tolerance discipline embedded in scd-2-3's task prompt.

**Namespaced-form consistency across the 87 swept references.** All swept references use the shape `` `/praxis <route>` `` or `` `/discovery <route> [args]` `` matching exactly the form the Phase 1 skill prompts establish. Spot-checked across `getting-started.md`, `troubleshooting.md`, `work-next/SKILL.md`, `review-questions/SKILL.md`, and `synthesise-foundation/SKILL.md`: every namespaced form is identical to the contract.

No drift detected.

### Completeness Check

Spec Requirements compared against implementation:

- Two dispatch skills present at the directory-style `<skill-name>/SKILL.md` path (HEAD landed `.claude/skills/praxis/SKILL.md` and `.claude/skills/discovery/SKILL.md` rather than the flat `.claude/skills/praxis.md` paths the spec/plan named; the divergence is documented in scd-1-1's task-creation handoff and is not a deviation in substance — the skill files exist, contract-complete, with the dispatch contract intact).
- `.frameworks/README.md` `## Routing Protocol` H2 deleted; Framework Registry and Framework-and-Context Convention preserved verbatim (`git diff` against the spec-commit base shows exactly two hunks — intro clause + H2 deletion).
- `.claude/CLAUDE.md:7` rewritten to thin invocation pointer naming `/praxis <route>` and `/discovery <route> [args]`.
- Both `routes.md` opening paragraphs rewritten in lockstep.
- All 87 bare slash-command references swept to namespaced form.
- New `deterministic-dispatch-vs-dynamic-execution` lesson authored with five-section template shape; lesson detail file is 3.8 KB and the index entry is well-formed.

No planned capability was dropped.

**Unplanned additions.** The four R-Sec3-* template-catalogue additions from Phase 3 review-fix were not in the spec's plan; they were promoted by the Phase 3 review based on the three consecutive sweep tasks' shared pattern. Each addition is well-grounded:

- R-Sec3-1 `generator/mechanical-sweep.md`: codifies the discipline used by all three Phase 3 sweep tasks (frozen catalogue + frozen file inventory + per-form sweep procedure + per-file verification + full-tree verification + confounder fallback to handoff). Three tasks across one phase is the minimum-viable codification threshold for a stable pattern; this is the right timing.
- R-Sec3-2 `evaluator/sweep-verification.md`: codifies the Phase Sw shape (pre-sweep grep, post-sweep zero-hit grep, namespaced-form count grep, confounder verification) that all three Phase 3 evaluators substituted into the markdown-only evaluator template. The `rg -c` line-vs-instance caveat from scd-3-2 evaluator's near-false-flag is preserved as a template-level note.
- R-Sec3-3 Phase Po cross-template anchoring: `prompt-markdown-only.md` now carries an explicit "Cross-reference for mechanical-sweep tasks" paragraph in its Phase Po Skip Rationale section pointing at `sweep-verification.md`'s sibling section, so the rationale text holds byte-for-byte across both templates without duplication.
- R-Sec3-4 Enumeration Discipline subsection in four generator templates (`general.md`, `skill-implementation.md`, `refactor.md`, `mechanical-sweep.md`): codifies the discipline that the handoff's "Lessons applied" section MUST enumerate each prescribed lesson by id with concrete application evidence. The Phase 3 review's L-2 finding (two of three Phase 3 generators opening with "No lessons were prescribed" when the array was non-empty) is the seed evidence.

All four additions are well-grounded by Phase 3's work and not feature creep.

### Component Boundary Analysis

The spec touches three artefact trees; the boundary holds:

- `.claude/skills/` (host-layer dispatch). Both new files are dispatch prose. Neither file embeds framework-internal logic — no praxis lesson reads, no discovery corpus mentions, no route-internal arg parsing. Each skill's only path references are to its framework's tree (Phase 1 substitution table), and `rg -n praxis .claude/skills/discovery/SKILL.md` plus `rg -n discovery .claude/skills/praxis/SKILL.md` both return zero hits.
- `.frameworks/` (framework infrastructure). No file in `.frameworks/` references host-layer artefacts beyond naming `/praxis <route>` and `/discovery <route>` as invocation surfaces (the load-bearing surface the dispatch skills own). No `.frameworks/` file references `.claude/skills/praxis/SKILL.md` or `.claude/skills/discovery/SKILL.md` by path — the framework tree stays portable.
- `.context/praxis/` (praxis tooling). The new lesson detail file is content-only (no host-layer or skill-file references). The four R-Sec3-* template additions are template-catalogue artefacts that live entirely in `.context/praxis/templates/`. The lessons index increments `total_lessons` and appends the new entry without modifying existing entries.

No boundary leak detected.

### Previous Review Integration

**Phase 1 review (APPROVE):** No code findings at any severity. The only carry-forward was the deferred behavioural smoke-test for A1, A3, A5 — A3 was advanced to Confirmed in Phase 3 (scd-3-3 documentation step) with substantive Outcome prose citing preserved arg shapes; A1 and A5 remain Pending and are the closure-phase concern. The Phase 1 review's Section 1 Prompt Improvement Recommendations (one-line `rg && rg` directive) was promoted into the broader R-Sec3-2 / Phase Sw codification within the markdown-only evaluator template's evolution.

**Phase 2 review (APPROVE):** One Medium observation (M-1: `.frameworks/README.md` mentioned twice in `CLAUDE.md:7`) was an explicit pattern note, not a fix-required finding. The Phase 2 review's recommendation was "leave as-is and note the pattern for future near-empty-file pointer rewrites". The line stands at HEAD; no full-spec elevation. The Phase 2 review's two Low-priority prompt-tweak candidates (parallel-Bash `rg`-exit-1 directive; wildcard-handoff-path resolution) were folded into the broader Phase 3 review-fix's R-Sec3-2 evaluator template evolution.

**Phase 3 review (APPROVE):** One Medium finding (M-1: `/init discovery` at `discovery/SKILL.md:53`) and two Low findings (L-1: code-fence bare-form examples; L-2: generator wording precision). All three were addressed inline during the Phase 3 review-fix (`scd-3-review` ran with `type: review-fix` per progress session 011). Verification at HEAD:

- M-1: `rg '/init discovery' .frameworks/discovery/` returns zero hits; the file at line 53 reads `/discovery init` inside the refusal-message code block.
- L-1: independent grep for bare-form references inside fenced code blocks under `.frameworks/praxis/docs/` returns zero in-scope hits.
- L-2: Enumeration Discipline subsection present in all four generator templates (Appendix B grep #6 — case-insensitive — confirms; one match in `mechanical-sweep.md` as title-case heading, one match in each of the three retrofitted templates as lowercase inline reference).

Plus the four R-Sec3-* template-catalogue additions, all verified present and wired into `composition-diagram.md` (see Completeness Check above and Appendix B greps #5 / #6 / #7).

Nothing fell through.

#### Dual-Write Retroactive Sweep (§5a)

Walking `tasks/index.yaml`'s `meta.phases` against `reviews/`:

| Phase | meta.phases entry | reviews/ canonical doc | Status |
|-------|-------------------|------------------------|--------|
| 1 | "Author dispatch skills" | `reviews/phase-1-review.md` | PRESENT |
| 2 | "Delete routing protocol" | `reviews/phase-2-review.md` | PRESENT |
| 3 | "Sweep stale slash-command references" | `reviews/phase-3-review.md` | PRESENT |
| 999 | "Final review and admin closure" | this file (`full-spec-review.md`) | this report — not `phase-999-review.md` per the template's closure-phase naming convention |

All canonical phase-review docs exist and are non-empty. Phase 999 produces this file rather than `phase-999-review.md`, which is the correct closure-phase naming pattern per the template. No missing canonical doc; no High finding.

### Spec Fidelity

Every implementation task's handoff reported "Deviations: None". Cross-phase aggregation surfaces no drift between Phase 2's decisions and Phase 3's sweep — the namespaced form the Phase 1 skill prompts established (`/praxis <route>` and `/discovery <route> [args]`) is the form Phase 2's rewrites name in CLAUDE.md and both `routes.md` opening paragraphs and the form Phase 3 sweeps the 87 surface-area references into.

The one substantive divergence between spec/plan wording and implementation reality is the directory-style skill path (`.claude/skills/praxis/SKILL.md` rather than the spec/plan's `.claude/skills/praxis.md`). The divergence was explicitly documented in scd-1-1's task-creation handoff at authoring time and carries forward without ambiguity — the skill files exist at the directory paths, the spec/plan's wording is authoring-time framing, and the dispatch contract is intact. The Phase 999 review-fix promoted into this review's prompt (F1) names the divergence inline so the reviewer reads spec/plan's flat-path wording correctly. No spec-fidelity finding.

### Process Observations

#### Systemic Friction Points

Aggregating across the eleven tasks' process-reflection files surfaces three friction patterns that recurred across phases, each of which was addressed by the Phase 3 review-fix or by template evolution earlier in the spec:

- **`rg` exit-code-1 collapses parallel/chained Bash calls.** Phase 1 surfaced this at scd-1-2's evaluator (with `&&` chaining). Phase 2 surfaced the same root cause at scd-2-3's evaluator (with parallel Bash). Phase 3 surfaced the `rg -c` line-vs-instance variant at scd-3-2's evaluator. All three manifestations share the same shape: `rg` returns exit 1 on zero matches, which is the expected outcome for absence-checks, but the shell treats it as a failure. The unified advice is now codified inside `evaluator/sweep-verification.md` (R-Sec3-2). The phase-1 and phase-2 review prompts both flagged this as a Low-priority Prompt Improvement candidate; the Phase 3 review-fix promoted it.
- **Wildcard-path handoff references force a Glob round-trip.** Phase 2's scd-2-2 generator flagged `context-references.md` citing predecessor handoffs by wildcard rather than concrete filename. This pattern was a Low-priority Phase 2 review observation; it did not recur in Phase 3 (Phase 3 task prompts cited concrete filenames directly).
- **Handoff "Lessons applied" wording precision.** Two of three Phase 3 generators (scd-3-1 and scd-3-2) opened their handoff's Lessons Applied section with "No lessons were prescribed" when the `lessons` array was non-empty. Phase 1 generators (scd-1-1, scd-1-2) and Phase 2 generators (scd-2-1, scd-2-2, scd-2-3) wrote substantive lesson-application narratives, so this is a Phase-3-specific friction. The Phase 3 review surfaced it as L-2 and the review-fix promoted the R-Sec3-4 Enumeration Discipline subsection into four generator templates.

#### Phase-over-Phase Improvement

Friction-item count per task generally trends down across phases. Phase 1's scd-1-1 generator flagged a "two parallel context-read batches" cost from `context-references.md` indirection (workable, not a finding). Phase 2's scd-2-3 evaluator flagged the parallel-Bash `rg`-exit-1 pattern (one-time, captured in the template). Phase 3's friction items were caught by the per-file re-verify discipline (line-281 multi-occurrence in scd-3-2; `/init discovery` in scd-3-3's out-of-scope file) and surfaced via handoff disclosure rather than absorbed silently. The frictions Phase 3 surfaced were sweep-specific and now have dedicated template coverage (`generator/mechanical-sweep.md`, `evaluator/sweep-verification.md`).

#### Step-Specific Patterns

Generator reflections clustered around context-loading friction (wildcard handoff paths, two-hop `context-references.md` indirection) and edit-call multiplicity (scd-3-1's 18 Edit calls across 11 distinct route-name section headings). Evaluator reflections clustered around `rg`-semantics ambiguities (exit-code-1 absence-check; `-c` line-vs-instance count). Documentation reflections were uniformly short (most under 1 KB) and reported no friction — the documentation pipeline is mature.

#### Prompt Improvement Recommendations

All Phase-2-flagged and Phase-3-flagged prompt-tweak candidates were folded into the Phase 3 review-fix's four R-Sec3-* template additions. No outstanding prompt-tweak candidate emerges from cross-phase aggregation that the existing templates do not now cover.

---

## Section 2: Lesson Recommendations

Assessment of lesson prescription and application across the full spec, plus specific recommendations.

### Prescribed vs Applied Analysis

Seven lessons across nine implementation tasks, plus the new lesson authored by scd-3-2:

- **`conversational-vs-autonomous` (weight 4)** — prescribed for scd-1-1 and scd-1-2. Both skill files contain zero `Task` tool references and zero "dispatch a subagent" prose; the body is direct prompt content with three behavioural branches. The dispatch skills' "do not spawn sub-agents" stance is the lesson's literal embodiment. Code-confirmed in both files.
- **`handoff-runtime-read` (weight 5)** — prescribed for scd-1-2. scd-1-2's generator runtime-read scd-1-1's `handoffs/generator-result-1.md` AND the live `.claude/skills/praxis/SKILL.md` before drafting. The independent diff at HEAD (Appendix B grep #4 of phase-1-review) confirms the two skill files are byte-symmetric except for the seven expected substitutions. Code-confirmed.
- **`refactors-replace` (weight 4)** — prescribed for scd-2-1 and scd-2-2. `.frameworks/README.md` post-edit shows no deprecated marker, no "previously..." prose, no commented-out copy of the deleted four-case logic. `.claude/CLAUDE.md:7` post-edit reads forward-facing with no transitional vocabulary. Independent grep at HEAD for `'previously|used to|superseded|four-case|routing protocol'` against `.frameworks/README.md` and `.claude/CLAUDE.md` returns zero hits. Code-confirmed.
- **`cross-source-schema-parity` (weight 5)** — prescribed for scd-2-3. The two `routes.md` opening paragraphs reduce to identical text under the documented substitution table. Independent diff at HEAD (in the Phase 2 review's Appendix B, re-verified independently for this report) confirms exactly one differing line per file with both differences classifying as expected substitutions. Code-confirmed.
- **`cross-spec-test-helper-duplication-silent-drift` (weight 4)** — prescribed for all three Phase 3 sweep tasks. Each task's evaluator independently re-ran the sweep verification grep (per Phase 3's Appendix A); the discipline's load-bearing signal is the layer-3 grep, not the layer-1 directive. Independent grep at HEAD (this review's Appendix B greps #1, #2) returns zero in-scope hits — the layer-3 verification still holds. Code-confirmed.
- **`three-layered-portability-discipline` (weight 3)** — prescribed for scd-3-1. All three layers fired — the generator's directive (layer 1, including the `/review` confounder note), the static context's route-catalogue + sweep-targets snapshot (layer 2), the evaluator's confirmatory bare-form grep (layer 3). The confounder at `orchestrator-control-flow.md:174` was caught by Layer 1, surfaced via handoff, and independently confirmed by the evaluator. Code-confirmed.
- **`deterministic-dispatch-vs-dynamic-execution` (weight 3, NEW)** — authored by scd-3-2. The lesson detail file at HEAD opens with the canonical one-liner ("Slash-command dispatch is deterministic; route execution is dynamic.") sourced verbatim from `spec.md`'s Lesson Recommendations section. The Origin story names the `slash-command-dispatch` spec id explicitly and references all three phases. The When-it-applies section has four substantive bullets; the Counter-examples section has three substantive bullets, including a nuanced third bullet ("Workflows where the dispatch layer is also doing substantive work...") guarding against over-application. The Validation section justifies weight 3 by citing the meta-realisation's recurrence across praxis and discovery framework infrastructure. The lesson body content faithfully conveys the spec's dispatch-vs-execution framing. Index entry well-formed (id, weight 3, category platform, summary populated, file pointer), `total_lessons` incremented 57 → 58. Lesson quality confirmed.

### Suggested Actions

**No new lessons recommended.** The new `deterministic-dispatch-vs-dynamic-execution` lesson was authored mid-spec by scd-3-2 and is the canonical codification of the spec's conceptual deliverable; re-recommending it would be redundant. The Phase 3 review's "potential follow-on observation" about scope-exclusion-rationale-completeness (M-1's broader pattern — out-of-scope exclusion rationale that does not enumerate ALL out-of-scope content in the file) remains a one-observation pattern and is not yet enough to warrant a lesson.

The six other prescribed lessons all held in practice across their prescribed tasks. No sharpening is suggested for any of them based on full-spec evidence — each fired as intended.

---

## Section 3: Template Catalogue Recommendations

Assessment of task design quality across all phases and template-catalogue evolution.

### Task Design Assessment

#### Per-Task Analysis

Eleven tasks with `task-creation-result.md` handoffs. Per-task assessment:

- **scd-1-1** (Phase 1, dispatch-skill authoring): Prompt produced exactly what the task-creation handoff intended — three-branch shape, three anti-inference directives, arg-relay discipline. Single iteration, zero deviations. `generator/skill-implementation.md` was the right pattern; `evaluator/prompt-markdown-only.md` was the right evaluator. Validations array empty (correct — markdown deliverable).
- **scd-1-2** (Phase 1, sibling skill authoring with parity discipline): Generator produced byte-symmetric output with scd-1-1's deliverable except for the documented substitutions. Predecessor-output runtime-read sub-section enabled; the cross-source-schema-parity three-layer discipline embedded. Single iteration, zero deviations.
- **scd-1-review** (Phase 1 review): Phase-review pipeline produced the canonical APPROVE verdict with substantive Appendix A (behavioural smoke-test design) and Appendix B (cross-source parity re-audit). No code findings at any severity. No template-catalogue evolution candidates surfaced.
- **scd-2-1** (Phase 2, H2 deletion + intro clause trim): Generator used the full deleted-section text as the `old_string` anchor — a useful pattern for surgical large-block deletions. Two clean hunks (intro clause + H2 deletion). Refactors-replace discipline held — no deprecated marker, no "previously" prose. Single iteration.
- **scd-2-2** (Phase 2, sentence rewrite): Coherent single-line rewrite satisfying all constraints (refactors-replace, line-count guardrail, slash-command invocation form, surviving sections untouched). One minor M-1 observation (`.frameworks/README.md` mentioned twice) explicitly anticipated by the task-creation handoff as acceptable generator judgement. Single iteration.
- **scd-2-3** (Phase 2, lockstep `routes.md` rewrite): Cross-source-schema-parity discipline held with zero drift. The Substitution Table Enumerated handoff-shape requirement landed cleanly. Sections-NOT-To-TOUCH correctly protected discovery's `## Status` H2. Single iteration.
- **scd-2-review** (Phase 2 review): Phase-review pipeline produced APPROVE with one Medium observation (M-1) explicitly classified as pattern observation rather than fix-required.
- **scd-3-1** (Phase 3, praxis docs/diagrams sweep): Mechanical sweep adapted `skill-implementation.md` to the sweep-discipline shape with three-layered-portability fire. 65 backtick-anchored rewrites across five files; one `/review` confounder caught and surfaced via handoff. Single iteration.
- **scd-3-2** (Phase 3, praxis routes sweep + new lesson): Two coupled deliverables in one task; both landed. Per-file re-verify caught the line-281 multi-occurrence surprise. Lesson opens with canonical one-liner verbatim from the spec. `total_lessons` incremented 57 → 58. Single iteration.
- **scd-3-3** (Phase 3, discovery refusal-message sweep): Three form variants swept correctly. Discriminator `(^|[^/a-z])` correctly excluded path tokens. `/init` parenthetical appositives correctly left unchanged. `/init discovery` out-of-scope residual surfaced via handoff (later resolved inline by Phase 3 review-fix). Single iteration.
- **scd-3-review** (Phase 3 review with review-fix): Surfaced one Medium (M-1 `/init discovery`) and two Lows (L-1 code-fence examples, L-2 generator wording precision) plus four R-Sec3-* template-catalogue additions. The `type: review-fix` execution path applied all findings inline rather than spawning a remedial task. The Phase 3 review's recommendation summary explicitly cites "the pattern is now mature enough to warrant template codification" — this is the load-bearing trigger for R-Sec3-1 and R-Sec3-2.

All eleven tasks had well-scoped prompts with clear deliverable shape, clear deviation budgets, and (where applicable) Sections-To-TOUCH / Sections-NOT-To-TOUCH discipline. No prompt produced a misdirected or scope-bloated outcome.

#### Cross-Phase Task Design Patterns

Prompt quality is uniformly high across phases. Task-creation handoffs from earlier phases were useful to later phases — scd-1-2's manifest cites scd-1-1's deliverable as runtime-read input; scd-2-3's evaluator runs `diff` against scd-1-2's parity discipline pattern; the Phase 3 mechanical-sweep adaptation of `skill-implementation.md` is the same general adaptation shape that scd-2-1 applied for the H2-deletion task. The `create-next-task` review gate caught nothing severe (all eleven tasks passed first iteration), but the gate's existence is itself the load-bearing protection — the F1 and F2 review-fix findings recorded on `scd-review-full`'s task-creation handoff (this review's own task-creation step) are evidence the gate fires on Phase 999 tasks too. Both F1 (skill-path divergence inline note) and F2 (case-insensitive grep flag) were caught before this review subagent ran, sparing the reviewer false-flags.

The promotion timing for `generator/mechanical-sweep.md` and `evaluator/sweep-verification.md` was right: Phase 3 produced three consecutive sweep tasks adapting `skill-implementation.md` to the same general shape, with each task's manifest customisation list nearly identical. Three is the minimum-viable threshold for codification (a single instance is too narrow; two is suggestive but easily idiosyncratic; three across one phase is a stable pattern). Phase 1's two tasks (skill authoring, lockstep parity) did not have an equivalent earlier-promotion opportunity because the parity discipline was already captured by `cross-source-schema-parity` as a lesson rather than as a template.

### Manifest Summary

| Task | Phase | Base Pipeline | Customisations | Template Deviations |
|------|-------|--------------|----------------|---------------------|
| scd-1-1 | 1 | templates/base/standard-pipeline.yaml | 5 (markdown-only evaluator; Phase Po skip with documented rationale; A1-mitigation directive verbatim; wd placeholder substituted; generator/context-references.md added) | None — pipeline structure followed verbatim |
| scd-1-2 | 1 | templates/base/standard-pipeline.yaml | 7 (markdown-only evaluator; Phase Po skip; predecessor-output runtime-read enabled; cross-source-schema-parity three-layer discipline embedded; Phase Q cross-source diff sub-check; wd placeholder; context-references.md added) | None |
| scd-1-review | 1 | templates/base/review-pipeline.yaml | N (4 customisations recorded in manifest) | None |
| scd-2-1 | 2 | templates/base/standard-pipeline.yaml | 6 (skill-implementation adapted to delete-and-rewrite shape with Sections-To-TOUCH/NOT-To-TOUCH discipline; markdown-only evaluator; Phase Po skip; refactors-replace lesson embedded; wd placeholder; context-references.md added) | None |
| scd-2-2 | 2 | templates/base/standard-pipeline.yaml | 7 (skill-implementation adapted to sentence-rewrite shape; markdown-only evaluator; Phase Po skip; refactors-replace lesson embedded; CLAUDE.md line-count guardrail added; wd placeholder; context-references.md added) | None |
| scd-2-3 | 2 | templates/base/standard-pipeline.yaml | 8 (skill-implementation combining praxis-route-update flavour with cross-source-schema-parity discipline; markdown-only evaluator with Phase P upgraded to cross-source byte-symmetric parity; Phase Po skip; cross-source-schema-parity lesson embedded with three-layer defence; handoff-shape requirement for Substitution Table Enumerated subsection; wd placeholder; context-references.md added) | None |
| scd-2-review | 2 | templates/base/review-pipeline.yaml | N (4 customisations recorded in manifest) | None |
| scd-3-1 | 3 | templates/base/standard-pipeline.yaml | 5 (generator/skill-implementation adapted for sweep discipline with frozen catalogue + frozen file inventory; markdown-only evaluator with Phase Po skip + Phase Sw added; documentation standard variant; route-catalogue static context; sweep-targets static context) | None |
| scd-3-2 | 3 | templates/base/standard-pipeline.yaml | 5 (same as scd-3-1 plus Phase L Lesson Verification added to evaluator and lesson-body.md added to generator static context; commit-type override docs → chore) | None |
| scd-3-3 | 3 | templates/base/standard-pipeline.yaml | 5 (same as scd-3-1 with form-discrimination heavier in generator prompt; discriminator-aware grep `(^|[^/a-z])` in both generator and evaluator) | None |
| scd-3-review | 3 | templates/base/review-pipeline.yaml | N (review + review-fix execution path; type: review-fix in progress index session-011 reflects the inline-fix-with-template-catalogue-additions default) | None |

### Cross-Phase Template Usage

- **`generator/skill-implementation.md`** — used in all eight implementation tasks across all three phases. The Phase 1 tasks used it as the canonical skill-authoring template; the Phase 2 tasks adapted it to markdown-edit tasks; the Phase 3 tasks adapted it to mechanical-sweep tasks. The shared base template held across all three adaptation patterns; the divergences are captured in each task's manifest customisations list.
- **`evaluator/prompt-markdown-only.md`** — used in all eight implementation tasks. The markdown-only variant was the right pick across all three phases because the deliverables are markdown-only across the full spec. The Phase Po skip-with-rationale pattern repeated nine times in row (per scd-3-1 task-creation's "nine consecutive audit-route precedents" count); the R-Sec3-3 codification of the Phase Po cross-template anchoring at this point is mature.
- **`review/phase-review.md`** — used in scd-1-review, scd-2-review, scd-3-review. Each phase review produced a substantive Appendix A and Appendix B as the closure-phase analyses; the three-section spine (Section 1 / 2 / 3) held in all three.
- **`documentation/standard.md`** — used in all eight implementation tasks for documentation step. No friction reported in any documentation step across the spec.
- **`documentation/review.md`** — used in all three phase-review tasks and this scd-review-full task.
- **`review/full-spec-review.md`** — used in this scd-review-full task only. First use in the spec; the prompt adaptation (with closure-phase appendices and Closure-Phase Sidebar) followed the canonical template's spine.

### Customisation Frequency

Customisations that appeared in 3+ implementation tasks:

- **`wd placeholder substituted with literal /data/projects/wp-component-editor/`** — every implementation task (8/8). This is universal; promotion to a default pipeline behaviour (template auto-substitutes from the task author's working directory) would be a global improvement but is broader than this spec.
- **`generator/context-references.md` added`** — every implementation task (8/8). Same universality; same promotion candidate as the `wd` placeholder.
- **Phase Po skipped with documented rationale** — every implementation task (8/8). The R-Sec3-3 cross-template anchoring already codifies the skip rationale section's five required elements; the codification is the right shape.
- **Markdown-only evaluator** — every implementation task (8/8). The selection is the right one for this spec; not a customisation to promote, because the markdown-only variant exists precisely because the standard `evaluator/prompt.md` has compile/test gates that don't apply to markdown deliverables.
- **Lessons-applied enumeration discipline** — Phase 3 review-fix already promoted this into four generator templates via R-Sec3-4. Verified at Appendix B grep #6.

No other customisation appeared in 3+ tasks that the Phase 3 review-fix has not already promoted.

### Composition Diagram Accuracy

`composition-diagram.md`'s selection criteria routed task authors to the right templates across all three phases. `generator/skill-implementation.md` was the right pick for the dispatch-skill authoring tasks (Phase 1) and the markdown-edit tasks (Phase 2 and Phase 3). The post-spec hindsight that `generator/mechanical-sweep.md` would have been ideal for Phase 3 sweep tasks is a TIMING observation, not a misselection — the template did not exist when scd-3-1 was authored. The Phase 3 review-fix's R-Sec3-1 registers it as a first-class H3 anchor in `composition-diagram.md` (`### \`generator/mechanical-sweep.md\``); the diagram now routes future sweep tasks correctly without re-deriving the adaptation. Same for R-Sec3-2's `evaluator/sweep-verification.md`.

### Specific Recommendations

**None — Phase 3 review-fix's four R-Sec3-* additions have already closed the catalogue-evolution gaps surfaced by this spec.**

The cross-phase aggregation surfaces no additional template-catalogue evolution candidate beyond what the Phase 3 review-fix has already promoted. The `wd` placeholder and `context-references.md` universalities are broader than this spec's scope to codify; both are existing patterns rather than this-spec-surfaced opportunities.

---

## Closure-Phase Analyses

### Appendix A — Acceptance Criteria Closure Walk

Walking the spec's eight acceptance criteria from `spec.md` § Acceptance Criteria:

| # | Criterion (paraphrased) | Status | Evidence |
|---|-------------------------|--------|----------|
| AC1 | Fresh session can invoke `/praxis create-spec` and the create-spec route's Phase 1 dialogue starts without inference-layer interference | DEFERRED-TO-BEHAVIOURAL | A1 in Assumption Log; depends on fresh-session smoke-test (human-decision Closure-Phase Sidebar) |
| AC2 | Fresh session can invoke `/discovery discovery wp-component-editor` and the discovery orchestrator runs against that subject | DEFERRED-TO-BEHAVIOURAL | A1 in Assumption Log; same fresh-session smoke-test |
| AC3 | `/praxis` and `/discovery` invoked with no args list their framework's routes and ask which to run | DEFERRED-TO-BEHAVIOURAL | A5 in Assumption Log; same fresh-session smoke-test |
| AC4 | `/praxis fubar` and `/discovery fubar` fail fast with the route catalogue | DEFERRED-TO-BEHAVIOURAL | A5 in Assumption Log; same fresh-session smoke-test |
| AC5 | `.frameworks/README.md` contains no `## Routing Protocol` section; Framework Registry and Convention preserved | MET | Independent grep at HEAD: `rg -n 'Routing Protocol' .frameworks/README.md` returns zero hits; `rg -n '^## Framework Registry' .frameworks/README.md` returns one hit at line 5; `rg -n '^## Framework and Context Convention' .frameworks/README.md` returns one hit at line 21. File is 25 lines total (per `wc -l`); structure preserved. |
| AC6 | `.claude/CLAUDE.md` line 7 rewritten to thin invocation pointer with no "read it first to understand the routing protocol" prose | MET | Line 7 at HEAD reads "Praxis and any other frameworks configured for this project are indexed in `.frameworks/README.md`. Invoke a framework via `/praxis <route>` or `/discovery <route> [args]`; the available frameworks are listed in `.frameworks/README.md`." `rg -n 'routing protocol' .claude/CLAUDE.md` returns zero hits. `rg -n '/praxis' .claude/CLAUDE.md` returns one hit at line 7. File is 20 lines total. |
| AC7 | `.frameworks/praxis/routes.md` and `.frameworks/discovery/routes.md` opening paragraphs rewritten to remove "pointed here" cross-references | MET | Independent diff between line 3 of both files (re-verified): exactly one differing line per file under the documented substitution table. `rg -n 'pointed here' .frameworks/` returns zero hits. `rg -n 'Route files are lazily loaded' .frameworks/` returns exactly two hits (one per framework, both at line 5). |
| AC8 | `rg` sweep across praxis and discovery route names returns zero bare-form references inside `.frameworks/`; namespaced forms are the only survivors | MET (modulo documented out-of-scope categories) | Appendix B greps #1 and #2 return zero in-scope hits. Out-of-scope categories (route catalogue self-references in `routes.md`, path tokens excluded by the `(^|[^/a-z])` discriminator, `/init` parenthetical descriptive prose in discovery) are documented in the Phase 3 review's Appendix A and confirmed correctly left unchanged. The M-1 follow-on (`/init discovery`) was resolved inline; `rg '/init discovery' .frameworks/` returns zero hits at HEAD. |

The behavioural acceptance criteria (AC1–AC4) require a fresh Claude Code session and remain DEFERRED-TO-BEHAVIOURAL. The human-decision step's Closure-Phase Sidebar provides three resolution paths:

- **(a) Run-it-now**: Exit this Claude session, open a fresh session, invoke each of the five named tests (`/praxis create-spec`, `/discovery discovery wp-component-editor`, `/praxis`, `/discovery`, `/praxis fubar`, plus optional `/discovery fubar`), record outcomes. On pass: advance A1/A4/A5 to Confirmed at the documentation step; AC1–AC4 transition to MET.
- **(b) Waive with explicit rationale**: Record the waiver rationale in the human-decision handoff. The documentation step's Step 4a sets A1/A4/A5 to Refined with the waiver text as Outcome. AC1–AC4 transition to documented-waived-with-rationale.
- **(c) BLOCK on verification**: Refuse to advance until path (a) is exercised. A1/A4/A5 remain Pending; AC1–AC4 remain DEFERRED. Spec does not close.

The human-decision step MUST resolve the sidebar before A1/A4/A5 can be updated. The documentation step's Step 4a is the structural backstop — a silently-skipped sidebar would surface as "Pending after closure-phase" in the audit, which is itself a regression-check signal.

**This review does NOT silently approve with AC1–AC4 unresolved.** The deferred behavioural verification is the explicit gate; the recommendation below is conditional on the Closure-Phase Sidebar resolution.

### Appendix B — Cross-Phase Sweep Residue & Lesson/Template Sync

Independent residue verification across the full spec surface. Each grep was run during this review session, separate from the per-phase evaluators' runs and the Phase 3 review's Appendix A.

**1. Praxis bare-form sweep** (Phase 3 scope):

```
$ cd /data/projects/wp-component-editor/ && rg -n '`/(create-spec|create-plan|create-tasks|create-next-task|work-next|run-e2e|audit|manage-tasks|manage-progress|review-progress|compact-lessons|pause|review-spec|generate-diagram|mermaid-diagram|init)`' .frameworks/praxis/docs/ .frameworks/praxis/diagrams/ .frameworks/praxis/routes/
(no output; rg exit 1)
```

Zero in-scope hits. PASS.

**2. Discovery bare-form sweep** (Phase 3 scope):

```
$ cd /data/projects/wp-component-editor/ && rg -n '(^|[^/a-z])/(discovery-identity|discovery-positioning|discovery-audience|discovery-messaging|category-retrospective|review-questions|synthesise-foundation)\b' .frameworks/discovery/routes/
(no output; rg exit 1)
```

Zero in-scope hits. PASS.

**3. Routing protocol prose residue** (Phase 2 scope):

```
$ cd /data/projects/wp-component-editor/ && rg -n 'Routing Protocol|routing protocol|pointed here|four-case' .frameworks/ .claude/
(no output; rg exit 1)
```

Zero hits across `.frameworks/` and `.claude/` (including `.frameworks/README.md`, `.claude/CLAUDE.md`, both `routes.md`). PASS.

**4. Lesson sync verification**:

```
$ cd /data/projects/wp-component-editor/ && rg -n '^total_lessons: 58$' .context/praxis/lessons/index.yaml
1:total_lessons: 58

$ cd /data/projects/wp-component-editor/ && rg -n 'id: deterministic-dispatch-vs-dynamic-execution' .context/praxis/lessons/index.yaml
354:  - id: deterministic-dispatch-vs-dynamic-execution

$ cd /data/projects/wp-component-editor/ && ls -la .context/praxis/lessons/deterministic-dispatch-vs-dynamic-execution.md
-rw-r--r-- 3.8k /data/projects/wp-component-editor/.context/praxis/lessons/deterministic-dispatch-vs-dynamic-execution.md
```

All three pass: `total_lessons: 58` (matches expected 57+1); one index entry match; lesson detail file present, 3.8 KB, non-empty. PASS.

**5. Template catalogue sync verification** (Phase 3 review-fix additions):

```
$ cd /data/projects/wp-component-editor/ && ls -la .context/praxis/templates/generator/mechanical-sweep.md .context/praxis/templates/evaluator/sweep-verification.md
-rw-r--r-- 14k /data/projects/wp-component-editor/.context/praxis/templates/generator/mechanical-sweep.md
-rw-r--r-- 16k /data/projects/wp-component-editor/.context/praxis/templates/evaluator/sweep-verification.md

$ cd /data/projects/wp-component-editor/ && rg -n '^### .generator/mechanical-sweep' .context/praxis/templates/composition-diagram.md
657:### `generator/mechanical-sweep.md`

$ cd /data/projects/wp-component-editor/ && rg -n '^### .evaluator/sweep-verification' .context/praxis/templates/composition-diagram.md
777:### `evaluator/sweep-verification.md`
```

Both templates present (14 KB / 16 KB respectively, non-trivial bodies). Both registered as H3 anchors in `composition-diagram.md` at lines 657 and 777. PASS.

**6. Enumeration discipline verification** (R-Sec3-4, case-insensitive per the codified convention):

```
$ cd /data/projects/wp-component-editor/ && rg -i -n 'enumeration discipline' .context/praxis/templates/generator/general.md .context/praxis/templates/generator/skill-implementation.md .context/praxis/templates/generator/refactor.md .context/praxis/templates/generator/mechanical-sweep.md
.context/praxis/templates/generator/mechanical-sweep.md:98:## Lessons Applied — Enumeration Discipline
.context/praxis/templates/generator/mechanical-sweep.md:133:8. **Lessons applied** — for each lesson in the task's `lessons` array (enumerated by id), describe how it was applied in this task's execution. Follow the enumeration discipline above.
.context/praxis/templates/generator/refactor.md:143:   **Enumeration discipline.** ...
.context/praxis/templates/generator/skill-implementation.md:280:   **Enumeration discipline.** ...
.context/praxis/templates/generator/general.md:150:   **Enumeration discipline.** ...
```

At least one match per file across all four (`mechanical-sweep.md` carries two — the H2 heading and an internal reference). Title-case in `mechanical-sweep.md` plus lowercase in the three retrofitted templates; both forms are correct per the codified convention. PASS.

**7. Phase Po cross-template anchoring** (R-Sec3-3):

```
$ cd /data/projects/wp-component-editor/ && rg -n 'sweep-verification' .context/praxis/templates/evaluator/prompt-markdown-only.md
197:**Cross-reference for mechanical-sweep tasks.** When the task uses `evaluator/sweep-verification.md` ...
```

One match (the cross-reference paragraph at the end of the Phase Po Skip Rationale section). PASS.

All seven greps pass. No unexpected hits.

---

## Recommendation: APPROVE (conditional on Closure-Phase Sidebar resolution)

The spec is coherent and complete. The acceptance criteria for the structural surface (AC5–AC8) are MET with concrete grep + read evidence. The behavioural acceptance criteria (AC1–AC4) are DEFERRED-TO-BEHAVIOURAL and explicitly named for the human-decision step's Closure-Phase Sidebar, which carries three resolution paths (run-it-now, waive with rationale, BLOCK on verification). Cross-phase consistency holds: the two skill files are byte-symmetric except for documented substitutions; the routing-protocol prose is fully retired; the 87 surface-area references conform to the namespaced form the dispatch skills establish. The four R-Sec3-* template-catalogue additions promoted by the Phase 3 review-fix are well-grounded by three consecutive sweep tasks across one phase — the minimum-viable codification threshold — and all four are wired into `composition-diagram.md`. The new `deterministic-dispatch-vs-dynamic-execution` lesson is well-formed, faithfully encodes the spec's framing, and is registered in `lessons/index.yaml` with `total_lessons` correctly incremented.

The recommendation is **APPROVE subject to fresh-session smoke-test passing per the Closure-Phase Sidebar**. The sidebar resolves the conditional. If the sidebar takes path (a) and the smoke-test passes, advance A1/A4/A5 to Confirmed and treat AC1–AC4 as MET. If path (b), waive with rationale and document. If path (c), the spec does not close — but no evidence in this review's surface analysis suggests path (c) is necessary. The structural foundation for path (a) success is in place.

No code findings at Critical, High, Medium, or Low. No new lessons recommended. No template-catalogue evolution candidates beyond what the Phase 3 review-fix has already promoted. The spec is ready for closure pending the Closure-Phase Sidebar resolution.
