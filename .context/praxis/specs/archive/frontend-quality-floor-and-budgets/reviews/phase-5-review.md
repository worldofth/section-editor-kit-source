# Code Review: frontend-quality-floor-and-budgets - Phase 5: Adversarial pre-read

## Summary

Phase 5 adds a fresh-context adversarial pre-read to the `design` route's Phase 3 gate. Before the human judges, the route dispatches (as a first-level `Task`) a reviewer that consumes each variant's three per-variant artefacts — detector floor findings, budget-adherence (the Phase 2 direction-contract read against measured evidence), and the motion manifest — and returns a sharpened, non-softenable, per-variant starting read the route surfaces verbatim. It is a pre-screen that sharpens the human's read; it never replaces the human commit gate.

The phase has one implementation task (qfb-5-1) and this review. Two deliverables plus a validation record:

- `.frameworks/frontend/routes/design/adversarial-pre-read.md` (new) — the reviewer prompt, disciplined by the external Impeccable finish-reviewer archetype but rebuilt for this route's three-input shape.
- `.frameworks/frontend/routes/design/SKILL.md` (surgical edit) — a new Phase 3 dispatch-wiring paragraph pair, plus a three-site reconciliation of the route's standing "does not spawn sub-agents" family of statements. This is the framework's **first** sub-agent dispatch.
- `generator/validation-evidence.md` — a main-thread behavioural-validation record with two real first-level `Task` dispatches recorded verbatim.

This is the third `conversational-skill-validation-discipline` behavioural-validation task in the spec (after qfb-2-2, qfb-4-2) and its first whose subject behaviour is a subagent dispatch rather than a main-thread response. Every load-bearing Phase 5 constraint (first-level dispatch with no intermediary orchestrator; boundary reconciliation not deletion; sharpens-never-gates; live-source consumption; byte-preservation of gate/floor/motion/contract prose; portability) was independently re-verified and holds. One Medium finding surfaced that both the evaluator and documentation missed: the SKILL wiring's handover list omits the variant HTML that the reviewer prompt's own input contract and its load-bearing `limitations` caveat depend on. One Low carries the evaluator's own observation forward.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.frameworks/frontend/routes/design/adversarial-pre-read.md` | new (~44 lines) | PASS |
| `.frameworks/frontend/routes/design/SKILL.md` | +2 paragraphs, 3 reconciliation edits (4 diff sites) | WARN (M1 — handover list omits variant HTML) |
| `.context/praxis/specs/.../qfb-5-1/generator/validation-evidence.md` | new (~197 lines) | PASS (L1 — pre-supplied 4th input; live re-read path unexercised) |
| `.context/praxis/specs/.../spec.md` | A6 AVL row: +Phase 5 partial-evidence citation, status unchanged | PASS |
| `.context/praxis/specs/.../progress/{index.yaml,session-014.md}` | session-014 registered | PASS |

## Validation Results

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | PASS | `npm run type-check` exit 0 |
| Lint | PASS | `npm run lint` exit 0 |
| Tests | PASS | `npm run test -- --run` → 134 files, 2109/2109 passing, exit 0 |
| Build | N/A | Markdown-only deliverable; no `.ts`/`.tsx`/`.php`/compiled surface touched. `git show` confirms the diff is four prose files (two framework markdown, spec.md, progress) — no source regression is structurally possible. Recorded N/A rather than run, consistent with the markdown-only scope. |

All three source gates are clean baseline (green-gate audit per `test-failures-never-out-of-scope`). The green is genuine, not "baseline-failing-but-not-ours."

## What's Good

