# Code Review: frameworks-and-routes - Phase 3: routes.md authoring

## Recommendation: APPROVE

No Critical, High, or Medium findings. Two Low findings and a handful of process observations. Phase 3's implementation is correct, auditable, and demonstrates genuine application of the `acceptance-criteria` lesson. Phase 1's M1/M2/M3 patterns were not repeated (they were out-of-scope — Phase 3 is not a migration). Phase 2's review-carry-over Template Catalogue Recommendations (Rec 1: `evaluator/migration.md`; Rec 3: Read-after-cp callout; Rec 4: static-context-pairing schema) are not third-confirmed by Phase 3 because Phase 3 is not a migration and used a different generator template; they remain at double-confirmation. Phase 3 does surface a new single-data-point catalogue signal — `generator/skill-implementation.md` needing moderate adaptation for infrastructure-index files — but it is single-confirmation only and should be revisited if a similar task appears.

The human-decision step should rule on: (1) whether to correct the evaluator prompt's self-contradictory "Expected: exactly 13" text for future reusability of that evaluator shape; (2) whether to add the optional Bootstrap group-preamble sentence for consistency with the other five groups; (3) whether to act now on the single-data-point template catalogue signal (`generator/infrastructure-index.md`) or wait for a second occurrence.

## Report location

`.claude/specs/frameworks-and-routes/reviews/phase-3-review.md` (this file).

## Scope reviewed

**Phase**: 3 (routes.md authoring). **Sole implementation task**: far-3-1. **Commit under review**: `06472b50 [far-3-1]: feat - Author frameworks/praxis/routes.md grouped route index`. **Phase start**: `4233337d` (task folder creation) immediately precedes the implementation commit. **Primary artefact**: `frameworks/praxis/routes.md` (new file, 55 lines).

## Findings summary

| Severity | Count |
|---|---|
| Critical | 0 |
| High | 0 |
| Medium | 0 |
| Low | 2 |

## Independent verification re-runs

| Check | Command | Result |
|---|---|---|
| Stale-path grep sweep | `rg -n --pcre2 "\.claude/(lessons\|templates\|skills\|config\|specs(?!/archive)\|references\|docs\|diagrams\|context/research\|scripts)" frameworks/praxis/routes.md` | Zero hits. Exit 1. **PASS** |
| Six `##` headings in order | `rg "^## " frameworks/praxis/routes.md` | `Authoring, Execution, Maintenance, Reflection, Diagrams, Bootstrap` (exact match to contract). **PASS** |
| Route entry count | `rg -c "^- \[" frameworks/praxis/routes.md` | 14 (13 live + 1 init placeholder = the correct count per `route-inventory.md`). **PASS** |
| Intra-group ordering | `rg -n "^(## \|- \[)" frameworks/praxis/routes.md` | Authoring: create-spec(11), create-plan(13), create-tasks(15); Execution: create-next-task(21), work-next(23); Maintenance: manage-tasks(29), manage-progress(31), review-progress(33), compact-lessons(35); Reflection: pause(41), review-spec(43); Diagrams: generate-diagram(49), mermaid-diagram(51); Bootstrap: init(55). Matches `route-inventory.md` ordering exactly. **PASS** |
| Init placeholder content | Inspected line 55 directly | `- [init](routes/init/SKILL.md) — Placeholder — authored in Phase 4 (far-4-2). Scaffolds a fresh context/praxis/ tree.` Flags placeholder status, names Phase 4 task (far-4-2), claims no functionality. **PASS** |
| Path-link format | Inspected all 14 entries | Every entry uses `routes/<name>/SKILL.md`. No `.claude/` prefixes, no absolute paths, no nested `frameworks/praxis/routes/...` duplication. **PASS** |
| Preamble framing | Read lines 3–5 | Addresses Claude ("Read it when the user has signalled that praxis is the active framework…"), states lazy-loading contract explicitly ("individual route files under `routes/<name>/SKILL.md` are only read when…"), instructs disambiguation-by-question ("ask a clarifying question rather than guessing"), short prose paragraph + one-line follow-on. Claude-facing, not user-onboarding. **PASS** |

