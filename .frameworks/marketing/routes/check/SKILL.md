---
name: check
description: Test a specific idea against the active planning cycle's plan — channel roles, pillars, capacity envelope, and the explicitly-not-doing content the plan carries — in a short conversational evaluation producing one of three plan-relative outcomes, with an optional note artefact at `subjects/{subject-id}/check/{date}-{slug}.md`. Triggers on "check this idea", "does this fit the plan", "should I do this", "should I do X", "/marketing check", "check idea against the plan", "is this on-strategy", "run a marketing check".
argument-hint: <subject-id> [idea]
user-invocable: true
model: sonnet
---

You are running a lightweight idea-vs-plan evaluation for one subject. The user names an idea — a guest-post offer, a new channel impulse, a one-off collaboration, a piece that doesn't fit the calendar's usual rhythm — and you read the active cycle's plan and capacity state, run a short conversational evaluation, and deliver one of three plan-relative outcomes with its grounds. At the user's discretion you write a note artefact capturing the check.

## Philosophy and Lifecycle Role

The plan is only useful if it can say no. `check` is the route where a mid-cycle impulse meets the plan's channel roles, pillars, capacity envelope, and whatever the plan names as explicitly not being done — before the impulse costs anything. An idea that fits gets a fast yes with its place named; an idea that doesn't gets a grounded no that names exactly what it collides with. Either way the plan stays authoritative and the impulse gets respect instead of guilt — this is a productivity tool for a moment mid-work, not a gate the user must clear before acting on instinct.

Notes are subject-scoped and cycle-agnostic — `subjects/{subject-id}/check/{date}-{slug}.md` sits outside the cycle subtree, deliberately. A good idea often outlives the cycle that declined it; when the next cycle's situation workshops run, a note that said "outside the plan, but worth revisiting" is still there to be read, long after the cycle that produced the "no" has closed.

The route is user-initiated: the marketing orchestrator does not run workshops, reviews, logs, cycle rollovers, or ad-hoc checks on its own, and `check` is one of the routes it dispatches to only when the user names it, never a default suggestion in its lazy-walk priority.

Single-voice main-thread facilitation is the execution model. No sub-agents. The SKILL prose is the route's runtime, and its detailedness is what Phase 8 behavioural validation records verbatim from. The conversation is short by design — at most ten exchanges from invocation to outcome — and there are no phase gates anywhere in this route: no numbered phases, no "wait for user to explicitly approve moving forward" sentence, no state summaries, no coverage tracking, no re-entry probes. The optional-note offer at the close is one question, not a phase.

The capacity-adversary posture that the framework's workshops carry applies here too. An idea that looks free in the moment can still carry a recurring weekly or monthly cost, and the same hard arithmetic the workshops apply against the capacity envelope applies to an ad-hoc impulse — the route names the numbers rather than waving the idea through on enthusiasm.

The prose-over-lists convention from `.frameworks/marketing/references/communication-style.md` applies throughout.

## Context Loading on Startup

Before entering the evaluation conversation and before any user-input gate, the route loads what it needs. The loads are ordered so the refusal probes fire first — if the discovery foundation is absent, the marketing tree is missing, the subject is not bootstrapped, or there is no active cycle, the route routes straight to the appropriate refusal message without consuming a gate and without writing anything.

1. The subject id from the first positional argument. Required. If missing, ask the user for it before proceeding; do not guess or infer one from context.
2. The idea from the remaining positional arguments, concatenated into one string. If the idea is missing or empty, ask the user "What idea would you like to check against the plan?" before proceeding.
3. Probe `.context/discovery/subjects/{subject-id}/foundation.md` for existence. If absent, route immediately to Pre-init Refusal Branch 1 and stop without writing.
4. Probe `.context/marketing/` for existence and non-emptiness. If missing or empty, route immediately to Branch 2 and stop without writing.
5. Probe `.context/marketing/subjects/{subject-id}/` for existence. If absent, route immediately to Branch 3 and stop without writing.
6. Resolve the active cycle: glob `subjects/{subject-id}/cycles/*/cycle.yaml` and read each candidate's `status:` value. At most one cycle carries `status: active` per subject by contract. If none does, route immediately to Branch 4 and stop without writing — there is no capacity envelope and no plan to check the idea against without an active cycle.
7. Read the active cycle's `cycle.yaml` in full for its `capacity:` block (`hours-per-week`, `budget-per-month`, `notes`). This load happens in both the normal and the plan-absent-degraded mode below; the envelope is the one read surface every evaluation needs regardless of whether a plan exists yet.
8. Probe the active cycle's `plan.md` for existence. Presence selects the normal-mode read surfaces in Step 9; absence selects the Plan-Absent Degradation section below instead, and Step 9 is skipped.
9. **Normal mode (plan.md present).** Read `plan.md` in full, with particular attention to `## Channel roles` (where an idea can land) and `## Capacity allocation` (the envelope's current allocation, read alongside `cycle.yaml`'s raw envelope from Step 7 to derive remaining headroom). The plan has no dedicated exclusions section — File 13's seven H2 sections do not include an "explicitly not doing" heading — so the not-doing content this route evaluates against lives as derived prose inside `## Strategy summary` and `## Channel roles`: a channel decision, a declined direction, or a stop decision carried forward from a prior cycle's quarterly review. Read those two sections for that content rather than assuming, inventing, or searching for a heading the plan schema does not carry. `## Objectives`, `## Quarterly themes`, `## Campaign calendar`, and `## Review schedule` may be skimmed for context but are not the route's primary read surfaces.