- **Boundary reconciliation is exemplary.** The concentrated risk of this task — carving out exactly one sanctioned dispatch without dropping the no-parallel / no-sibling-delegation / no-intermediary-orchestrator constraints — was handled cleanly across all three sites. `rg -i "sub-?agent"` returns exactly one hit (the Boundaries sentence); no bare "does not spawn sub-agents" sentence survives while the route now dispatches one. No internal contradiction.
- **First-level dispatch is load-bearing in the prose, not just asserted.** The Phase 3 wiring names "a first-level `Task` this main-thread route spawns directly, with no intermediary orchestrator agent standing between this route and the reviewer, keeping agent depth at one level," and both reconciliation sites echo it. The concrete realisation (two real `agentId`-carrying Agent-tool dispatches with `tool_uses: 0`) matches.
- **Sharpens-never-gates is consistent across both deliverables.** The reviewer prompt's Disposition and Output-contract sections and the SKILL's Phase 3 paragraph both state plainly: no pass/fail, no ranking, no winner, no block/auto-reject/auto-advance, and no replacement of either real gate; the human owns the commit and may override every word.
- **Live-source consumption, not a frozen field list.** The input contract points at the live `design-floor.mjs`/`design-motion.mjs` contract comments and the live `design-contract.md` `budget-axes` vocabulary, explicitly declining a fixed axis list ("Do not assume a fixed axis list"). The `advisory: true` subtlety (stamped only on genuinely advisory findings; design-system drift rules do not set it) is carried faithfully.
- **The `limitations` caveat has its own load-bearing section** and was empirically exercised in Scenario 2 ("not captured," never "no motion"), grounded in the manifest's own verbatim `limitations` text.
- **Byte-preservation held.** The four gate sentences, the floor wiring (qfb-2-2), the motion wiring (qfb-4-2), the four-element contract, the Phase 2 direction-contract prose, and the pin schema are byte-unchanged; the diff touches only the four intended sites.
- **The Impeccable archetype was rebuilt, not copy-pasted.** The reviewer prompt correctly diverges where the spec requires (Impeccable's rebuild/fix/ship verdict → this route's no-verdict sharpening read) rather than accidentally inheriting a gate disposition.
- **Handoff chain quality is high.** The generator handoff carries a preflight path-verification, a portability grep, and a grounded Acceptance Reasoning section; the evaluator independently re-derived the floor findings and motion manifest via the real `loadDesignSystem()`/`detectHtml()` and `buildManifest()`/`resolveMotionLadder()` call paths and matched field-for-field.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None. The three High-risk Phase-5 failure modes were each independently checked and cleared:

- **First-level dispatch, no intermediary orchestrator** — the wiring dispatches a direct first-level `Task`; the validation dispatches were direct Agent-tool calls (`agentId af5bd3cccd792bb09`, `ad3687dbc0d13fc7d`), `tool_uses: 0` on each ruling out a nested 2nd-level dispatch. No orchestrator interposed. Clear.
- **Boundary reconciliation, not deletion** — all three sites reconciled; no dropped constraint; no bare "does not spawn sub-agents" sentence left standing beside a route that now dispatches. Clear.
- **Sharpens, never gates** — no pass/fail/winner/ranking/block/auto-advance vocabulary in either deliverable; the human-selects-the-reference gate and the Phase 3 gate are both preserved verbatim and named as the only two gates. Clear.

### Medium (M)

**M1 — The SKILL Phase 3 wiring's handover list omits the variant HTML that `adversarial-pre-read.md`'s input contract and its load-bearing `limitations` caveat both require.**

`SKILL.md:105` instructs the route to "Hand the reviewer that variant's Phase 2 direction-contract declaration ..., the detector floor findings ..., and the motion manifest ..." — exactly three items. But `adversarial-pre-read.md` expects a fourth:

- `adversarial-pre-read.md:7` — "expect exactly **three data artefacts plus the variant itself**"
- `adversarial-pre-read.md:17` — "Your read is built entirely from the three provided artefacts **plus the variant HTML** and direction-contract you were handed"
- `adversarial-pre-read.md:43` (Boundaries) — "You read only the three artefacts **plus the variant you were handed** for this one call"

The mismatch is not cosmetic: the reviewer's **load-bearing `limitations` caveat** (`adversarial-pre-read.md:21`) operates by comparing the manifest against the variant's markup — "When a manifest's `animations` array is empty or **looks thin against what the variant's HTML/CSS appears to author**, read that as 'not captured.'" Without the variant HTML in the handover, the reviewer can still say "empty manifest = not captured" generically, but cannot perform the specific "thin against what the HTML authors" comparison the caveat prescribes — the exact check the spec calls the Phase 5 load-bearing motion-degradation safeguard.