### Per-pair disambiguation re-run (independent from evaluator handoff)

For each named pair, I read the two or three descriptions in the file and tested a plausible ambiguous user utterance against them.

- **Pair 1 (create-spec / create-plan / create-tasks)**: "let's design this feature" → create-spec (explicit trigger phrase, anchor on "explore the problem space and crystallise requirements before committing to an approach"). "break this down" → create-plan (explicit trigger phrase, anchor on "when the question shifts from *what to build* to *how and in what order to build it*"). "generate tasks from the plan" → create-tasks (explicit trigger phrase, anchor on "machine-readable task index"). Temporal sequence is clear via "Use after create-spec" and "Use after create-plan" cross-references. **Disambiguated.**
- **Pair 2 (create-next-task / work-next)**: "set up the task folder" → create-next-task (explicit phrase). "run next task" → work-next (explicit phrase). Bidirectional cross-reference "Use before running work-next on a new phase" (create-next-task) and "Use after create-next-task has authored a phase's prompts" (work-next). **Disambiguated.**
- **Pair 3 (manage-tasks / manage-progress)**: First sentence of each anchors on a different file (`tasks/index.yaml` vs `progress/index.yaml and individual session files`). Non-overlapping trigger-phrase sets. **Disambiguated.**
- **Pair 4 (manage-tasks / manage-progress / review-progress)**: "Read-only aggregated dashboard" is review-progress's opening — hard disambiguation against any mutation intent. Trigger phrases ("where was I", "show me the dashboard") are non-overlapping with the manage- routes. **Disambiguated.**
- **Pair 5 (pause / review-spec)**: "without mutating any files" (pause) + "Updates `spec.md`" (review-spec) + "not merely for reflection" (review-spec explicit exclusion). "let's step back" → pause; "the spec no longer matches what was built" → review-spec. **Disambiguated.**
- **Pair 6 (generate-diagram / mermaid-diagram)**: "no diagram yet exists" (generate-diagram) vs "existing diagram files" (mermaid-diagram) — clean existential split. "rather than generating one from scratch" explicitly echoes and excludes generate-diagram. **Disambiguated.**

All six pairs resolve unambiguously under independent re-reading.

### Frontmatter fidelity spot-checks (4 routes across 3 larger groups + 1 additional)

- **create-spec (Authoring)**: SKILL.md frontmatter description emphasises "contemplative exploration", "starting a new feature or major change", and "rough idea to a structured specification". Routes.md entry: "Produces a structured specification through contemplative dialogue… explore the problem space and crystallise requirements". Faithful refinement. **No finding.**
- **manage-progress (Maintenance)**: SKILL.md frontmatter: "View, query, and manage progress sessions using targeted reads instead of full file loading" + full trigger list. Routes.md entry: "Targeted reads and writes against `progress/index.yaml` and individual session files… [full trigger list preserved]". Faithful refinement; trigger phrases preserved verbatim. **No finding.**
- **mermaid-diagram (Diagrams)**: SKILL.md frontmatter: "Centralized tool for all Mermaid diagram operations. Create, update, validate, and list diagrams in context/praxis/diagrams/… Note — this is the internal CRUD tool; for creating diagrams from code, use generate-diagram instead." Routes.md entry: "CRUD tool for existing diagram files in `context/praxis/diagrams/`. Creates, updates, validates, and lists Mermaid diagram files… rather than generating one from scratch." CRUD framing preserved; cross-reference preserved. **No finding.**
- **work-next (Execution, additional)**: SKILL.md frontmatter: "Execute the next available task from the active spec's pipeline. Primary implementation command… [trigger list]". Routes.md entry: "Executes the next available task from the active spec's pipeline. Primary implementation command. Reads the task index, applies priority logic (retry candidates first, then blocked tasks, then next pending by phase), and dispatches the generator, evaluator, and documentation agents in sequence…". Faithful refinement that expands on the frontmatter with priority-logic detail sourced from the SKILL.md body. **No finding.**

