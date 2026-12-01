## Contemplative Pause — Phases 1, 2, 3 — 2026-03-18

Reflecting on the first three phases of praxis-v2 after building the template library (Phase 1), the thin orchestrator and generic subagent (Phase 2), and the task authoring pipeline with its end-to-end validation run (Phase 3). Twenty-one sessions, sixteen task passes, three superseded tasks, three review-fix cycles, one deviation. The foundation is laid and the system has been proven to work end-to-end. Time to step back and see what's emerged.

---

### The Shape That Emerged

The most striking pattern across these three phases is the gap between what was planned and what actually mattered. The spec imagined a system where the hard part would be the generic subagent replacing named agents — assumption A1, "prompt-based constraints are adequate replacements." In practice, the generic subagent was never the challenge. Session 20 shows a `general-purpose` Task tool call receiving a coding prompt and executing cleanly. The coding quality was "comparable to the current coding-agent." The real work — the thing that consumed the most thought and produced the most refinement — was the composition layer. How templates are selected, how they reference each other, how the orchestrator resolves dynamic context paths, how handoffs flow between steps. The composition diagram alone is 325 lines. The create-tasks skill needed a seven-phase conversational process with a human-in-the-loop composition dialogue. The generic subagent, by contrast, needed no definition file at all.

This is a useful lesson about where complexity lives in agent systems. It's not in the executing agent — give it clear instructions and it performs. It's in the machinery that produces those instructions. The template library, the composition logic, the pipeline definitions — this is where ambiguity breeds and where decisions compound. The spec got the architecture right (thin orchestrator, rich task folders) but underestimated how much of the total system weight would shift from "agents making runtime decisions" to "humans and authoring tools making creation-time decisions." That shift is the point, but it has implications for Phase 4's review system and Phase 5's create-spec updates.

### What Worked Consistently

The build-in-parallel, validate-at-phase-boundary rhythm proved effective. Phase 1 had eight extraction tasks that could mostly run independently (sessions 1-8), then a review that caught two real issues (dead template, vague cutover instructions). Phase 2 had five tasks with more dependency chains, reviewed and fixed (session 15). Phase 3 pushed through the authoring pipeline and validated with a real execution. Each cycle tightened the system.

The decision to keep templates self-contained — each carrying its own copy of shared concepts rather than using inheritance or shared partials — has aged well across three phases. When the Phase 3 review-fix needed to restructure the validation template's output format (session 21), it was a local change to one file. No ripple effects, no broken inheritance chains. The premature-abstraction lesson, applied at the template level, prevented exactly the coupling that would have made iterative refinement expensive.

The supersession pattern in Phase 3 deserves attention. Tasks pv2-3-3, pv2-3-4, and pv2-3-5 were designed as a sequential pipeline test: run a test feature through create-spec, then create-plan, then create-tasks. But by the time those tasks were reached, the `section-selector-enhancement` spec already existed from real work on the project. Rather than creating a synthetic test feature, the execution was rerouted to use the real spec — which meant pv2-3-3 through pv2-3-5 were superseded by pv2-3-6's integration with actual artifacts. The system bent to reality rather than forcing reality to match the plan. Three tasks were superseded, and the end-to-end test was stronger for it because it used real data.

### The Conversational-vs-Autonomous Boundary

This lesson (weight 4, the highest along with out-of-scope-validation) has proven to be the single most important architectural constraint. It appeared in five sessions and shaped both the orchestrator design and the authoring pipeline. The critical insight, refined across v1.0.0 through v1.3.0, is about agent depth: subagents must be first-level Task tool calls, never nested. This constraint drove the entire work-next architecture — the orchestrator is a conversational skill that spawns subagents directly, not an autonomous agent that delegates.

But there's a tension here that hasn't been fully resolved. The parallel execution path (session 13, 576 lines) describes a wave-based dispatch architecture where the orchestrator spawns one subagent per task per pipeline step, waits for all to complete, then proceeds to the next step. This keeps agent depth at one level, but it means the orchestrator's conversational context must hold the state for N parallel tasks simultaneously. For a batch of 4-5 independent tasks, that's manageable. For larger batches, the orchestrator itself becomes the context bottleneck — the very problem the thin orchestrator was designed to avoid.

The Phase 2 review (session 15, finding M1) already flagged the parallel dispatch section as "vague" and forced a rewrite. The rewritten wave-based model is clearer, but the fundamental tension remains: parallel execution multiplies the state the orchestrator must track, and there's no mechanism yet for the orchestrator to offload that state. Phase 6's context monitoring may surface this as a measurable problem, but it's worth noting now as a potential pressure point.

### Assumption Validation — What We Know Now

Session 20 provides partial validation data for several assumptions:

**A1 (prompt-based constraints)**: Partially confirmed. The generic subagent with a coding prompt produced correct, minimal code. The validation agent correctly read commands from config rather than hardcoding. But the real test of A1 — whether a generic agent will *not* edit files when given a validation-only prompt — hasn't been explicitly tested yet. The prompt said "don't modify files" and the agent complied, but that's one data point with a cooperative agent on a trivial task. The adversarial case (complex task where the agent is tempted to "just fix this one thing" during validation) remains untested.

**A4 (handoff artifacts)**: Confirmed for a simple pipeline. The documentation agent successfully consumed coding and validation handoffs to write an accurate progress entry. But this was a 3-step pipeline with no retry, no out-of-order signals, and no scout. The handoff pattern hasn't been tested under stress.