Corroborating evidence that the HTML is genuinely needed: in the validation record, Scenario 2 could only exercise the caveat meaningfully because the generator **disclosed the 220ms fade "outside the manifest, as context"** (`validation-evidence.md:118`) — i.e., it hand-fed the markup fact the SKILL wiring never tells the route to hand over. The generator itself notes this "mirrors how a real `design` session would hand the reviewer the variant's actual HTML alongside the manifest" — acknowledging the dependency the wiring omits.

- **Failure scenario**: In a real Phase 3 run, the route follows `SKILL.md:105` literally and hands the reviewer only the three data artefacts. A variant authors a fast, finite, sub-250ms load animation. The motion manifest comes back empty. The reviewer, lacking the variant HTML, has nothing to weigh the empty array against and either credits the variant with a `restrained` motion budget it did not earn or flags the empty capture only in generic terms — the precise mis-read the caveat exists to prevent.
- **Fix (small SKILL prose addition)**: extend the handover sentence at `SKILL.md:105` to include the variant's HTML/markup (the file the route already has open in the playground), so the wiring's handover list matches the reviewer prompt's four-input contract. Alternatively, narrow the reviewer prompt to the three data artefacts and rewrite the caveat to not depend on the HTML — but that weakens the caveat, so aligning the SKILL to the richer prompt is the correct direction.
- **Severity rationale**: Medium, not High — the caveat text is present (this is not a "missing caveat"), the pre-read still functions, and no gate/verdict semantics are involved; the defect is a two-deliverable contract mismatch that degrades one load-bearing check in real use. Medium, not Low — it touches the spec's named Phase 5 motion-degradation safeguard, and the fix belongs in this phase's review-fix rather than being deferred.

### Low (L)

**L1 — The validation record's Scenario 1 handed the reviewer a fourth convenience input beyond the wiring's contract, and both dispatches returned `tool_uses: 0`, so the reviewer's own live-re-read-of-`design-contract.md` instruction was never exercised.**

This is the evaluator's own recorded Low observation (`evaluator-result-1.md` Phase Q; Feedback block), independently confirmed here. Scenario 1's "Your inputs for this call" pre-supplied the `design-contract.md` `budget-axes` frontmatter block; combined with `tool_uses: 0` on both dispatches, the SKILL wiring's "this route does not pre-digest those contracts on the reviewer's behalf" path and the reviewer's "read the live `design-contract.md` ... at the moment you judge" instruction were never demonstrated as a live Read in either recorded dispatch. The recorded reads remain faithful, grounded, and non-fabricated — this is a validation-record completeness gap, not a deliverable defect.

- **Disposition**: already dispositioned forward. The evaluator surfaced it, the documentation step recorded it in session-014's Process Notes, and it is noted as a candidate for a future validation record (omit the pre-supplied frontmatter and let the reviewer's own Read tool exercise the live-re-read path). No action required in this phase's review-fix; carrying it explicitly so it is not lost.

Note M1 and L1 are adjacent but distinct: L1 is that the validation record over-supplied an input (masking the reviewer's own re-read path); M1 is that the SKILL wiring under-supplies an input (the variant HTML) that a real run needs. They point in opposite directions and have different fix sites (validation record vs SKILL prose).

### Process Observations

#### Common Friction Points

Effectively none. All three process reflections report clean runs. The generator's Edits landed first-try (anchors `rg`-verified before editing), both real Agent-tool dispatches succeeded first-try with on-contract returns, and the live-fixture generation via `node -e` imports worked first-try. The only friction was on the evaluator side, non-blocking (below).

#### Effective Patterns

- **Live-generated fixtures over hand-typed JSON.** The generator ran the real `loadDesignSystem()`/`detectHtml()` and `buildManifest()`/`resolveMotionLadder()` paths against committed fixtures to produce genuinely-real reviewer inputs at no extra scope cost. This made the evaluator's independent re-derivation a byte-for-byte match and is the strongest form of the `conversational-skill-validation-discipline` quote-source check.
- **Anchor-verify-before-edit.** The generator `rg -n`-verified each `old_string` anchor immediately before each Edit — zero stale-anchor retries on a four-site surgical edit.

#### Prompt Improvement Recommendations

- **Evaluator scratch-script location (from `process-reflection-evaluator.md`).** The evaluator's independent re-derivation initially failed with `ERR_MODULE_NOT_FOUND` because the scratch script lived under the session scratchpad (outside the project's `node_modules` resolution root) while importing `impeccable`. It succeeded once moved repo-internal. Recommendation routed to Section 3: any task-authored evaluator prompt that expects independent re-derivation of a generator's fixture JSON via `node -e`/scratch-script import of project wrapper functions should state that the scratch script must live inside the project tree (then be deleted). Single-reflection origin, so a note rather than a template mandate.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