No misrepresentations. Routes.md consistently refines or expands SKILL.md frontmatter without contradiction.

### Information-loss audit against skills-reference.md

I independently compared `.claude/docs/skills-reference.md` entries against routes.md.

- **create-tasks**: skills-reference states the route "does not create task folders or write generator/evaluator prompts — that is the job of `/create-next-task`". Routes.md preserves this: "Does not author individual task folders — that is create-next-task's responsibility." **Preserved.**
- **create-next-task**: skills-reference mentions "spawns a subagent to review the prompts for completeness, then presents a human-decision gate before finalizing". Routes.md omits the subagent-review detail. The generator's handoff explicitly flagged this as deliberate omission ("The routes.md description focuses on what it produces rather than the internal sub-agent mechanics — appropriate for a routing index"). **Deliberate omission, documented. No finding.**
- **work-next**: skills-reference enumerates three pipeline configurations and stopping conditions. Routes.md mentions priority logic and dispatch sequence but omits the pipeline enumeration and stopping conditions. Generator handoff flagged this: "appropriate for the route file itself, not the index". **Deliberate omission, documented. No finding.**
- **compact-lessons**: skills-reference notes "Preserves lessons with weight >= 3 and recent lessons (< 10 tasks old)". Routes.md omits this implementation rule. The generator handoff flagged: "This implementation detail belongs in the route file; omitted from routes.md intentionally." The trigger-threshold (`total_lessons > 50`) is preserved in routes.md (load-bearing for routing). **Deliberate omission, documented. No finding.**
- **generate-diagram → mermaid-diagram handoff**: skills-reference notes "saves it via `/mermaid-diagram`". Routes.md preserves as "hands off to mermaid-diagram for file operations". **Preserved.**

Every omission is flagged as deliberate in the generator's handoff, with rationale that matches the routing-index-vs-route-file distinction. No silent drops.

### Trigger-phrase preservation

Every live route entry in routes.md includes an explicit "Trigger phrases:" subclause with at least two representative phrases sourced from the SKILL.md frontmatter. Cross-checked all 13 live routes — none have zero triggers. **PASS.**

## Code findings

### Critical (0)

None.

### High (0)

None.

### Medium (0)

None.

### Low

**L1. Evaluator prompt's "Expected: exactly 13" is self-contradictory and caused unnecessary analytical overhead for this evaluator run.**

The evaluator prompt at `tasks/far-3-1/evaluator/prompt.md` asks the evaluator to verify `rg -c "^- \["` returns "exactly 13" while simultaneously stating that the init placeholder counts as a route entry. `route-inventory.md` lists 13 live routes + 1 init placeholder = 14. The evaluator correctly resolved the contradiction (noted in `process-reflection-evaluator.md`), treated the check as pass because the file matches the inventory, and flagged the prompt bug as a suggestion for future tasks.

No impact on Phase 3 outcome — the correct file was produced and correctly accepted. But if the evaluator prompt is reused as a pattern for similar "index" files in future specs (Phase 7 will have a similar shape for `frameworks/README.md`), the text should either say "exactly 14" or explicitly separate "13 live routes + 1 placeholder". Low severity because it is a documentation-accuracy issue only; the evaluator correctly inferred intent.

Proposed remediation: if the evaluator prompt is being preserved as a catalogue artefact for reuse (see Template Catalogue Recommendations), change the phrasing. Otherwise, accept and move on — the flag lives in the process-reflection handoff.

**L2. Bootstrap group lacks the group-preamble sentence used in the other five groups.**