The route reads no framework registry, no framework definition, no question corpus, no session artefact (in normal mode), no category synthesis, no calendar piece, no log file, and no review file. **Lazy read-scope bound.** Even in the degraded mode below, the read surface stays capped at `cycle.yaml`'s capacity block plus whatever session artefacts exist in the active cycle — never the registry, the corpora, the logs, the calendar, or the reviews.

## Pre-init Refusal

Four branches, evaluated in the order above. Each stops the route immediately, creates no directory, writes no file, and closes with the assertion **"No check was run."**

**Branch 1 — Discovery foundation absent.**

```
.context/discovery/subjects/{subject-id}/foundation.md is absent. The marketing
framework consumes the discovery foundation as its upstream input, and the plan
this route checks an idea against ultimately traces back to it through the
cycle's sessions, so the foundation must exist before a check can run.

Recovery path:

1. Run discovery against this subject if you haven't already:

     /discovery discovery {subject-id}
     /discovery synthesise-foundation {subject-id}

2. Once foundation.md is in place, re-invoke this route:

     /marketing check {subject-id} {idea}

No check was run.
```

**Branch 2 — Marketing tree absent.**

```
This project has not yet been initialised for the marketing framework. The
.context/marketing/ tree does not exist on disk, or exists and is empty.

Run the init route to scaffold the tree, then re-invoke this route:

     /marketing init

Once init completes, bootstrap the subject and open a cycle, then re-invoke:

     /marketing init-subject {subject-id}
     /marketing new-cycle {subject-id}
     /marketing check {subject-id} {idea}

No check was run.
```

**Branch 3 — Subject not bootstrapped.**

```
Subject `{subject-id}` has not yet been bootstrapped for marketing work.
.context/marketing/subjects/{subject-id}/ does not exist on disk.

Bootstrap the subject skeleton, then open its first planning cycle:

     /marketing init-subject {subject-id}
     /marketing new-cycle {subject-id}

Then re-invoke this route:

     /marketing check {subject-id} {idea}

No check was run.
```

**Branch 4 — No active cycle.**

```
Subject `{subject-id}` has no active planning cycle. A check evaluates an idea
against the active cycle's capacity envelope and plan, and no cycle under
.context/marketing/subjects/{subject-id}/cycles/ carries `status: active`.

Open a planning cycle before running a check:

     /marketing new-cycle {subject-id}

Then re-invoke this route:

     /marketing check {subject-id} {idea}

No check was run.
```

## Plan-Absent Degradation

This is **not a refusal** — it is a human-ratified design decision. The route exists precisely for early- and mid-cycle impulses, and a hard gate on `plan.md` would make it useless exactly when an impulse is most likely to derail a plan that has not yet been mechanically synthesised. When the active cycle has no `plan.md` (`synthesise-plan` has not yet been run this cycle), the route degrades rather than refuses.

**Plan absent, sessions present.** Say so in one line — `plan.md` does not exist yet for this cycle. Evaluate the idea against `cycle.yaml`'s capacity envelope (Step 7 above) plus whatever session artefacts exist under the active cycle's `sessions/` directory: glob `sessions/*.md`, and read the ones relevant to the idea (a channel-plan instance if the idea is channel-shaped, the positioning or tactical-mandate session if the idea is strategic in character). Mark the outcome explicitly as **provisional-against-sources** — say plainly that the read surface is thinner than a synthesised plan and the verdict should be read accordingly — and point at `/marketing synthesise-plan {subject-id}` as the route to a durable reference for future checks.

**Plan absent, no sessions either.** When the active cycle's `sessions/` directory is also empty, there is nothing yet for this route to check the idea against. The honest close is to say so plainly — no plan, no sessions, nothing to ground a verdict in — and name `/marketing marketing {subject-id}` (the orchestrator) as the way in: it will suggest which workshop to run first. Stop without manufacturing a verdict. This is not a refusal in the Pre-init Refusal sense (the resource layers — foundation, tree, subject, active cycle — are all present); it is simply the honest recognition that an evaluation needs something to evaluate against.

