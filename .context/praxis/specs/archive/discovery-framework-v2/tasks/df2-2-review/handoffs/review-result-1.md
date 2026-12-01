# Code Review: discovery-framework-v2 - Phase 2: Rewrite discovery orchestrator SKILL

## Summary

Phase 2 of the discovery-framework-v2 spec rewrites the v1 `discovery` orchestrator SKILL at `.frameworks/discovery/routes/discovery/SKILL.md` in place, collapsing the v1 three-phase gated five-option flow into the praxis `work-next` analogue — load cheap context once, surface state-summary plus content-surface excerpt plus single suggested-next-framework in one response, dispatch on explicit user acceptance, no acknowledge-gate between summary and suggestion. The Per-Option Surfacing Notes H2 is deleted; the Three-Element Contract is reshaped (Lazy-Walk Suggestion Priority / Acceptance and Deviation Handling / Between-Framework Handoff); the dispatch target switches from the four soon-to-be-deleted category SKILLs to the unified `discovery-framework` SKILL from Phase 1; a registry-shape validator with refuse-on-malformed semantics is introduced; the content-surface extraction reads exactly one most-recently-modified artefact's top prose paragraph.

The phase contains two tasks: `df2-2-1` (the rewrite task — passed after one iteration cycle resolved a single qualitative finding around the per-category guidance file read) and `df2-2-review` (this review). The deliverable lands at 161 lines (65 insertions / 80 deletions against the v1 file), within scope for a faithful structural collapse. Both prescribed lessons (`conversational-vs-autonomous`, `deterministic-dispatch-vs-dynamic-execution`) are realised structurally in load-bearing prose, not merely tagged. The slash-command dispatch surface remains untouched; `git diff` against the dispatch skill returns empty output.