All five live-content groups open with a one-line descriptive preamble before the route list (Authoring: *"Routes for creating the upstream artefacts…"*; Execution: *"Routes for running the implementation pipeline once the task index exists."*; etc.). Bootstrap jumps straight from `## Bootstrap` to `- [init]` with no intervening sentence.

The evaluator noted this as an observation-only (not-a-finding) because the structural contract only requires the group headings and ordered entries. The Bootstrap group will gain a real entry in Phase 4 (far-4-2), and a preamble could be added at that time. Alternatively, a sentence like *"Routes for scaffolding a fresh `context/praxis/` tree."* could be added now for pattern consistency.

Proposed remediation: defer to Phase 4 (far-4-2) and add the preamble alongside replacing the placeholder, OR add it now as a one-line text edit. Either choice is defensible. Low severity — this is a cosmetic consistency issue.

## Lesson recommendations

### `acceptance-criteria` (weight 4) — prescribed

- **Prescribed**: Yes (`tasks/index.yaml`, `far-3-1.lessons`).
- **Self-reported**: The generator's handoff has a substantive six-pair Disambiguation Notes section. Each pair's note names the specific verbs/phrases carrying the disambiguating load, traces a plausible user utterance to the correct route, and in several cases (pause/review-spec, generate-diagram/mermaid-diagram) explicitly records revisions made during authoring.
- **Independent verification**: I re-ran the per-pair disambiguation check against the file and all six pairs resolve unambiguously. Specifically, the "not merely for reflection" clause in review-spec and the "no diagram yet exists" clause in generate-diagram are exact, verifiable disambiguation anchors — not boilerplate. The evaluator's Phase D two-pass audit (presence-and-substance + independent re-read) is a meaningful refinement over Phase 1/2 evaluators' single-pass lesson-application checks, and it worked.

**Verdict**: APPLIED CORRECTLY. The lesson's intent — "acceptance criteria must actually verify the stated goal" — was operationalised by naming disambiguation (not file existence) as the acceptance criterion, by prescribing an executable testing methodology (isolate descriptions, imagine ambiguous inputs per pair, rewrite until unambiguous, record per-pair notes), and by two-pass independent audit in the evaluator. No recommendation for revision.

### New lesson candidates