**A6 (context window stats)**: Partially confirmed. Stats were collected in all three handoff index entries (21k, 26k, 22k tokens; 5%, 13%, 11% window). The numbers are reasonable and diagnostic. But no task has hit the 75% threshold yet, so the heuristic hasn't been exercised.

**A2 (template composition manageability)**, **A3 (scout effectiveness)**, **A5 (frozen snapshots)**: Still pending. A2 has been exercised only by the developers of the system, not by the system itself authoring tasks for a novel feature. A3 hasn't been tested at all — the end-to-end test deliberately skipped the scout step. A5 requires Phase 4's review infrastructure.

### What's Being Deferred

The scout agent is the most significant untested component. It has a template (session 6), a handoff format, and a place in the pipeline, but it has never executed. Every test task so far has been low-complexity with "skip scout" recommendations. This is fine for validation purposes — you test the critical path first — but it means the scout's effectiveness is entirely theoretical. Phase 4 and beyond should prioritize a task where scouting matters: a complex task with 8+ proposed context files where some are genuinely irrelevant.

The review-as-task pattern (Phase 4) is designed but untested. The current review system works well enough — three review cycles completed across three phases, each catching real issues. But the spec envisions reviews that are generative: they can create new tasks, spawn sub-phases, and evolve templates based on findings. This is a significant step up from the current model where review findings are fixed inline or deferred manually. The generative capability is the most ambitious part of the remaining work.

The `meta-application` lesson (weight 2) noted during the bootstrap phase has become deeply relevant. Building the praxis framework is the most complex test of the praxis framework. Every template we wrote was authored using the skills those templates will eventually replace. Every review cycle tested the review patterns that Phase 4 will formalize. The system is validating itself as it's being built, and the question is whether this creates blind spots — are we designing the system to be good at building itself, rather than good at building arbitrary features?

### What the Reviews Revealed

Three review cycles produced an interesting pattern. Phase 1's review (session 9) caught a dead template and vague cutover instructions — structural issues. Phase 2's review (session 15) caught architectural vagueness in parallel dispatch and missing metadata in error recovery — design issues. Phase 3's review (session 21) had the human skip all original findings and instead request two changes based on their own experience using the system — a validation template output format fix and a missing commit step in create-tasks.

The trajectory from "reviews catch structural problems" to "reviews catch design gaps" to "humans override review findings with experiential feedback" is telling. It suggests the review system is most valuable early in a phase when structural errors are common, but becomes less useful as the work matures and the important feedback comes from actually using the system. This has implications for Phase 4's review redesign: the generative review model should weight human experiential feedback heavily, not just automated finding detection.

### Tension: Documentation Weight vs. Execution Simplicity

The template library is comprehensive — 23+ template files covering coding, validation, documentation, review, scout, browser testing, and handoff formats. The composition diagram is 325 lines. The task folder schema, manifest schema, and handoff index schema are three separate reference documents. The create-tasks skill has seven phases. This is a lot of authoring infrastructure for what ultimately produces a four-step pipeline (scout → coding → validation → documentation) executed by generic subagents.

The question is whether this documentation weight will feel proportionate as the system matures. Right now, each template was carefully extracted from existing agents and represents real workflow knowledge. But as lessons accumulate and templates evolve, there's a risk that the template library becomes its own maintenance burden — exactly the kind of "thick" infrastructure the spec was designed to eliminate. The frozen-snapshot comparison in Phase 4 is supposed to address this by surfacing templates that don't match execution reality, but it's worth watching for signs that we've traded thick agents for thick templates.

### New Potentials

The end-to-end test in session 20 validated something the spec didn't explicitly call out: the handoff artifacts create a complete audit trail. Every step's output is preserved, with context window statistics and timestamps. This is more than diagnostic data — it's a dataset for understanding how agent work actually happens. Over time, handoff archives across many tasks could reveal patterns about which template selections produce the best outcomes, which context files are consistently approved or rejected by scouts, and which pipeline step configurations lead to fewest retries.

The supersession pattern (three tasks superseded in Phase 3) also suggests a potential feature: the ability for the system to recognize when existing artifacts satisfy a planned task's intent and automatically supersede it. Right now this was a human judgment call. An automated version could save authoring effort on tasks that reality has already resolved.

### What Remains Uncomfortable

The system has been tested on exactly one real task execution (session 20, adding `image` and `description` to `SectionConfig`). That task was deliberately chosen to be simple — 30 minutes estimated complexity, 3-step pipeline, no scout, no retry, no out-of-order signals. The system performed well on this task, but the hard cases — complex multi-file refactors, browser testing integration, review-generated sub-phases, parallel batch dispatch — are entirely ahead of us.

The assumption validation log in the spec hasn't been updated since creation. Six assumptions at "Pending" status, despite three of them having partial data from session 20. This is a process gap — the pause/review cycle should trigger assumption status updates.

**Suggested Actions:**
- Update the assumption validation log in spec.md with partial data from session 20 (A1, A4, A6 all have evidence now)
- Prioritize a scout-inclusive task early in Phase 4+ to validate assumption A3
- Watch the parallel execution context pressure as batch sizes grow — consider whether the orchestrator needs a state offloading mechanism
- Consider whether template evolution (Phase 4's frozen-snapshot comparison) should be scoped tightly to prevent the template library from becoming its own maintenance burden

---