The single iter-1 finding (the per-category guidance file read absent from Element 1 step 3 and the Lazy-Walk Suggestion Flow's Single-response surfacing paragraph) was a spec-omission slip — the spec's Requirements section names the conditional read but the generator prompt's Step 3 required-structure list did not echo it. The iter-2 fix added the conditional read at Element 1 step 3 and threaded it through Boundaries and What This Route Does NOT Do to keep the bounded read-scope description consistent.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| .frameworks/discovery/routes/discovery/SKILL.md | +65/-80 (in-place rewrite) | PASS |

The diff is a single-file rewrite. The Phase 2 scope did not require any edit to `.context/praxis/specs/discovery-framework-v2/spec.md`; the documentation step's spec audit confirmed `git diff -- spec.md` returned empty. Task index updates (status transitions, next_task pointer) and progress index updates (session-003 appended) are bookkeeping rather than code. The slash-command dispatch surface at `.claude/skills/discovery/SKILL.md` (also referenced in spec/prompt prose as `.claude/skills/discovery.md`) is unchanged.

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | markdown-only deliverable |
| Lint | N/A | markdown-only deliverable |
| Tests | N/A | markdown-only deliverable |
| Build | N/A | markdown-only deliverable |

The `.context/praxis/config/commands.json` validation commands target TypeScript and PHP source code; none apply to praxis-framework markdown infrastructure. The `validations: []` array on `df2-2-1` is the correct shape per the project rule "Markdown-only tasks have empty validations arrays — the evaluator template handles markdown structural review internally". The evaluator's markdown-only variant (`evaluator/prompt-markdown-only.md`) handled structural review internally via Phase S (9 sub-checks), Phase P (4 sub-checks), and Phase Q (12 sub-checks plus a Lesson Alignment Verification block).

## What's Good

The collapse from phase-gated to suggestion-driven is faithful at both structural and pattern levels. The H2 spine is exactly the seven required headings in the required order: Philosophy and Lifecycle Role / Context Loading on Startup / Pre-init Refusal / Lazy-Walk Suggestion Flow / The Three-Element Contract / Boundaries / What This Route Does NOT Do. `## Phase-Gated Orchestration Flow` has become `## Lazy-Walk Suggestion Flow`; `## Per-Option Surfacing Notes` is deleted entirely. The frontmatter is unchanged on every load-bearing field — `name: discovery`, `argument-hint: [subject-id]`, `user-invocable: true`, `model: sonnet` (preserved, not upgraded to opus despite the new content-surface and handoff surfaces feeling heavier), `effort: max`. Trigger phrases survive intact.

The praxis `work-next` analogue is named twice in Philosophy and Lifecycle Role (lines 14 and 18) — not as a passing mention but as the structural reference for the lazy-walk shape. Line 14 names it as "the praxis `work-next` analogue for discovery"; line 18 grounds the structural mirroring ("The shape mirrors the `work-next` pattern at the structural level..."). The single-response surfacing of state plus suggestion, dispatch on explicit acceptance, deviation-refreshes-suggestion semantic — all directly trace to the `work-next` pattern.

The Three Elements arrive with their renamed scopes: Element 1 — Lazy-Walk Suggestion Priority (line 82), Element 2 — Acceptance and Deviation Handling (line 95), Element 3 — Between-Framework Handoff (line 109). Element 1's lazy-walk priority lists six steps in the required order (re-entry candidates / next-pending in current category / first of next category / category-retrospective at category close / synthesise-foundation when all four syntheses present / three-options shape at full corpus close). Element 2 explicitly names both anti-patterns at line 107 — the dispatcher anti-pattern (auto-dispatch on inferred intent) and the friction anti-pattern (refusing to dispatch after explicit acceptance) — with the discipline framed as "wait-then-dispatch on explicit acceptance, stay-in-suggestion-state on everything else." Element 3's between-framework handoff names the just-written artefact's top prose paragraph as the read target, sentence-bound extraction, single-response surfacing of close summary plus next suggestion, and both the category-close case (`category-retrospective` suggested, not auto-dispatched) and the full-corpus-close case (three-options shape from Element 1 step 6).

The lazy-context-loading commitment is honoured. Context Loading reads only: subject id resolution, the registry, per-subject sessions glob, syntheses listing, foundation existence flag, single most-recently-modified-artefact top-paragraph excerpt, and optional preferences. The orchestrator does not pre-load any framework definition file or question corpus (line 37). The conditional per-category guidance read at Element 1 step 3 is explicitly distinguished from a startup preload — it fires only when the lazy-walk resolves to step 3.

The registry-shape validator (lines 39–40) has refuse-on-malformed semantics with a useful error message naming the specific shape violation. The example error ("Registry malformed — `total_frameworks` is 11 but the `frameworks` array contains 13 entries") is concrete; the closing sentence ("Do not attempt to recover from a malformed registry by guessing") forecloses defensive-warn-and-proceed drift.

The deterministic-dispatch-vs-dynamic-execution discipline is structurally embedded. Boundaries (line 125) names the slash-command dispatch layer explicitly as the deterministic layer untouched by this spec; names the route-execution logic in the SKILL itself as the dynamic layer being rewritten; states "the orchestrator does not import, extend, or inline-call the framework SKILL's logic." The dispatch boundary is the slash-command surface, with concrete invocation forms (`/discovery discovery-framework {subject-id} {framework-id}`, `/discovery category-retrospective {subject-id} {category}`, `/discovery synthesise-foundation {subject-id}`) named consistently across Lazy-Walk Suggestion Flow, Element 2, and Boundaries.

The conversational-vs-autonomous discipline is anchored at three load-bearing locations: Philosophy and Lifecycle Role (line 16) — "single-voice main-thread orchestrator dialoguing directly with the user. It does not spawn sub-agents...", Boundaries (line 123) — "It does not spawn sub-agents", and What This Route Does NOT Do (line 161) — "Does not spawn sub-agents. The orchestrator runs single-voice in the main conversation thread for all of its work". The triple-anchoring matches the Phase 1 review's recognised pattern.

The zero-write boundary is stated in three locations (Pre-init Refusal block line 60, Boundaries line 127, What This Route Does NOT Do line 143). The Pre-init Refusal section retains the single-branch shape with an explicit "do not add a second refusal branch" admonition (line 64). The prose-over-lists convention is respected — the four enumerated surfaces (Context Loading load sequence, Element 1 lazy-walk priority, Element 2 dispatch forms, three-options shape) are at genuinely discrete enumerables; Philosophy, Lazy-Walk Suggestion Flow narrative, Element 2 prose, Element 3 prose, Boundaries, and What This Route Does NOT Do are continuous paragraphs.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None.

### Medium (M)

None.

### Low (L)

**L1 — SKILL prose names the slash-command dispatch surface at `.claude/skills/discovery.md`, but the actual file lives at `.claude/skills/discovery/SKILL.md`.**

Line 125 of the deliverable states: "The slash-command dispatch layer at `.claude/skills/discovery.md` is the deterministic layer that resolves `/discovery <route> [args]` to the appropriate route SKILL file." The actual path on disk is `.claude/skills/discovery/SKILL.md` (the directory-form convention used by all three skills under `.claude/skills/` — `agent-browser`, `discovery`, and `praxis`). The naming inaccuracy is consistent with the spec's prose and the review prompt itself (both repeatedly write `.claude/skills/discovery.md`), so the SKILL author was honouring the convention as the spec author named it. The intent (the dispatch surface is untouched) is correct — `git diff eaf1be85..HEAD -- .claude/skills/discovery/SKILL.md` and `git diff eaf1be85..HEAD -- .claude/skills/discovery.md` both return empty output. Severity is Low because the runtime resolves through the skill name, not the prose-named path; the structural assertion is realised. A future sweep that disambiguates would also update the spec.md prose and review prompts to match the directory-form path.

Evidence:
- `.frameworks/discovery/routes/discovery/SKILL.md` line 125.
- Actual file: `.claude/skills/discovery/SKILL.md` (confirmed via `ls .claude/skills/discovery/`).
- Spec.md and project-plan.md prose use the same `.claude/skills/discovery.md` form.

Suggested action: Fix as a one-line edit in a future sweep, or carry through to Phase 5's `routes.md` rewrite where the dispatch surface is named again. Not a Phase 2 blocker.

**L2 — Line 64's "the recommended option is to jump to a category session" wording in Pre-init Refusal carries faint v1 residue.**

The Pre-init Refusal section's closing paragraph (line 64) reads: "Thin state is valid — a subject with zero sessions is a valid orchestrator invocation, and the result is simply that the suggestion is to start with the first registry-ordered framework." This phrasing is correct and consistent with the lazy-walk model. The v1 equivalent ("the recommended option is to jump to a category session") would be a v1 residue if it had survived; it has been replaced. The wording is clean. Recording as L2 only for the audit trail: the inspection was performed and the surface is correct. No finding.

(Retaining the L heading with explicit "Effective None" would also be acceptable; the inspection record is preserved.)

### Process Observations

#### Common Friction Points

Both the generator's and the evaluator's process reflections report the same `rg -E` flag friction first surfaced in Phase 1's review. The generator's iter-1 reflection: "Step 6 verification 2 used rg -nE with a regex pattern containing parentheses, which the shell rejected as an unknown encoding flag. Rewrote as rg -n '^### ' to get the H3 listing, which was sufficient for the verification purpose." The evaluator's iter-1 reflection: "First attempt at S4 used `rg -nE '^### Phase [0-9]+'` — rg complained about the -E flag being treated as an encoding option." The evaluator's iter-2 reflection: "S4 check again attempted with `rg -nE '^### Phase [0-9]+'` in the prompt's example commands — the alias environment treats -E as encoding, not extended regex. Replaced with `rg -n '^### Phase [0-9]'` on first attempt, succeeded immediately. Same friction as iter-1; recurring pattern."

That is three new occurrences in Phase 2 of the same `-E`-as-encoding friction Phase 1 already named. The recommended template fixes from Phase 1's review (drop `-E` from `templates/evaluator/prompt-markdown-only.md` and from `templates/generator/skill-implementation.md`'s Step 6 verification convention) were not applied between Phase 1 and Phase 2 dispatch, so the friction recurred. The recurrence is itself evidence the Phase 1 recommendation should land.