**Candidate 1: `two-pass-lesson-application-audit`.** For evaluator prompts that audit lesson application, a two-pass structure (Pass 1: verify the handoff contains substantive notes; Pass 2: independently re-read the artefact and verify the notes' claims hold up) is stronger than a single structural presence check. Phase 1 and Phase 2 evaluators only checked presence/substance; Phase 3's evaluator added independent re-read and that refinement caught nothing new (the notes were accurate), but the shape is now proven and repeatable.

Single-data-point so far. Recommend: note this as a pattern observation; revisit if Phase 5, Phase 6, or Phase 7 reviews confirm it adds value. Do **not** add as a lesson yet — weight-1 with only one phase of evidence is premature. If the pattern appears a second time, add at weight 1.

**Candidate 2: (follow-up from Phase 2 review) `assumption-validation-log-update-during-review`.** Phase 2 review proposed adding this as a new lesson at weight 1. Phase 3 does not directly exercise any Assumption Validation Log row (no rows list Phase 3 as validation checkpoint — A1/A5 are Phase 8/5 respectively). The spec.md log was correctly updated by the Phase 2 review-fix for A2 and A4 — verified at `spec.md:68,70`. Phase 3's review should spot-check; no log rows in Phase 3 scope, so no update needed. The lesson candidate itself remains at single-confirmation (proposed in Phase 2 review only). Not third-confirmed by Phase 3.

Recommend: keep the Phase 2 recommendation open; consider adding after Phase 5 or Phase 8 if rows get missed again.

## Template catalogue recommendations

### Task design assessment

The task author chose `generator/skill-implementation.md` as the advisory template (first use in this spec — Phase 1 used `general.md`, Phase 2 used `coordinated-fix.md`). The adaptation was moderate: strip the YAML-frontmatter conventions section (routes.md has no frontmatter), strip the "skill or agent file" framing, substitute a routes.md-specific structural contract (preamble + six group headings + init placeholder), add disambiguation-writing guidance and an Information-Loss Check section, prescribe the `acceptance-criteria` lesson with task-specific application guidance.

Were the task-creation intentions executed? Yes.

- Promised: Claude-facing preamble. Delivered: lines 3–5 of routes.md address Claude directly and state the lazy-loading contract. **Landed.**
- Promised: six groups with strict ordering. Delivered: Authoring, Execution, Maintenance, Reflection, Diagrams, Bootstrap (exact order). **Landed.**
- Promised: init placeholder under Bootstrap explicitly flagged as Phase 4 (far-4-2) work with no claimed functionality. Delivered: line 55. **Landed.**
- Promised: descriptions tested against disambiguation pairs, with per-pair notes recorded in the handoff. Delivered: 6-pair Disambiguation Notes section in `generator-result-1.md` with independently-verifiable claims. **Landed.**

The evaluator prompt's Phase D two-pass audit genuinely added value — it is the explicit refinement over Phase 1/2 evaluators.

### Prompt effectiveness and friction

From `process-reflection-generator.md`:

- **Zero clean-run friction for reads.** Context files (prompt.md, route-inventory.md, lessons/index.yaml, spec.md, project-plan.md, skills-reference.md) all resolved first attempt.
- **Single non-friction pattern**: the generator used a `for`-loop in Bash with `head -20` to read 13 SKILL.md frontmatter blocks in one shell call rather than 13 sequential Read tool calls. Worked first time. Suggested: prompt could explicitly note this pattern is available to reduce hesitation (low-priority nice-to-have).

From `process-reflection-evaluator.md`:

- **L1 (above)**: the "Expected: exactly 13" phrasing required manual reconciliation.
- **Zero other friction.** The Phase A stale-path grep ran first try with zero output; all Phase B structural checks (rg for headings, rg -n for ordering, rg for init entry) produced clean parseable output on first attempt; frontmatter spot-check `head -5` commands returned complete frontmatter blocks on first attempt.
- **No zsh glob-expansion friction (Phase 2's pattern) because the Phase 3 evaluator does not check slash-syntax prose.** The Phase 2 friction was specific to the `rg -n "\`/[a-z-]+\`"` backtick-wrapped pattern used for migrating skill files; Phase 3's evaluator has no equivalent check.

From `process-reflection-documentation.md`: **Zero friction.** All Reads/Writes/Edits succeeded first attempt; no permission-denied events.

Phase 3 is the **cleanest execution** of the three implementation phases so far — single iteration, no retries, no tool friction beyond one prompt self-contradiction (L1).

### Template catalogue signal (Phase 3-specific)

**Single-data-point signal: `generator/skill-implementation.md` adaptation for infrastructure-index files.** Phase 3's adaptation stripped two sections (YAML-frontmatter, skill-file framing) and substituted four (structural contract, disambiguation-writing guidance, information-loss check, prescribed-lesson application). The file it produced is a human-readable infrastructure index — neither a skill nor an agent, but praxis infrastructure. This is the first such task in the spec. If Phase 7 (frameworks/README.md authoring) repeats the same adaptation shape, it becomes a second data point and worth considering a new `generator/infrastructure-index.md` catalogue entry. Until then, a single-data-point signal.

Priority: low. Evidence: Phase 3 manifest customisation (stripping + substituting same-shape sections).

Recommendation: note this as a pattern to watch; do not act now. Phase 7's task author should be directed to check whether they also strip+substitute the same sections — if so, promote to a catalogue entry at that time.

### Phase 2 review carry-over status

Phase 2 review made five Template Catalogue recommendations:

- **Rec 1**: Add `evaluator/migration.md` to the catalogue (doubly confirmed: far-1-1, far-2-1). **Phase 3 is NOT a migration — it does not third-confirm.** Phase 6 (context population) will be the next migration-shape task and is the right third-confirmation point. Rec 1 remains at double-confirmation.
- **Rec 2**: Fix Phase 2c slash-syntax sample command for zsh glob expansion (one occurrence in Phase 2). **Phase 3's evaluator does not have a slash-syntax check**, so Phase 3 does not interact with Rec 2. Remains at single-confirmation.
- **Rec 3**: Add "Read-before-Edit after cp" callout to generator templates (triply flagged via Phase 1 process, Phase 1 review, Phase 2 process). **Phase 3's generator did not hit the Read-before-Edit-after-cp pattern** — there were no `cp` operations in Phase 3 (no copying files; routes.md is a new file written via Write tool). Does not third-confirm via Phase 3. Remains at triple-flag status from prior phases.
- **Rec 4**: Bake static-context-pairing (inventory + gotchas) into task-folder schema. Phase 3 used **one** static context file (`route-inventory.md`), not a pairing — the disambiguation-pair map lives inside the inventory rather than as a separate gotchas file. The scope was narrower than Phase 1/2, so the pairing split was not needed. **Phase 3 is a partial disconfirmation**: the pairing is useful when scope is large (many files, many rules); for narrow-scope single-file authoring, a single inventory file suffices. Recommendation: frame Rec 4 not as "always pair" but as "pair when scope spans >1 destination artefact with non-mechanical rules". This refinement strengthens rather than weakens Rec 4 but narrows its applicability.
- **Rec 5**: Add slash-syntax-prose-appendix variant to handoff shape (single data point in Phase 2). **Phase 3 does not produce slash-syntax prose** — this rec is orthogonal. Remains at single-confirmation.

**Summary**: Phase 3 does not push any Phase 2 recommendation to third-confirmation. It does refine Rec 4 to be scope-dependent rather than universal. The human-decision step should note that Phase 6 (context population) remains the pending third-confirmation opportunity for Recs 1 and 4.

### Phase 3-specific recommendations

**Recommendation P3-1: Fix the evaluator prompt's "Expected: exactly 13" self-contradiction before reusing this evaluator shape for future index-authoring tasks.**

Specific change: in `tasks/far-3-1/evaluator/prompt.md` (or any future catalogue extraction of this shape), change "Expected: exactly 13" to either "Expected: exactly 14 (13 live routes + 1 init placeholder)" or split into two checks: "Expected: 13 live route entries + 1 placeholder = 14 total".

Evidence: far-3-1 process-reflection-evaluator.md, single friction point.

Priority: low. Only matters if this evaluator prompt is reused. Phase 7's frameworks/README.md authoring is the most likely reuse candidate.

Estimated effort: 5 min.

**Recommendation P3-2 (deferred / watch): `generator/infrastructure-index.md` catalogue entry.**

Single data point (Phase 3). If Phase 7 (frameworks/README.md) repeats the same strip+substitute adaptation shape, promote at that time. Until then, take no action.

Evidence: far-3-1 manifest customisation #1.

Priority: low. Deferred. Phase 7 is the next check.

Estimated effort: N/A (deferred).

## Phase 1 and Phase 2 review carry-over verification

### Phase 1 findings M1/M2/M3 repeat check

- **M1 (file-count contract mismatch between manifest Section F and per-file enumeration)**: Phase 3's manifest has no Section F aggregate count — customisations are described in prose, not enumerated as counts. **Not repeated.**
- **M2 (sweep-table rationale with inaccurate evidence)**: Phase 3 has no sweep table (not a migration). **Not applicable.**
- **M3 (stale `.claude/worktrees/` comments)**: Phase 3 touched no scripts and had no `.claude/*` prose to rewrite. **Not applicable.**

All three Phase 1 Medium patterns are out-of-scope for Phase 3's task shape.

### Phase 2 findings M1/M2 repeat check

- **Phase 2 M1 (sweep-table Notes "14 script refs" inaccuracy)**: No sweep table in Phase 3. **Not applicable.**
- **Phase 2 M2 (Assumption Validation Log not updated during review)**: Spot-checked spec.md lines 67–74. A2 and A4 are correctly updated per Phase 2 review-fix. A1, A3, A5 correctly remain "Pending" as they target Phase 8, Phase 5, Phase 5 respectively — none target Phase 3. A6, A7, A8 are pre-confirmed. **No Phase 3 row needed updating. Not applicable.**

No carry-over from Phase 1 or Phase 2 findings is repeated in Phase 3. This is consistent with Phase 3's different task shape (authoring a new file, not a coordinated migration).

### Phase 2 catalogue recommendation third-confirmation status

Addressed in the Template Catalogue Recommendations section above. **No recommendation reaches third-confirmation via Phase 3.** Phase 6 is the next major candidate.

## Process observations

Phase 3 was the **cleanest phase to date** in this spec. Single iteration, no retries, no significant friction beyond one prompt self-contradiction.

**Friction patterns present**: one (L1, evaluator prompt self-contradiction).

**Friction patterns not present**:
- Phase 1's Edit-before-Read-after-cp friction: absent (no `cp` in Phase 3).
- Phase 2's zsh-glob-expansion-on-backtick-patterns friction: absent (no slash-syntax check in Phase 3 evaluator).
- Permission-denied friction: absent (Phase 3 documentation reported zero friction).

**New patterns unique to Phase 3**:
- The two-pass lesson-application audit (evaluator Phase D: presence-and-substance, then independent re-read-against-artefact). Single data point; worth watching but not yet codifiable.
- The single-context-file approach for narrow-scope authoring (one `route-inventory.md` vs Phase 1/2's inventory + gotchas pairing). Informs the refinement of Phase 2 Recommendation 4 (pair only when scope warrants it).
- The one-shell-call batch-read pattern for multiple SKILL.md frontmatters (`for r in ...; do head -20 $r; done`). Efficient; worth noting in prompt guidance for tasks that need to read N frontmatters.

**Assumption Validation Log spot check**: no log rows in scope for Phase 3. Confirmed A2/A4 remain correctly updated from Phase 2 review-fix. A1, A3, A5 correctly remain pending (not in Phase 3 scope). No stale rows.

## Items for human-decision gate

The human's decision at the human-decision step should rule on:

1. **L1 remediation**: Whether to fix the evaluator prompt's "Expected: exactly 13" self-contradiction in `tasks/far-3-1/evaluator/prompt.md` for future reusability (Phase 7 is the most likely reuse). Recommendation: yes, one-line text fix. Low priority; can be batched.
2. **L2 remediation**: Whether to add a Bootstrap group-preamble sentence now for consistency with the other five groups, or defer to Phase 4 (far-4-2). Recommendation: defer to far-4-2, which will also replace the placeholder. Either is fine — purely cosmetic.
3. **Template Catalogue signal P3-2**: Whether to pre-emptively add a `generator/infrastructure-index.md` catalogue entry on a single data point, or wait for Phase 7 to confirm. Recommendation: wait. Single data point is premature.
4. **Phase 2 review carry-over status**: Acknowledge that Phase 3 does not third-confirm any Phase 2 recommendation due to task-shape difference (authoring vs migration). Phase 6 remains the next major third-confirmation opportunity for Rec 1 and Rec 4 (refined). Recommendation: note this in the human-decision record so Phase 6's review has context.
5. **Post-Review Checklist (from MEMORY.md)**: Commit this review report file (forgotten in ~80% of cases historically). The orchestrator should stage and commit `.claude/specs/frameworks-and-routes/reviews/phase-3-review.md` as part of Phase 3 closure.

## Next step

Proceed to the human-decision step. The orchestrator should invoke the Phase 3 human-decision gate to obtain authoritative rulings on items 1–5 above. The reviewer's recommendation (APPROVE with two Lows) is a recommendation, not the verdict.
