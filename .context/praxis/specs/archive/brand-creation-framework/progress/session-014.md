# Session 14 - 2026-06-06

## Task: bcf-5-1 - Author brand state-aware orchestrator SKILL
**Status**: passed
**Complexity**: 2hr

## What was done

The generator authored `.frameworks/brand/routes/brand/SKILL.md` — a state-aware orchestrator SKILL that mirrors the discovery framework's orchestrator shape with three documented brand-specific extensions. The SKILL comprises 205 lines of markdown frontmatter + structured sections implementing registry validation, pre-init refusal on two branches, lazy-walk suggestion flow with six priority steps, three-element contract (Lazy-Walk Suggestion Priority, Acceptance and Deviation Handling, Between-Framework Handoff), Boundaries, and What This Route Does NOT Do. The evaluator verified structural integrity, pattern parity against discovery's orchestrator, lazy-context-loading discipline compliance, and cross-source schema parity across all referenced paths and counts.

**Files created:**
- `.frameworks/brand/routes/brand/SKILL.md` — 205 lines; YAML frontmatter + H2/H3 section spine
- `.frameworks/brand/routes/brand/` directory created to house the SKILL

The deliverable was authored by the generator step in the bcf-5-1 pipeline, evaluated by the evaluator step, and is now being documented by this documentation step without any code modifications.

## Why this structure is correct

The orchestrator is the top-level entry point for the brand framework's `/brand` command dispatch surface. It implements the work-next analogue for brand: load cheap context once, present state summary plus content-surface excerpt plus suggested-next-framework in one response, dispatch on user acceptance with no ceremonial acknowledge gate between the summary and the suggestion. The three brand-specific extensions beyond discovery's orchestrator are load-bearing: (1) the multi-directory content-surface excerpt spanning sessions/, syntheses/, check/, and foundation-impact/ rather than sessions-only allows the orchestrator to track the most-recent user interaction across all brand-work types; (2) the two-branch pre-init refusal (foundation absent → run discovery; brand tree absent → run `/brand init`) ensures the orchestrator does not attempt to operate on incomplete preconditions; (3) the explicit treatment of check and foundation-impact as user-initiated-only routes (NOT in the lazy-walk default priority) separates systematic workshop progress from ad-hoc opportunistic work. The registry-shape validator defends against corruption at the discovery-to-brand boundary by asserting byte-exact counts and schema fields.

## Decisions made

The evaluator identified one Low-severity finding: steps 2 and 3 in Context Loading probe brand-tree before foundation, but the Pre-init Refusal section correctly states Branch 1 (foundation check) takes precedence over Branch 2 (brand-tree check). The authoritative statement is clear in the Pre-init Refusal section, and this is a minor prose inconsistency rather than a behavioural bug. The pass verdict was issued because the correct precedence rule is unambiguously documented where it matters most — in the pre-init section itself — and the orchestrator's actual runtime would follow the documented precedence. The generator's acceptance-reasoning section provides substantive enumerations with line citations, full verification audit of all claimed elements, and explicit cross-source discipline checks.

## Validations

No mechanical validations apply to this task. The evaluator confirmed:
- Markdown-only variant applies (praxis infrastructure authored for this project's brand workflow)
- Structural verification (S1–S7): file presence, frontmatter shape, required H2/H3 spine, Context Loading 11-step sequence, Pre-init Refusal two-branch shape, The Three-Element Contract H3 sub-sections, Boundaries + What-Route-NOT-Do required statements all present
- Pattern parity (P1–P3): structural shape identical to discovery's orchestrator; frontmatter field set matches discovery exactly; registry-schema values match init SKILL byte-for-byte (24 frameworks, [verbal, visual, system], 9/9/6 counts, per-entry {id, category, status, weight, summary, file})
- Qualitative review (Q1–Q5): lazy-context-loading discipline preserved with ≤3 framework reads per invocation; no-acknowledge-gate discipline confirmed; single-voice main-thread operation documented; brand-extension justifications present; registry-shape validator named with specific checks and refusal path

**Type-check**: not-applicable
**Lint**: not-applicable
**Test**: not-applicable
**Build**: not-applicable
**Browser**: not-applicable
**Overall**: passed

## Lessons applied

`conversational-vs-autonomous` — The orchestrator runs in the main conversation thread without spawning sub-agents. It does not delegate facilitation to autonomous workers and does not run inline sessions. The dispatch boundary is the explicit slash-command surface (the route file itself at `.frameworks/brand/routes/brand/SKILL.md`), not inline invocation from other routes. The load-bearing no-acknowledge-gate discipline reinforces the single-voice main-thread shape: the orchestrator's runtime is one response containing state summary + content-surface excerpt + suggestion, with dispatch on explicit user acceptance, not intermediate approval gates. This reinforces the praxis pattern of conversational work that dialogues with the user without fragmenting across multiple speaker turns or sub-agent invocations.

## Brand-specific orchestrator extensions

The evaluator verified all three documented brand extensions:

1. **Multi-directory content-surface excerpt** (Context Loading step 10, spanning sessions/ + syntheses/ + check/ + foundation-impact/): The discovery orchestrator reads from sessions-only. The brand orchestrator's content-surface must reflect whichever artefact the user touched most recently, regardless of which directory it lives under. Sessions are systematic (workshop-loop commits), syntheses are category-closing artefacts, check and foundation-impact are ad-hoc user-initiated work. Mtime tie-breaking with priority ordering (sessions > syntheses > check > foundation-impact) ensures the most-recent meaningful artefact is excerpted.

2. **Two-branch pre-init refusal** (Pre-init Refusal section): The brand framework consumes the discovery foundation as its upstream input, so the foundation must exist before brand work can proceed (Branch 1). Additionally, the brand tree itself (at `.context/brand/`) must be initialised by `/brand init` (Branch 2). The precedence rule is explicit: Branch 1 fires first if both conditions are absent, ensuring users run discovery foundation work before brand work.

3. **Check and foundation-impact as user-initiated-only routes** (Element 1 anti-clause, lines 131–133): These two routes differ from the workshop framework loop. Check is a single-shot conversational test ('Does this idea fit the brand?'); foundation-impact is on-demand comparison ('How has the foundation changed?'). The lazy-walk priority's six steps do not include them. The orchestrator dispatches to them when the user explicitly names them (for example, 'I want to run check on this tagline' or 'run foundation-impact'), not as default suggestions. This separates systematic workshop progress (the six lazy-walk priority steps) from ad-hoc opportunistic work.

## Next action

The next eligible task is bcf-5-2: Author shared brand-framework per-framework runner SKILL. It depends on bcf-5-1 (this task) and will implement the actual framework-execution machinery that the orchestrator suggests to the user. The runner will handle the session commit logic, the re-entry discipline, the Logic-vs-Treatment tagging at framework-close, and the per-framework artefact authoring.