A second friction was the generator's late-edit-for-forbidden-terms pattern: iter-1's initial write included `question-ledger.yaml` in the Context Loading "must NOT read" list and `Does not read the question-ledger` in the What This Route Does NOT Do section; both phrasings were caught by Step 6 self-greps and required re-edits. This is the same negative-assertion-and-anti-pattern-grep collision Phase 1's review flagged. The generator's own suggestion captures the resolution: "the What This Route Does NOT Do section must describe the absence without naming the deleted identifier."

A third friction: the spec's Requirements section named the per-category guidance file read at Element 1 step 3, but the generator prompt's Step 3 Required Structure section did not echo this clause into the structural requirements. The result was iter-1 missing the read; the evaluator caught it; iter-2 added it. The generator's process reflection names the remedy: "A spec-to-prompt cross-check pass — verifying every Requirements clause appears in at least one Step 3 instruction — would have caught this gap before iter-1 dispatch."

#### Effective Patterns

The static context file `generator/context-references.md` was load-bearing for the generator's success on the structural collapse. Reading the v1 file (in-place rewrite source), the praxis `work-next` analogue, and the existing v1-format artefact at `cx-journey-v2.md` pre-empted what would otherwise have been a discovery round. The generator's clean-runs log records: "All nine context files read in two parallel batches without friction — all paths resolved on first attempt."

The predecessor-output runtime-read pattern worked. The generator's predecessor_reads field names reading `df2-1-1`'s output SKILL directly (not its handoff) "to confirm dispatch argument shape (subject-id framework-id) and artefact path pattern before writing the orchestrator's dispatch surface." This anchored the dispatch arg shape to the actual file rather than relying on intermediary summaries.

The evaluator's chained-Bash anti-pattern sweep pattern (nine deliberate-deletion greps in one Bash call for S6) succeeded first-attempt cleanly in both iter-1 and iter-2. Fixed-string mode (`rg -F`) avoided the regex parsing issues that bit the `-E` greps.

The iteration discipline worked exactly as designed for the single qualitative finding. Iter-1's evaluator-result-1 surfaced the per-category guidance file read gap with a precise suggestion (Element 1 step 3 plus the Lazy-Walk Suggestion Flow surfacing paragraph plus Boundaries Read-scope plus What This Route Does NOT Do); iter-2 applied four surgical Edits and passed clean. Iter-2's generator process reflection records: "Evaluator finding was clearly localised — four targeted Edit calls sufficed; no structural re-read of the full file was needed."

#### Prompt Improvement Recommendations

1. **Apply Phase 1's `-E` flag removal recommendation to `templates/evaluator/prompt-markdown-only.md` and `templates/generator/skill-implementation.md`.** Three new occurrences of the same friction surfaced in Phase 2 (generator iter-1; evaluator iter-1; evaluator iter-2). The recurrence proves the Phase 1 finding is real and unresolved. The fix is literal-prefix patterns (`rg -n '^### Phase'` rather than `rg -nE '^### Phase [0-9]+'`). Evidence: three Phase 2 process-reflection entries citing the same friction, plus the three Phase 1 entries cited in the Phase 1 review's Process Observations.

2. **Add a spec-to-prompt cross-check pre-publish step to `templates/generator/skill-implementation.md`.** When the generator prompt's Step 3 Required Structure section lists prescribed elements, the prompt author should verify each spec Requirements clause appears in at least one Step 3 instruction. Iter-1's only finding was traceable to this gap (per-category guidance file read in spec Requirements; not echoed into prompt Step 3; generator omitted it; evaluator caught it). Generator process reflection names this directly: "A spec-to-prompt cross-check pass — verifying every Requirements clause appears in at least one Step 3 instruction — would have caught this gap before iter-1 dispatch."