qfb-5-1's prescribed `lessons` (from `tasks/index.yaml`): `[conversational-skill-validation-discipline, conversational-vs-autonomous]`. Session-014's `lessons_applied` adds the two universals `handoff-runtime-read` and `test-failures-never-out-of-scope`.

- **`conversational-skill-validation-discipline` (weight 4)** — prescribed, self-reported, and **code-confirmed**. The validation ran in the main conversation thread (the generator IS the SKILL's Phase 3 runtime for the recorded walk), the reviewer returns are reproduced verbatim (not paraphrased), and the three-layer cross-check held: generator recorded → evaluator independently re-read/re-derived every quoted source (floor findings, motion manifest, gate sentence, `limitations` text, contract vocabulary) → this review reconciles the three layers in Appendix A. Genuinely effective; this is the discipline's third clean application in the spec and its first with a subagent-dispatch subject.
- **`conversational-vs-autonomous` (weight 4)** — prescribed, self-reported, and **code-confirmed in two places**. Concretely: both dispatches are depth-one first-level `Task` calls (`tool_uses: 0`, no intermediary). In the SKILL prose: the first-level / no-intermediary-orchestrator contract is named explicitly at three sites (`SKILL.md:16`, `:105`, `:164`, plus the clarifying sentence at `:182`), making the depth-one constraint load-bearing rather than implicit. Effective and demonstrably prevented the naive-deletion failure mode the task-creation flagged as the concentrated risk.
- **`handoff-runtime-read` (weight 5)** — applied: the generator runtime-read qfb-2-1's and qfb-4-1's **latest** generator handoffs (`generator-result-2.md` in each) for the floor-findings and motion-manifest shapes rather than trusting stale task-prompt line numbers. Correct latest-iteration read.
- **`test-failures-never-out-of-scope` (weight 5)** — applied in preventive mode; all three source gates green (re-confirmed independently here).

No discrepancies. No lesson claimed-but-contradicted; no non-prescribed lesson violated.

### Suggested Actions

- **No new lesson required, but a sharpening candidate for `conversational-skill-validation-discipline` (weight 4).** This phase is the discipline's first behavioural validation whose subject is a **first-level Task dispatch** rather than a main-thread response, and it introduced a new failure axis the current lesson body does not name: over-supplying the dispatched agent's inputs (the L1 observation) can mask the SKILL's own "route does not pre-digest" contract and the reviewer's live-re-read path, producing a validation record that reads clean while never exercising the specific runtime-read behaviour under test. Consider adding a one-line clause to the lesson: *when the validated behaviour is a subagent dispatch, the recorded dispatch's inputs must match the SKILL wiring's literal handover list exactly — no convenience extras — so the dispatched agent's own runtime-read instructions are genuinely exercised.* This is a sharpening of an existing weight-4 lesson, not a new lesson; defer to the human-decision gate.
- **No weight adjustments, no deprecations, no merges** recommended. Both prescribed lessons applied cleanly at their current weights.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

- **Prompt effectiveness**: High. The task-creation reasoning intended a two-pattern generator (surgical-route-SKILL-edit discipline from `skill-implementation.md` + from-scratch reviewer authored against the Impeccable archetype) with a novel `[]`-validation behavioural-validation shape whose subject is a first-level dispatch. The generator produced exactly that, with zero deviations from the prescribed approach and two pre-approved judgement calls squarely within stated latitude.
- **Prompt issues**: The one substantive gap (M1) traces less to a template and more to the task prompt not pinning the reviewer's exact handover input list against the reviewer prompt's own input contract. The task-creation-result explicitly noted the generator prompt gave "handing it representative per-variant inputs" latitude "without pinning an exact input list" — that latitude is precisely what let the SKILL wiring's three-item handover drift from the reviewer prompt's four-input contract. A tighter task prompt would have required the two input lists to be reconciled cell-for-cell.
- **Template catalogue usage**: The `skill-implementation.md` "Content-Authoring Adaptation" (empty `context[]` + annotated runtime-read list + runtime-re-verification embedding) fit the live-drifting-sources shape well; empty `context[]` was the right call (a frozen snapshot would stale). `evaluator/prompt-markdown-only.md` was adapted with Phase Behavioural-S + a task-specific First-Level-Dispatch + Boundary-Reconciliation check + a Runtime-Re-verification-Embedding check, and correctly dropped Phase Br (no browser surface).
- **Validations accuracy**: `validations: []` was correct (markdown deliverable, no browser road-test surface, unlike the `[browser]` siblings qfb-2-2/qfb-4-2). The Phase 0 no-source-regression guard (`git status` + conditional test) honoured `test-failures-never-out-of-scope` without a vacuous mechanical suite. The one accuracy gap: the evaluator's task-specific checks did not include a **two-deliverable input-contract reconciliation** (SKILL handover list vs reviewer prompt input contract), which is why M1 slipped through both the evaluator and documentation. See Recommendation 2.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| qfb-5-1 | `templates/base/standard-pipeline.yaml` | 5 customisations (combined generator patterns; two-deliverable + validation-evidence scope; `prompt-markdown-only.md` adapted with no Phase Br + first-level-dispatch + runtime-re-verification checks; `context: []` on all steps; `documentation/deviation.md`) | No structural deviations from the adapted templates; all prescribed evaluator phases (0/S/P/Q/Behavioural-S/dispatch-check/runtime-re-verification/Po) ran. |

### Pattern Observations

Single-task phase, so the 2+-task pattern thresholds (customisation / context-removal / optional-step / handoff-format candidates) do not trigger. Cross-phase, one recurring shape is worth naming:

- **Behavioural-validation subject drift across the spec.** qfb-2-2 and qfb-4-2 validated a main-thread SKILL response via a `[browser]` road-test; qfb-5-1 validates a **subagent dispatch** via a `[]` main-thread record with real Agent-tool calls. This is now a distinct third shape (neither the plain `prompt-markdown-only.md` path nor the `[browser]`-road-test path). The task-creation-result flagged this as a Section 3 candidate; it is a real gap in the evaluator catalogue.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template**: `.context/praxis/templates/evaluator/prompt-markdown-only.md` § a new "Behavioural-Validation-of-a-First-Level-Dispatch Variant" (sibling to the existing Phase Behavioural-S guidance)
- **Change**: Codify the `[]`-validation shape whose subject is a first-level `Task` dispatch: (a) the recorded dispatch must be a direct first-level Agent-tool call with `tool_uses: 0` verified (no intermediary orchestrator, no nested dispatch); (b) the dispatch's inputs must match the dispatching SKILL's literal handover list — flag convenience extras as a finding (the L1 shape); (c) a two-deliverable input-contract reconciliation between the dispatching SKILL's handover sentence and the dispatched prompt's input contract (the M1 shape).
- **Evidence**: qfb-5-1 is the spec's first subagent-dispatch behavioural validation; M1 (SKILL handover omits the variant HTML the reviewer contract requires) and L1 (validation over-supplied an input) both slipped past the evaluator because no check reconciled the two deliverables' input lists against each other.
- **Rationale**: The two deliverables of a dispatch-wiring task are a producer (the SKILL handover) and a consumer (the dispatched prompt's input contract); like any producer/consumer schema pair, they drift silently unless a check reconciles them. A named variant makes qfb-6-1 (also `conversational-skill-validation-discipline`, likely another dispatch-shaped surface) mirror rather than re-derive the checks.

**Recommendation 2** (priority: low)
- **Template**: `.context/praxis/templates/evaluator/prompt-markdown-only.md` § the independent-re-derivation guidance (wherever a task-authored evaluator prompt asks for `node -e`/scratch-script re-derivation of generator fixtures)
- **Change**: Add a one-line constraint that the scratch script must live **inside the project tree** (not the session scratchpad) so ESM bare-specifier resolution against the project's `node_modules` succeeds first-try, and be deleted immediately after.
- **Evidence**: `process-reflection-evaluator.md` — the first re-derivation attempt failed with `ERR_MODULE_NOT_FOUND` from the scratchpad path, costing one round trip.
- **Rationale**: A one-line briefing note removes a predictable first-attempt failure for any future fixture-re-derivation evaluator; low priority (single-reflection origin, self-recovered).

---

## Appendix A — Behavioural-Evidence Reconciliation (qfb-5-1)

The third layer of the generator → evaluator → reviewer cross-check for the phase's one behavioural-validation task. Each sub-audit was run independently of the generator's and evaluator's recorded passes (re-read/re-grep, not trusted).

**A.1 — Quote-source.** The reviewer read and the reused fixture inputs recorded in `validation-evidence.md` appear verbatim in their named sources.
- **Gate sentence** quoted in the record (`validation-evidence.md` §"The SKILL surfaces the read verbatim") — independently re-read at `SKILL.md:109`; byte-identical, and outside every diff hunk.
- **Reviewer output contract** (starting read + grounding observations + ordered "what warrants the human's eye"; "Never a pass/fail line, never a ranking, never a winner") — present verbatim in the authored `adversarial-pre-read.md` §"Output contract" (lines 32-39).
- **`limitations` text** the Scenario 2 reviewer cited ("not guaranteed to be caught"; "an empty or partial animations array does not by itself prove the variant has no motion") — independently re-read verbatim from the live source at `scripts/design-motion.mjs:683`.
- **"floor violation wearing a budget-max costume"** synthesis phrase — independently confirmed present in the live `.context/frontend/subjects/wp-component-editor/design-contract.md` (not invented for the prompt).
- **Reused fixtures** (`bad-hero.html`, `clean-hero.html`, `bad-animated.json`) — confirmed present under `scripts/__fixtures__/`. (The evaluator additionally re-derived the 9-finding floor output and the 5-animation manifest field-for-field; not re-run here as the fixture inputs and source scripts are byte-confirmed.)
- Verdict: **PASS** — every quoted/attributed excerpt traces to its live source verbatim.

**A.2 — First-level-dispatch proof.** The record documents two direct first-level Agent-tool calls from the main thread (`agentId af5bd3cccd792bb09`, `ad3687dbc0d13fc7d`), each with `tool_uses: 0` ruling out a nested dispatch, and no intermediary orchestrator between the thread and the reviewer. The SKILL prose realises the same contract (`SKILL.md:105`). Verdict: **PASS** — the concrete realisation of `conversational-vs-autonomous`'s depth-one contract.

**A.3 — Sharpens-not-gates / waits-for-human.** The record shows the reviewer read surfaced verbatim into the "surfaces to human" turn, then the route reaching the **unmodified** Phase 3 gate sentence (`SKILL.md:109`) and stopping — no auto-advance on the read's strength. The simulated human-override turn accepts two of six flagged items, defers a third with a stated reason, and gives explicit approval; the human's approval, not the reviewer's read, moves the session forward. Neither recorded reviewer return contains pass/fail/winner/ranking vocabulary (independently re-scanned both verbatim blocks). Verdict: **PASS**.

**A.4 — Recording-vs-execution drift.** Spot-checked the longest recorded reviewer read (Scenario 1's per-variant return, `validation-evidence.md:54-81`) against `adversarial-pre-read.md`'s output contract: it emits a one-line starting read, per-axis grounding observations, and an ordered "what most warrants the human's eye" list — exactly the contract's three parts. No gate language inserted, no winner ranked, no pass/fail line. The Scenario 2 read honours the `limitations` caveat ("not captured," never "no motion") without fabricating a finding. Verdict: **PASS**.

**A.5 — Cross-layer parity.** The generator's recorded scenario verdicts (Scenario 1 passes; Scenario 2 passes) match the evaluator's Phase Behavioural-S verdict (no Critical/High/Medium; sub-checks S1/S3/S4/S5 confirmed, S2 N/A). Both layers agree the dispatch is first-level, the surfacing is verbatim, the framing is sharpens-not-gates, and the degradation is graceful. The reviewer layer adds M1 (a two-deliverable contract gap neither prior layer's checks were scoped to catch), which does not contradict either layer's scenario verdicts. Verdict: **PASS with a reviewer-added finding** (M1).

---

## Assumption Validation Log

The prompt's expectation for A6 is satisfied exactly. `spec.md` row **A6** (`delight` can be budgeted meaningfully beyond motion + compositional boldness) was updated to add a **Phase 5 (qfb-5-1) — partial** citation in the `Validated When` column and a substantive Outcome addition (the pre-read's per-axis budget-adherence judgement grounded in the 5-animation manifest), while the **Current Status remains `Pending`**. This is the correct partial-evidence third disposition:

- Not flipped to `Confirmed` — one main-thread simulation on fixtures is not a full close (no over-claim). ✓
- Not left wholly un-touched despite the phase exercising it (no drift). ✓

Other rows correctly untouched: A1/A2/A3/A5 remain `Pending` (the pre-read consumes prior phases' outputs but does not itself exercise flatten, orthogonality, producibility, or fan-out authoring); A4 remains `Confirmed` (Phase 2). Independently re-read the live AVL table (`spec.md:50-55`) and confirmed the A6 edit is the only row changed by qfb-5-1's commit.

## Open Coordination-Note Sweep

`rg -n 'COORDINATION-NOTE \(open\)'` over the spec's `progress/` and `tasks/` trees returns no open markers (the only hit is qfb-4-review's review-result explicitly recording "no open markers to disposition"). session-014 and the documentation handoff both confirm none to carry forward. **Nothing to disposition.**

## Portability

Re-ran the infra-driving-route Phase Po greps over both `design/SKILL.md` and `adversarial-pre-read.md`:
- `rg -i "wp-component-editor"` → zero hits (exit 1)
- `rg -i "wce-config|sek\.dev|tom-hopkins"` → zero hits (exit 1)

All references are `{target}`/`{page}`/`{variant}`/`{subject}`/`{pin-id}` placeholders. `agent-browser`/`playground`/`design:dev` appear only as permitted framework infrastructure (the SKILL carries a positive Boundaries statement naming them as the route's job), not stratum-1 subject/project-identity leaks. No portability finding.

---

## Recommendation: REQUEST_CHANGES

The phase is substantially sound: the first-ever framework sub-agent dispatch is correctly first-level with no intermediary orchestrator, the three-site boundary reconciliation is exemplary, the sharpens-never-gates contract holds across both deliverables, live-source consumption and the `limitations` caveat are honoured, all byte-preservation constraints hold, both prescribed lessons applied cleanly, the AVL A6 disposition is exactly right, and all three source gates are green.

But **M1 is a real, in-phase-fixable contract mismatch** between the two deliverables that degrades a load-bearing Phase 5 safeguard: the SKILL Phase 3 wiring hands the reviewer three artefacts, while `adversarial-pre-read.md`'s input contract and its `limitations` caveat both depend on a fourth — the variant HTML. In a real run the reviewer would be unable to perform the "empty manifest, thin against what the HTML authors" comparison the caveat prescribes. The fix is a small SKILL prose addition (extend the `SKILL.md:105` handover sentence to include the variant's markup) and should land as a review-fix before the phase is marked closed, rather than being deferred.

- **M1** — extend the SKILL Phase 3 handover list to include the variant HTML, matching the reviewer prompt's four-input contract (review-fix, this phase).
- **L1** — no code change; already dispositioned forward for a future validation record (recorded so it is not lost).
- **Section 3 Recommendations 1 & 2** — template-catalogue evolution; route to the human-decision gate, not blocking.

Once M1 is addressed, this phase is APPROVE-ready.