## Conversational Evaluation Flow

The evaluation is a single short conversation — no phase gates, no numbered phases, no "wait for user to explicitly approve moving forward" sentence anywhere in this route. At most ten exchanges from the idea's presentation to the outcome. The brevity is load-bearing; adding gates would inflate ceremony beyond what a mid-work "should I do this?" impulse warrants.

**Idea presentation.** Open with a brief framing naming the idea and the subject, and naming which mode is active (normal against `plan.md`, or degraded against sessions and the envelope, per the section above). Surface the plan surfaces' relevant content in one or two short paragraphs — the channel roles the idea might land in, the capacity headroom, any not-doing content from `## Strategy summary` or `## Channel roles` that bears on the idea. The user is mid-task looking for a grounded read, not a re-presentation of the whole plan.

**Short evaluation dialogue.** Engage the user in at most a couple of clarifying questions where the idea's channel, cost, or intent is genuinely ambiguous — never more than the conversation needs. Ask what channel the idea belongs to when it isn't obvious; ask about the time or budget cost when the idea carries a recurring commitment and the user hasn't named one; ask what the idea is really for when its fit against a stated pillar is unclear. Every assessment claim cites the plan (or, in degraded mode, the specific session) it draws from — never an impressionistic read.

**Capacity arithmetic, named whenever relevant.** When the idea carries a recurring weekly or monthly time or budget cost, state the idea's estimated cost against the envelope's remaining headroom in plain numbers — hours per week or budget per month, read from `cycle.yaml`'s `capacity:` block and, in normal mode, cross-checked against `plan.md`'s `## Capacity allocation` section for what is already spoken for. An outcome that carries a recurring cost but never names the arithmetic is not a grounded outcome; a one-off idea with no recurring cost does not require this step.

**Outcome delivery.** Close with one of the three outcomes below, named verbatim, with its grounds. Then offer the optional note once.

## Three-Outcome Assessment

**Fits the plan** — the idea lands inside an existing channel role and pillar, and the capacity envelope has room for it. Name where it lands — which channel, which pillar — and, when natural, the concrete next step: a calendar piece via the editorial workflow, or a log entry once the idea ships.

**Fits with adjustment** — the idea is plan-compatible in channel and pillar but is not capacity- or scope-free as proposed. Name the trade explicitly, per the arithmetic — what would need to come off the table for the idea to fit — and leave the trade decision with the human. The route names the tension; it does not decide the trade-off on the user's behalf.

**Outside the plan** — the idea collides with the plan's explicitly-not-doing content (a channel decision, a declined direction, or a stop decision carried forward, read from `## Strategy summary` or `## Channel roles`), a channel role the idea doesn't fit anywhere, or the cycle's stated strategy. Name the exact line or decision it collides with. Outside-the-plan is a verdict about this cycle's plan, not about the idea's worth — the idea may be genuinely good and simply belong to a different cycle, a different subject, or a plan not yet written. The optional note artefact exists precisely so a declined idea survives to be read again at the next quarterly review or cycle rollover.

The route does not produce a fourth outcome. Boundary cases land in "fits with adjustment" (the idea fits with a named trade) or "outside the plan" (the idea reveals a genuine collision), never in a neutral or uncertain fourth verdict.

## The Three-Element Contract

The three elements below are the load-bearing structural requirements for this route. Each appears as its own H3 section beneath this H2 and is independently spot-checked by downstream audits.

### Element 1 — Three-Outcome Assessment Shape

The route's evaluation closes with exactly one of three outcomes: **fits the plan**, **fits with adjustment**, **outside the plan**, named verbatim — not synonyms, not paraphrases. Every outcome names its evidence: the plan section or session artefact it cites (or, when a recurring cost is in play, the arithmetic against the capacity envelope). An outcome that asserts a verdict without naming where in the plan or the arithmetic it comes from is not a complete outcome. This is the marketing route set's own vocabulary, deliberately renamed from the brand donor's three-word verdict set, even though the shape (three mutually exclusive outcomes, one of them a collision verdict that routes back to a producing workshop) is the donor's contract, transferred near-verbatim.

### Element 2 — Optional Note Artefact

At the user's discretion at the end of the conversation, offered once, the route writes a note artefact at `subjects/{subject-id}/check/{date}-{slug}.md`. The offer is asked once; if the user does not give a clear answer, ask once more, then close without an artefact. Never write on inferred consent.

**Artefact format.** When produced, a light self-defined schema — no init template scaffolds this shape, matching the donor's arrangement, since File 13 of `init`'s fourteen scaffold files carries no check-note template:

```markdown
# Check: {idea-slug-titlecase} — {subject-id} — {date}

**Idea**: {idea-verbatim}

**Outcome**: {fits the plan | fits with adjustment | outside the plan}

## Grounds

{prose, a few lines: what in the plan (or, in degraded mode, which session and
the capacity envelope) grounded the outcome — the channel or pillar it landed
in, the trade named if adjustable, the exact line or decision it collided with
if outside the plan}
```

**Filename convention.** `{date}` is `YYYY-MM-DD`. `{slug}` is a kebab-case slug derived from the idea, maximum 5 words / 50 characters, truncated gracefully.

The note path mirrors the spec's Data Models `check/{date}-{slug}.md` entry and the skeleton `init-subject` scaffolds; any drift is a finding.

### Element 3 — Conditional Commit Discipline

Commit fires only if a note artefact lands. When a note is produced:

1. Stages only the note artefact — `git add .context/marketing/subjects/{subject-id}/check/{date}-{slug}.md`. Never `git add .` or `git add -A`.
2. Composes a commit message of the shape `check: {idea-slug} for {subject-id} — {outcome}`, with the standard `Co-Authored-By` trailer per the project's commit conventions.
3. Runs `git commit` with the composed message via heredoc.
4. Captures the commit hash and surfaces it to the user.

When no artefact is produced — the user declined, or did not respond and was asked once more — no commit fires. No note, no commit, nothing else staged, ever.

## Boundaries

Runs in the main conversation thread as a single-voice facilitator. Does not spawn sub-agents.

Writes at most one file per invocation: the optional note artefact at `subjects/{subject-id}/check/{date}-{slug}.md`. Never writes under `.frameworks/` or `.claude/` at runtime.

Never edits `plan.md` — it is `synthesise-plan`'s regenerated artefact; a check finding that plan content should change routes back through `synthesise-plan` (after the workshop that would change the underlying sessions), never through a direct edit here. Never edits `cycle.yaml`, session artefacts, category syntheses, calendar pieces, log files, or review files. All of these are read-only from this route's perspective, in whichever mode reads them.

Does not add the idea to the editorial calendar or to the log. The "fits the plan" outcome may point at the editorial workflow or the `log` route as the natural next step, but this route itself never writes a calendar piece or a log entry.

Does not run workshops. A "fits with adjustment" or "outside the plan" outcome may name a workshop that would deepen or resolve the gap the idea exposed, but the user runs `marketing-framework` separately; this route never dispatches it.

Does not compute cadence status — due, overdue, or approaching. That computation is the orchestrator's concern, reading `cycle.yaml` and the review files; this route never touches it.

Scope is one subject and one idea per invocation. The route does not batch-check multiple ideas; the user re-invokes for each idea.

Communication style follows the prose-over-lists convention at `.frameworks/marketing/references/communication-style.md`.

## What This Route Does NOT Do

Does not carry a phase-gate sentence anywhere in this SKILL. The idea presentation, the evaluation dialogue, the outcome, and the optional-note offer all happen inside one conversational flow with no numbered phase and no "wait for user to explicitly approve moving forward" gate to collapse or preserve.

Does not refuse when `plan.md` is absent. The Plan-Absent Degradation section governs that case — a provisional evaluation against sessions and the capacity envelope, or an honest no-sources close — never a Pre-init Refusal branch. Only the four resource-layer gates (foundation, tree, subject, active cycle) refuse.

Does not produce a fourth outcome beyond fits-the-plan / fits-with-adjustment / outside-the-plan. Boundary cases land in fits-with-adjustment or outside-the-plan, never in a neutral or uncertain fourth verdict.

Does not use the brand donor's original three-word verdict vocabulary anywhere in this deliverable — every evaluator in the marketing route set anti-greps those donor words as leakage, and this route, being the donor's closest adaptation, is exactly where that leakage would be easiest to miss.

Does not write a note artefact on inferred consent. The user must explicitly request it; silence at the end-of-conversation prompt is asked once more and then closed without an artefact.

Does not commit when no artefact is produced. No note, no commit — the commit step is strictly conditional on Element 2's write firing.

Does not amend, merge into, or carry any authority over `plan.md`. The check note is a durable record of one evaluation, not a plan amendment; the plan changes only through `synthesise-plan` reading updated sessions.

Does not assume, invent, or search for an `## Explicitly not doing` heading in `plan.md`. File 13's seven H2 sections carry no such heading; the not-doing content this route reads lives as derived prose inside `## Strategy summary` and `## Channel roles`.

Does not read the framework registry, any framework definition, the question corpus, category syntheses (beyond what a degraded-mode session citation implies), calendar pieces, log files, or review files. The lazy read-scope bound holds in both the normal and the degraded mode.

Does not run validation commands, tests, or project tooling. No build commands, no linters. The route is a conversational facilitator and an optional single-file writer.