3. **Re-state the negative-assertion-and-anti-pattern-grep collision discipline from Phase 1's review.** The generator's iter-1 had to late-edit two phrasings (`question-ledger.yaml` in the Context Loading must-NOT-read list and `Does not read the question-ledger` in What This Route Does NOT Do) because both included the deleted identifier the Step 6 greps reject. The generator's own suggestion is precise: "The What This Route Does NOT Do section must describe the absence without naming the deleted identifier." This is the second recurrence of the Phase 1 finding pattern; if it recurs in Phase 4 (the sweep task), the pattern graduates from "noted for the audit trail" to lesson-candidate.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

`df2-2-1` was prescribed two lessons: `conversational-vs-autonomous` (weight 4, platform) and `deterministic-dispatch-vs-dynamic-execution` (weight 3, platform). The progress session-003 records both in `lessons_applied:`, and the SKILL evidence corroborates structural realisation for both.

**`conversational-vs-autonomous`.** Self-reported as "embedded through structure, not quoted verbatim." The SKILL evidence confirms this at three load-bearing locations:

1. **Philosophy and Lifecycle Role (line 16)** — "The orchestrator is a single-voice main-thread orchestrator dialoguing directly with the user. It does not spawn sub-agents, does not delegate facilitation to autonomous workers, and does not run sessions inline."
2. **Boundaries (line 123)** — "The orchestrator runs in the main conversation thread. It does not spawn sub-agents."
3. **What This Route Does NOT Do (line 161)** — "Does not spawn sub-agents. The orchestrator runs single-voice in the main conversation thread for all of its work: context loading, state summary construction, suggestion computation, acceptance/deviation handling, and between-framework handoff."

The triple-anchoring carries distinct functional payloads at each occurrence: Philosophy frames identity; Boundaries asserts the discipline at the dispatch surface; What This Route Does NOT Do enumerates the operations covered (context loading through between-framework handoff). The dispatcher anti-pattern (auto-dispatch on inferred intent) is named at Element 2 line 107 in the same Acceptance and Deviation Handling structure — completing the conversational-discipline framing.

The lesson is genuinely realised in the prose, not merely tagged. No discrepancy between claim and evidence.

**`deterministic-dispatch-vs-dynamic-execution`.** Self-reported as "embedded through architectural boundary-naming." The SKILL evidence confirms this at two load-bearing locations:

1. **Boundaries (line 125)** — explicitly names the dispatch surface and the assertion of untouched-ness: "The slash-command dispatch layer at `.claude/skills/discovery.md` is the deterministic layer that resolves `/discovery <route> [args]` to the appropriate route SKILL file. That layer is untouched by this spec and must not be modified. The route-execution logic in this SKILL is the dynamic layer..."
2. **Cross-section dispatch-form consistency** — the slash-command invocation form (`/discovery discovery-framework {subject-id} {framework-id}`) appears in Lazy-Walk Suggestion Flow Dispatch on acceptance (line 74), Element 2 acceptance dispatch forms (line 99), and Boundaries (line 125). The dispatch boundary is repeatedly the slash-command surface, never an inline-call or import.

`git diff eaf1be85..HEAD -- .claude/skills/discovery/SKILL.md` returns empty output — the deterministic dispatch layer is structurally untouched, confirming the lesson's structural assertion. The L1 finding above (the prose names the path inaccurately) does not affect the lesson realisation, since the intent is the assertion that the surface is untouched, and the surface is in fact untouched.

The lesson is fully realised through structure. No discrepancy between claim and evidence.

### Suggested Actions

**No new lessons recommended.**

Phase 2 strongly corroborated two recurring prompt-template issues — the `-E` flag friction and the negative-assertion-and-anti-pattern-grep collision pattern — but both are template-evolution concerns (Section 3), not lessons in the lessons-system sense. The thresholds matter: a lesson captures a generalisable discipline that recurs across diverse contexts; a template recommendation captures a single template-level surface that should be sharpened.

Phase 2's evidence does sharpen the existing `conversational-vs-autonomous` summary's applicability — the lesson's "When it applies" guidance currently centres on subagent dispatch decisions; Phase 2 demonstrates the discipline scales to orchestrators that dispatch via slash-commands (not subagents), where the conversational discipline manifests as single-voice main-thread orchestration plus explicit acceptance plus deviation-refreshes-suggestion. The lesson is still substantially correct; this is a refinement note, not a sharpening recommendation. The lesson at weight 4 is already at the highest established tier and does not need promotion.

The existing `deterministic-dispatch-vs-dynamic-execution` summary at weight 3 is precisely matched by Phase 2's structural realisation — the SKILL embeds the discipline by naming the slash-command surface as the deterministic layer and the route SKILL as the dynamic layer. No sharpening needed.

No deprecations. No merges. No new lessons.

If Phase 4 (the sweep task) surfaces the same negative-assertion-and-anti-pattern-grep collision Phase 1 and Phase 2 both surfaced, the pattern would meet the established threshold (weight 3) for a new lesson on "deletion-discipline writing — express absence without naming the deleted identifier." That is a Phase 4 review concern, not Phase 2's.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

The generator prompt was well-targeted on the structural-collapse axis. The task-creation-result handoff named five structural changes (delete the acknowledge-gate; delete the Per-Option Surfacing Notes H2; reshape the Three-Element Contract; change the dispatch target; introduce three new surfaces — registry validator, content-surface extraction, between-framework handoff) and all five landed cleanly. The risk profile in the task-creation handoff — "subtle drift from the praxis `work-next` analogue at the pattern level" — was mitigated by the explicit `work-next` named-read in Step 1 and the evaluator's Phase P sub-check 2; the generator did read `work-next` and the analogue is honoured at the pattern level.

The single prompt issue was the spec-to-prompt echo gap: the spec's Requirements section names "The orchestrator reads the relevant file when surfacing the first framework of a category as a suggestion and surfaces a sentence excerpt as part of the suggestion text" but the generator prompt's Step 3 Required Structure section did not echo this clause. The result was iter-1 missing the read; the evaluator's Phase Q sub-check 1 caught it; iter-2 fixed it. The generator's process reflection identifies the gap directly. The fix is a spec-to-prompt cross-check pre-publish step on the generator prompt template (recommendation 2 below).

The `validations: []` array was correct. The deliverable is a single markdown SKILL file rewritten in place; none of the validation commands in `.context/praxis/config/commands.json` apply. The evaluator's markdown-only variant with extended Phase S sub-checks (9 sub-phases) plus Phase P (4 sub-checks) plus Phase Q (12 sub-checks plus Lesson Alignment Verification) was the right shape — the evaluator's positive-pattern grep sub-check S7 (discovery-framework, work-next, `.claude/skills/discovery.md`, registry) was load-bearing for catching pattern-presence as well as anti-pattern absence; the symmetric structure of S6 (anti-patterns absent) and S7 (positive patterns present) is the right design for this kind of structural-collapse rewrite.

The `skill-implementation.md` generator template was the right starting point. The `prompt-markdown-only.md` evaluator variant was appropriate. The `documentation/standard.md` template was appropriate (the deviation variant would be wrong here since the generator prompt tightly bounded the deliverable structure).

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| df2-2-1 | templates/base/standard-pipeline.yaml | 6 customisations (evaluator markdown-only variant; Phase Po skipped with rationale; Phase S extended with 9 discovery-framework-v2-Phase-2-specific sub-checks including S7 positive-pattern presence; Phase P compares against both v1 orchestrator and praxis `work-next` analogue; two prescribed lessons embedded inline; static context-references.md reading list) | None — all customisations supported by existing template variants |

### Pattern Observations

This is a single-task phase, so cross-task pattern analysis is limited. Two single-task signals carry forward from Phase 1 with stronger weight after Phase 2:

The `-E` flag friction recurred three more times in Phase 2 (generator iter-1; evaluator iter-1; evaluator iter-2). Six total occurrences across Phases 1 and 2 cement this as a template-level issue, not a one-off. The fix (replace `-E` with literal-prefix patterns) is mechanical.

The negative-assertion-and-anti-pattern-grep collision pattern surfaced again in Phase 2 (the generator's iter-1 had to late-edit `question-ledger.yaml` in the Context Loading must-NOT-read list and `Does not read the question-ledger` in What This Route Does NOT Do). This is the second recurrence — first in Phase 1's iter-1, now in Phase 2's iter-1. Phase 1's review noted "if this collision pattern recurs in df2-2-1 or df2-4-1 (both refactor/sweep tasks where deletion targets are named), the pattern would graduate to a lesson candidate." Phase 2 met that threshold. The pattern is now eligible for either a template-level prompt-design check (the cleaner path) or a lesson on deletion-discipline writing (acceptable but heavier). The template-level fix — a one-sentence pre-publish reminder in `templates/generator/skill-implementation.md` — is the right tier; lesson promotion can wait for Phase 4 if the pattern recurs there.

Forward-looking note: this is a "rewrite-in-place-collapsing-phase-gates-to-suggestion-driven-flow" pattern. The task-author's Phase 2 task-creation handoff named the praxis `work-next` analogue as the pattern reference, and the generator faithfully matched. If a similar shape recurs (e.g., collapsing another orchestrator's phase-gated flow into a suggestion-driven flow elsewhere in the framework or in a sibling project), a `templates/generator/rewrite-in-place-collapsing-phase-gates.md` variant of `skill-implementation.md` could codify: the static reading list pattern (v1 file plus praxis analogue plus existing artefact); the deliberate-deletions list with anti-pattern greps; the Phase S extension shape with symmetric S6 (anti-pattern absent) plus S7 (positive-pattern present) greps; the Phase P comparison against both predecessor and analogue. Single-task signal is insufficient to justify template creation now; recording the observation for future pattern-aggregation.

### Specific Recommendations

1. **`templates/evaluator/prompt-markdown-only.md` — drop the `-E` flag from regex-pattern verification commands.** Same change as Phase 1's review's recommendation 1. Six total occurrences across Phases 1 and 2 (Phase 1 generator + Phase 1 evaluator iter-1 + Phase 1 evaluator iter-2 + Phase 2 generator iter-1 + Phase 2 evaluator iter-1 + Phase 2 evaluator iter-2). Convert literal-prefix patterns to bare `rg -n '^### Phase'` form. Rationale: the project's CLAUDE.md already names this constraint; the template recurrently violates it.

2. **`templates/generator/skill-implementation.md` — add a spec-to-prompt cross-check pre-publish reminder.** Change description: a single-paragraph reminder in the template's pre-publish section stating that prompt authors should verify each spec Requirements clause appears in at least one Step 3 instruction. Evidence: iter-1's only finding was traceable to this gap; the generator's process reflection names the remedy directly. Rationale: the gap is detectable at prompt-design time but slipped through; a one-paragraph reminder pre-empts the iteration.

3. **`templates/generator/skill-implementation.md` — re-state the negative-assertion-and-anti-pattern-grep collision discipline from Phase 1's review.** This is now Phase 1's recommendation 3 re-stated after a second occurrence; the discipline is "when Step 6 anti-pattern greps prohibit a term, the SKILL prose must describe the absence without naming the deleted identifier." Evidence: Phase 1 iter-1's question-ledger finding + Phase 2 iter-1's two question-ledger / skip-log re-edits. Rationale: detectable at prompt-design time; one-sentence reminder pre-empts iteration friction.

4. **Forward-looking note (not actionable now): `templates/generator/rewrite-in-place-collapsing-phase-gates.md` variant.** If a third rewrite-in-place task surfaces the same shape (collapse phase-gated flow into suggestion-driven; preserve v1's load-bearing surviving surfaces; delete v1's deprecated surfaces), the variant would codify the pattern. Single-task signal insufficient; record for future pattern-aggregation. No action this phase.

---

## Phase 2-Specific Analyses

### Appendix A — Three-Element Contract Conformance

The three Elements are present with their renamed scopes. All three structural requirements verify:

- **Element 1 — Lazy-Walk Suggestion Priority (line 82)**: lists six steps in the required order — (1) re-entry candidates (line 86); (2) next-pending framework in current category by registry order (line 87); (3) first framework of next category by registry order, including the conditional `.context/discovery/categories/{category}.md` read with one-sentence excerpt from the `## Character` section (line 88); (4) `category-retrospective` for the just-completed category (line 89); (5) `synthesise-foundation` when all four syntheses present (line 90); (6) three-options shape at full corpus close (line 91). The closing paragraph (line 93) states explicitly that the lazy-walk produces exactly one suggestion and "does not surface a menu of all candidate next steps."

- **Element 2 — Acceptance and Deviation Handling (line 95)**: acceptance (short affirmatives and explicit naming, line 97) → dispatch via three named slash-command forms (line 99–101); deviation (naming a different framework, category, or sibling route — `category-retrospective`, `synthesise-foundation`, `review-questions`, line 103) → refresh-suggestion-and-wait; questions and refinement requests (line 105) → stay-in-suggestion-state. Both anti-patterns named at line 107: the dispatcher anti-pattern is auto-dispatching on inferred intent, and the friction anti-pattern is refusing to dispatch after explicit acceptance. The discipline is summarised at the close of line 107 as "wait-then-dispatch on explicit acceptance, stay-in-suggestion-state on everything else."

- **Element 3 — Between-Framework Handoff (line 109)**: reads the just-written artefact's top prose paragraph at `.context/discovery/subjects/{subject-id}/sessions/{framework-id}-v{n}.md`, defines the top prose paragraph as the first paragraph under the H1 title before any H2 sub-headings, sentence-bound extract of one sentence as the close summary (line 113); single-response surfacing of close summary plus next suggestion from Element 1's lazy-walk against the updated state (line 115); category-close case named explicitly — last pending framework in category triggers `category-retrospective` suggestion, orchestrator surfaces it but does not auto-dispatch (line 117); full-corpus-close case named — 13-artefact corpus plus 4 syntheses plus foundation triggers three-options shape from Element 1 step 6, with falls-through clause if syntheses or foundation are not yet present (line 119).

The contract structurally conforms. The renamed Elements match the spec's reshape mapping exactly.

### Appendix B — Deliberate-Deletion Sweep Verification

Independently re-ran the fourteen sweep greps from the working directory. All return zero hits:

```
cd /data/projects/wp-component-editor/ && rg -F 'Per-Option Surfacing Notes' .frameworks/discovery/routes/discovery/SKILL.md
→ exit 1 (zero hits) — PASS
cd /data/projects/wp-component-editor/ && rg -F 'question-ledger' .frameworks/discovery/routes/discovery/SKILL.md
→ exit 1 (zero hits) — PASS
cd /data/projects/wp-component-editor/ && rg -F 'skip-log' .frameworks/discovery/routes/discovery/SKILL.md
→ exit 1 (zero hits) — PASS
cd /data/projects/wp-component-editor/ && rg -F 'skipped-frameworks' .frameworks/discovery/routes/discovery/SKILL.md
→ exit 1 (zero hits) — PASS
cd /data/projects/wp-component-editor/ && rg -F 'Skip-with-Reason' .frameworks/discovery/routes/discovery/SKILL.md
→ exit 1 (zero hits) — PASS
cd /data/projects/wp-component-editor/ && rg -F 'skipped-with-reason' .frameworks/discovery/routes/discovery/SKILL.md
→ exit 1 (zero hits) — PASS
cd /data/projects/wp-component-editor/ && rg -F 'multi-framework' .frameworks/discovery/routes/discovery/SKILL.md
→ exit 1 (zero hits) — PASS
cd /data/projects/wp-component-editor/ && rg -F 'Five Decision Options' .frameworks/discovery/routes/discovery/SKILL.md
→ exit 1 (zero hits) — PASS
cd /data/projects/wp-component-editor/ && rg -F 'Wait for the user to acknowledge' .frameworks/discovery/routes/discovery/SKILL.md
→ exit 1 (zero hits) — PASS
cd /data/projects/wp-component-editor/ && rg -n '^### Phase [0-9]+' .frameworks/discovery/routes/discovery/SKILL.md
→ exit 1 (zero hits) — PASS
cd /data/projects/wp-component-editor/ && rg -nF 'Invoke `discovery-identity' .frameworks/discovery/routes/discovery/SKILL.md
→ exit 1 (zero hits) — PASS
cd /data/projects/wp-component-editor/ && rg -nF 'Invoke `discovery-positioning' .frameworks/discovery/routes/discovery/SKILL.md
→ exit 1 (zero hits) — PASS
cd /data/projects/wp-component-editor/ && rg -nF 'Invoke `discovery-audience' .frameworks/discovery/routes/discovery/SKILL.md
→ exit 1 (zero hits) — PASS
cd /data/projects/wp-component-editor/ && rg -nF 'Invoke `discovery-messaging' .frameworks/discovery/routes/discovery/SKILL.md
→ exit 1 (zero hits) — PASS
```

All fourteen deliberate-deletion sweeps return zero hits. The reviewer-backstop is clean. No surviving `### Phase N` H3 surface; no surviving `Invoke \`discovery-{category}\`` dispatch instruction targeting any of the four deleted category SKILLs.

### Appendix C — Lazy-Context-Loading Commitment

Read the SKILL's Context Loading on Startup section end-to-end. The loads are bounded by responsibility:

1. Subject id from positional arg 1 (line 28).
2. Existence probe for `.context/discovery/` — Pre-init Refusal gate (line 29).
3. Framework registry read (single read of `.context/discovery/frameworks/index.yaml`, line 30) followed by the registry-shape validator pass.
4. Sessions glob for the per-subject state surface, per-category counts derivation (line 31).
5. Syntheses listing for the per-category has-synthesis flag (line 32).
6. Foundation existence check, flag only — file contents NOT read (line 33).
7. Content-surface extraction — single most-recently-modified artefact's top prose paragraph, sentence-bound excerpt (line 34). Explicit: "This is a single read against the most-recent artefact only, not per-category extraction."
8. Optional preferences read (line 35).

Line 37 names the explicit prohibitions: "The orchestrator must NOT pre-load any framework definition file at `.context/discovery/frameworks/{framework-id}.md` and must NOT pre-load any question corpus at `.context/discovery/questions/{framework-id}/`."

The conditional per-category guidance file read at Element 1 step 3 (line 88) is named as conditional on the step-3 branch firing, distinguished from a startup preload. The Boundaries Read-scope paragraph (line 129) restates this: "Read-scope is bounded: the framework registry, the per-subject state surface (sessions glob, syntheses listing, foundation existence check), the single most-recent artefact's top paragraph for content-surface extraction, optionally config/preferences.yaml, and one category guidance file read when the lazy-walk resolves to Element 1 step 3 (first framework of a new category). The orchestrator does not pre-load framework definition files, question corpora, or all four category guidance files at startup."

The question-ledger read from v1 step 7 is deleted (confirmed by Appendix B sweep grep #2). The framework definition file pre-load is explicitly prohibited (line 37). The question corpus pre-load is explicitly prohibited (line 37). The content-surface extraction is single-artefact, not per-category (line 34, line 168). All four prohibitions are honoured structurally and in prose.

The lazy-context-loading commitment is realised. No finding.

### Appendix D — Slash-Command Dispatch Surface Untouched

```
cd /data/projects/wp-component-editor/ && git diff eaf1be85..HEAD -- .claude/skills/discovery/SKILL.md
→ empty output — UNTOUCHED
cd /data/projects/wp-component-editor/ && git diff eaf1be85..HEAD -- .claude/skills/discovery.md
→ empty output (file does not exist; both diffs are empty) — UNTOUCHED
cd /data/projects/wp-component-editor/ && git log --oneline -- .claude/skills/discovery/SKILL.md
→ 7662d0b4 fix skills / 93e3d385 [scd-1-2]: feat - Add /discovery dispatch skill — last touched well before Phase 2; UNTOUCHED in Phase 2
```

The slash-command dispatch surface is structurally untouched. The `deterministic-dispatch-vs-dynamic-execution` lesson's structural assertion holds.

The SKILL prose at `.frameworks/discovery/routes/discovery/SKILL.md` line 125 names the dispatch surface at `.claude/skills/discovery.md`. This is the same path the spec, the project plan, and the review prompt itself all use — it is consistent with the spec-author's naming. The actual file lives at `.claude/skills/discovery/SKILL.md` (the directory-form convention). The intent (the dispatch surface is untouched) is correct. The path-naming inaccuracy is recorded as Low finding L1 above for the audit trail; not a Phase 2 blocker.

### Appendix E — Acceptance Criteria A2/A3/A7 Supporting Evidence

The documentation handoff's Assumption Validation Log Audit (lines 62–82) walks A2, A3, and A7, recording each as `Pending` with Phase 2 evidence noted but not advanced. The disposition is correct on all three rows.

- **A2 — "The registry order plus user-deviation-by-naming preserves the facilitation signal that v1's Phase 2 ordering gate carried"**: Phase 2 evidence — the v1 Phase 2 ordering gate is deleted (sweep confirms zero `Phase N` H3 surfaces); the lazy-walk priority in Element 1 uses registry order as the dispatch ordering signal (steps 2 and 3 explicitly cite registry order); user-deviation-by-naming is explicit in Element 2's deviation clause (the user naming a different framework, category, or sibling route refreshes the suggestion). The structural evidence supports A2; full validation is Phase 6's fresh-subject behavioural run. Status correctly remains `Pending`.

- **A3 — "Single-most-recent artefact content-surface is enough for re-entry grounding"**: Phase 2 evidence — Context Loading step 7 reads exactly one artefact (the most-recently-modified, line 34); content-surface extraction is sentence-bound (one sentence, at most two); explicitly NOT per-category extraction. The structural evidence supports A3; full validation is Phase 6's wp-component-editor re-entry run with user-reported re-grounding adequacy. Status correctly remains `Pending`.

- **A7 — "Lazy context loading at each layer's bounded read scope produces a working orchestrator-to-framework-SKILL handoff under real session conditions"**: Phase 2 evidence — orchestrator Context Loading is bounded (registry plus state surface plus single content-surface, with conditional per-category guidance read on step-3 branch); no framework definition or question corpus is pre-loaded (line 37 prohibition explicit). The structural evidence supports A7; full validation is Phase 6's fresh-subject and post-completion-subject behavioural runs. Status correctly remains `Pending`.

The documentation step did NOT silently advance any of A2/A3/A7 to `Confirmed` based on Phase 2's structural evidence alone. The Spec.md audit confirmed `git diff -- spec.md` returns empty output; the Assumption Validation Log table was not silently mutated. This is the right discipline: structural evidence supports the assumptions but full validation belongs to Phase 6's behavioural runs.

The progress session (session-003.md) does not explicitly carry an "Assumption Log audit" notes block, but the documentation handoff's Assumption Validation Log Audit section (lines 62–82) carries the equivalent record with Phase 2 evidence noted per row and the correct Pending disposition. The audit record is in the right artefact (documentation handoff is the canonical session-bookkeeping companion to the progress session); the requirement that Phase 2 evidence be noted somewhere in the session record is met.

No finding.

---

## Recommendation: APPROVE

Phase 2's deliverable is structurally sound and ready for Phase 3 dispatch. The orchestrator rewrite faithfully collapses the v1 phase-gated five-option flow into the praxis `work-next` analogue while preserving v1's load-bearing surviving surfaces (Pre-init Refusal single-branch shape; zero-write boundary stated in three locations; one-subject-per-invocation scope; recommend-then-dispatch discipline). The seven-section H2 spine is correct. The three Elements arrive with their renamed scopes and the required structural content. All fourteen deliberate-deletion sweeps return zero hits. The lazy-context-loading commitment is honoured at both surface (Context Loading) and body (Boundaries Read-scope) levels. The slash-command dispatch surface is structurally untouched. Both prescribed lessons (`conversational-vs-autonomous`, `deterministic-dispatch-vs-dynamic-execution`) are realised in load-bearing prose at multiple anchor points.

The single iteration cycle (driven by the spec-to-prompt echo gap on the per-category guidance file read at Element 1 step 3) was correctly resolved by the evaluator's suggested fix locations; iter-2 applied four surgical Edits and passed cleanly. The friction patterns surfaced by both agents — the recurring `-E` flag friction, the negative-assertion-and-anti-pattern-grep collision pattern — are template-evolution work documented in Section 3, not Phase 2 blockers.

No critical, high, or medium findings. One Low finding (L1: the SKILL prose names the dispatch surface at a path that does not exactly match the on-disk location, though consistent with the spec/prompt convention). No new lessons recommended. The four template-evolution recommendations (drop `-E` flag from markdown-only and skill-implementation templates; add spec-to-prompt cross-check pre-publish reminder; re-state the negative-assertion collision discipline; forward-looking note on a rewrite-in-place collapse template variant) are template-evolution work for later sweeps, not blockers for Phase 3 dispatch.

The orchestrator can dispatch `df2-2-review` as `passed` and open Phase 3 (df2-3-1 and df2-3-review) for eligibility. Phases 4, 5, and 6 — which depend on the orchestrator's dispatch target having correctly switched from the four deleted category SKILLs to `discovery-framework`, and on the slash-command dispatch surface remaining untouched — both preconditions are met for those later dispatches.
