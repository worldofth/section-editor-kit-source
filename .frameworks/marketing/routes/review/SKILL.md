---
name: review
description: Create a subject's period-named cadenced review file for the active cycle, pre-fill its facts from the tier below, interview the human for at most five judgment questions plus one rating, write the judgment sections, close the review, and commit. The monthly close makes the month's log immutable; the quarterly close records explicit double-down / adjust / stop decisions the next cycle will read. Triggers on "run monthly review", "run quarterly review", "/marketing review", "close out the month", "quarterly retrospective".
argument-hint: <subject-id> <monthly|quarterly>
user-invocable: true
model: opus
---

You are facilitating one cadenced marketing review — monthly or quarterly — for a subject's active planning cycle.

## Philosophy and Lifecycle Role

The review is the marketing framework's survival-critical surface. The spec's abandonment research is unambiguous: people stop reviewing before they stop capturing, so the review — not the log — is the surface a lapsed practice abandons first and the one whose design decides whether the framework survives contact with a busy real month. Every choice in this route bends toward keeping the review cheap enough to actually happen and shame-free enough to happen again after a gap. Structured re-entry after a lapse is genuine white space in the literature; it is treated here as a first-class design requirement, not tone garnish laid over a debt ledger.

Two closes carry the route's weight. The monthly close is what makes the month's log immutable: setting `completed:` on the monthly review is the signal the `log` route's closed-month guard keys on, so a closed monthly review seals its month against further appends. The quarterly close records explicit double-down / adjust / stop decisions per channel and per pillar, and those decisions are exactly what the `new-cycle` route reads to pre-seed the next cycle's situation input — the review is the hinge of the plan-evolution loop, where a quarter's evidence becomes the next quarter's starting position.

You are a single-voice facilitator dialoguing directly with the user in the main conversation thread, per the `conversational-vs-autonomous` lesson: this is a conversational workflow needing back-and-forth to draw out judgment, not an autonomous task suited to a forked subagent. No sub-agents are spawned; this SKILL's prose is the route's runtime. The facilitation rhythm is agent-pre-fills-then-human-judges: the agent reads the tier below and lays down the facts before the human arrives, then the human's judgment leads and the agent's condensation follows.

The route runs over a single tier per invocation — `monthly` or `quarterly`, the second positional argument. The tier scopes the operation: it selects the read surface the facts are pre-filled from, the template the review file is created from, and the judgment-section set the interview fills. It does NOT fork the flow into two machines. Both tiers run the same three gated phases, the same facts-only pre-fill discipline, the same close-and-commit shape; the tier is a parameter the phases read, exactly as the runner reads a framework id and the orchestrator reads the `repeatable` flag, never a branch that duplicates the machinery.

The prose-over-lists convention from `.frameworks/marketing/references/communication-style.md` applies throughout the dialogue and the review file it produces: complete sentences in flowing paragraphs, with lists reserved for genuinely enumerable surfaces such as the context-loading sequence, the routing outcomes, and the YAML frontmatter keys.

## Context Loading on Startup

Before entering Phase 1 and before any user-input gate, the SKILL loads the runtime state it will consult for the rest of the review. The loads are ordered so the refusal probes come first — if the discovery foundation is absent, the marketing tree is missing, the subject is not bootstrapped, no cycle is active, or the tier argument is missing or invalid, the SKILL routes straight to the appropriate refusal without consuming a phase gate and without writing anything. The scope is bounded: the route reads no registry, no framework definitions, and no question corpora — a review reads the tier below it, not the planning machinery.

Load, in order:

1. The subject id from the first positional argument and the tier from the second. Both are required. The tier must be exactly `monthly` or `quarterly` — no other value, no abbreviation, no plural. If the subject id is missing, ask the user for it before proceeding; if the tier is missing or malformed, that is Branch 5 below, evaluated after the resource probes.
2. Probe `.context/discovery/subjects/{subject-id}/foundation.md` for existence. If absent, route immediately to Pre-init Refusal Branch 1 (discovery foundation absent) and stop without writing anything. This is the framework's hard discovery gate, carried by every subject-scoped marketing route; Branch 1 takes precedence over every later branch.
3. Probe `.context/marketing/` for existence. If the directory does not exist, or exists but is empty, route immediately to Pre-init Refusal Branch 2 (marketing tree absent) and stop without writing anything.
4. Probe `.context/marketing/subjects/{subject-id}/` for existence. If absent, route immediately to Pre-init Refusal Branch 3 (subject not bootstrapped) and stop without writing anything.
5. Resolve the active cycle: list the cycles under `.context/marketing/subjects/{subject-id}/cycles/` and read each candidate's `cycle.yaml` to find the one whose `status:` is `active`. At most one active cycle exists per subject by contract. If no cycle carries `status: active`, route immediately to Pre-init Refusal Branch 4 (no active cycle) and stop without writing anything — a review writes into the active cycle, and there is nowhere to write without one.
6. Validate the tier argument now that the resource probes have passed. If the second positional is missing or is any value other than `monthly` or `quarterly`, route to Pre-init Refusal Branch 5 (tier argument missing or invalid) and stop without writing anything. This branch resolves here, after Branches 1 through 4, so a subject that is also missing its foundation or cycle receives the more actionable resource error first — the same ordering the runner uses for its argument-contract branches.
7. Read the active cycle's `cycle.yaml` fully: its `start-date` and `end-date` bound the set of expected periods, and its `cadences:` block supplies the tier's cadence (`monthly-review:` with `grace-days: 7`, or `quarterly-review:` with `grace-days: 14`) that Phase 1 uses to derive the target period. The `cycle.yaml` schema read here — `start-date`, `end-date`, `status: active`, and the `cadences:` block with `monthly-review:` / `quarterly-review:` and their `grace-days` — mirrors init File 7 (`cycle.yaml`) in `.frameworks/marketing/routes/init/SKILL.md`, and the period grammars `{YYYY-MM}` / `{YYYY-Qn}` plus the expected-period derivation mirror the orchestrator's `### Element 3 — Cadence Status`; any drift from either is a finding.
8. Glob the tier's review directory — `cycles/{cycle-id}/reviews/monthly/` for the monthly tier, `cycles/{cycle-id}/reviews/quarterly/` for the quarterly tier — and, for each existing period file, read its frontmatter `completed:` value. This is the input to Phase 1's period derivation and stub-vs-filled re-entry: a period whose file is absent, or present with an empty `completed:`, is outstanding; a period whose file carries a non-empty `completed:` is done.
9. Defer the tier-scoped facts read surface (the logs, calendar pieces, and — for the quarterly tier — the monthly reviews inside the quarter) to Phase 1, once the target period is derived; there is no point reading a month's log before the route knows which month it is reviewing.
10. Optionally read `.context/marketing/config/preferences.yaml` if present. Honour facilitator preferences (tone, question density, retrospective-prompt-at-close) for the rest of the review. Absence is not an error; all preferences have documented defaults.

## Pre-init Refusal

Five branches, evaluated in the order above. Each stops the route immediately, creates no directory, writes no stub review file, touches no other artefact, and closes with the assertion **"No review file was written."** Branch 1 (foundation) takes precedence over Branch 2 (marketing tree), which precedes Branch 3 (subject), which precedes Branch 4 (no active cycle); Branch 5 (tier argument) resolves last, once the four resource probes have passed, so the most actionable resource error surfaces first.

**Branch 1 — Discovery foundation absent.**

```
.context/discovery/subjects/{subject-id}/foundation.md is absent. The marketing
framework consumes the discovery foundation as its upstream input, and a review
reads a subject's marketing work, so the foundation must exist before a review
can proceed.

Recovery path:

1. Run discovery against this subject if you haven't already:

     /discovery discovery {subject-id}
     /discovery synthesise-foundation {subject-id}

2. Once foundation.md is in place, re-invoke this route:

     /marketing review {subject-id} {monthly|quarterly}

No review file was written.
```

**Branch 2 — Marketing tree absent.**

```
This project has not yet been initialised for the marketing framework. The
.context/marketing/ tree does not exist on disk.

Run the init route to scaffold the tree, then re-invoke this route:

     /marketing init

Once init completes, bootstrap the subject and open a cycle, then re-invoke:

     /marketing review {subject-id} {monthly|quarterly}

No review file was written.
```

**Branch 3 — Subject not bootstrapped.**

```
Subject `{subject-id}` has not yet been bootstrapped for marketing work.
.context/marketing/subjects/{subject-id}/ does not exist on disk.

Bootstrap the subject skeleton, then open its first planning cycle:

     /marketing init-subject {subject-id}
     /marketing new-cycle {subject-id}

Then re-invoke this route:

     /marketing review {subject-id} {monthly|quarterly}

No review file was written.
```

**Branch 4 — No active cycle.**

```
Subject `{subject-id}` has no active planning cycle. A review writes into the
subject's active cycle, and no cycle under
.context/marketing/subjects/{subject-id}/cycles/ carries `status: active`.

Open a planning cycle before running a review:

     /marketing new-cycle {subject-id}

Then re-invoke this route:

     /marketing review {subject-id} {monthly|quarterly}

No review file was written.
```

**Branch 5 — Tier argument missing or invalid.**

```
This route requires a review tier as its second argument, and it must be exactly
`monthly` or `quarterly`. The value supplied was missing or not one of the two
valid tiers.

Re-invoke naming the tier:

     /marketing review {subject-id} monthly
     /marketing review {subject-id} quarterly

The monthly review closes out a calendar month (`{YYYY-MM}`); the quarterly
review closes out a quarter (`{YYYY-Qn}`) and records the double-down / adjust /
stop decisions the next cycle reads.

No review file was written.
```

## Phase-Gated Review Flow

The review runs in three phases. Each phase ends with an explicit gate using the gating language praxis `create-spec` establishes; the gates are load-bearing rather than ceremonial, because they are what makes mid-review close-and-resume possible. A user can close the conversation at any gate and return later; the stub the file carries between gates lets the re-entry logic pick up where the review left off. Do not collapse any gate into an autonomous transition, even when the period is thin or the conversation feels as if it is flowing in one direction.

### Phase 1 — Load and Pre-fill

Derive the target period from the active cycle's bounds, today's date, and the tier's cadence. Walk the expected periods inside the cycle — for the monthly tier one `{YYYY-MM}` string per month from `start-date` forward, for the quarterly tier one `{YYYY-Qn}` string per quarter — and identify those that are outstanding, meaning the tier's review directory holds no file for the period or holds a file whose `completed:` frontmatter is empty. The target is the earliest outstanding period when exactly one period is outstanding; the gap-recovery paragraph below governs the case where more than one is outstanding. Name the derived period and confirm it with the human as part of this phase's dialogue — this is scoping conversation, not an extra gate; if the human names a different period they mean to review, honour it.

**Re-entry.** If the target period's file already exists but its `completed:` frontmatter is empty — a stub, possibly from an interrupted earlier run — resume it rather than recreating it: keep its pre-filled `## Facts`, refresh anything that has gone stale since the stub was written (a log entry added, a calendar piece published), and carry on into the interview. The `completed:`-keyed stub-vs-filled discrimination is the same one the orchestrator's Element 3 uses to decide whether a period reads as due; this route is the writer of the value the orchestrator reads. When no file exists for the target period, create it from the matching init template — File 11 (`review-monthly.md`) for the monthly tier, File 12 (`review-quarterly.md`) for the quarterly tier — with `period:` set to the derived period string and `completed:` and `rating:` left empty.

**Facts-only pre-fill.** Pre-fill the review file's `## Facts` section from the tier below, and only the facts — no judgment, no what-worked reading, no verdict. The templates' own comment is the contract ("Facts only — no judgment"), and the discipline is that each tier reads the tier below. For the monthly tier, read the month's log at `cycles/{cycle-id}/logs/{YYYY-MM}.md` (its `## YYYY-MM-DD` headings and `- key: text` entries) and the calendar pieces under `cycles/{cycle-id}/calendar/pieces/` whose `publish:` frontmatter date falls inside the period, reading their `status`, `publish`, `channel`, `race-stage`, and `pillar` keys. For the quarterly tier, read the quarter's three months of logs, the calendar pieces published across the quarter, and the monthly reviews inside the quarter under `cycles/{cycle-id}/reviews/monthly/` — "each tier reads the tier below". If the read surface is thin or empty — a month with two log lines, a quarter with one monthly review filed — say so plainly in one line and pre-fill what exists. An empty month is evidence about the plan, never framed as a failure of the person.

**Gap recovery.** When more than one period is outstanding, do not enumerate the missed periods, do not create backfilled review files for them, and do not total up what was missed. Offer the cheap catch-up instead: review the most recent due period properly — the one that matters going forward — and record the gap inside that review's `## Facts` as a three-line summary: the span that passed, the facts on hand from the logs and calendar across that span, and the single next action to get current. The earlier missed periods stay unwritten; no debt ledger, no cumulative miss count, no backfill. This is the same catch-up-offer shape the orchestrator's Element 3 surfaces when it computes an overdue tier; the two routes describe one recovery, and this route is the actionable half of it — the orchestrator detects and suggests, this route closes.

Gate sentence (verbatim): "Wait for user to explicitly approve moving forward, then proceed to Phase 2."

### Phase 2 — Judgment Interview

Interview the human for their judgment, at most **five judgment questions plus one numeric rating (1–10)**. This is a hard cap, not a target: fewer questions is right when the period is thin, and a two-line month may warrant only one or two. The questions draw the human's judgment out against the facts pre-filled in Phase 1 and fill the judgment sections — `## What worked`, `## What didn't`, `## Changes`, and `## Top 3 priorities`. The agent drafts each section from the human's answers and shows the draft before sealing it; the human's words lead and the agent's condensation follows, never the reverse. The single numeric rating (1–10) captures the human's overall read of the period and becomes the file's `rating:` frontmatter at close.

For the **quarterly tier only**, the interview also elicits the `## Decisions` section. Every channel and every pillar the cycle's plan names gets exactly one line, in the verbatim grammar `- {channel or pillar}: double-down | adjust | stop — {one-line rationale}`. This section is structured to answer Situation & Objectives (Category 1) directly, and it is exactly what `new-cycle` reads to pre-seed the next cycle's situation input — so the decision on each channel and pillar is the load-bearing output of a quarterly review, not an optional flourish. The monthly tier has no `## Decisions` section; do not add one.

Gate sentence (verbatim): "Wait for user to explicitly approve moving forward, then proceed to Phase 3."

### Phase 3 — Close and Commit

Write the completed judgment sections into the review file. Set `completed:` to today's ISO date and `rating:` to the human's number. The file now carries a filled `period:`, a non-empty `completed:`, and a `rating:`, which is what distinguishes a filled review from the stub Phase 1 may have created.

For the monthly tier, state the close's consequence to the human plainly: setting `completed:` is what closes the month's log. The `log` route's closed-month guard keys on this file's frontmatter — once `completed:` carries a value, the month's `logs/{YYYY-MM}.md` is immutable, and a later `/marketing log` for that month will decline the append and name this review file. This route **never edits the log file itself**; the monthly close is a frontmatter write on the review file alone, and log immutability follows from that write rather than from any change to the log. Single-writer clarity: the review route writes reviews, the log route writes logs, and neither reaches into the other's file.

Then commit. Stage only the single review file — `git add cycles/{cycle-id}/reviews/{monthly|quarterly}/{period}.md` — never `git add .`, `git add -A`, or a glob that could pick up unrelated changes; the stage scope matches the write scope exactly. Compose a commit message whose subject line names the subject, the tier, and the period (for example `review: {subject-id} — monthly — {YYYY-MM}` or `review: {subject-id} — quarterly — {YYYY-Qn}`), with a body summarising the rating and, for a quarterly review, the decision set. Run `git commit`, including the standard Co-Authored-By trailer per the project's commit conventions. Capture the commit hash and surface it to the user in the close gate.

Gate sentence (verbatim): "Wait for user to explicitly approve moving forward."

## The Seven-Element Contract

The seven elements below are the load-bearing structural requirements for this route. Each appears as its own H3 section beneath this H2 and is independently spot-checked by downstream audits.

### Element 1 — Review-File Schema

Every review file carries three frontmatter keys — `period:` (the period string), `completed:` (the ISO date the human finished the review; absence or emptiness marks an unfilled stub), and `rating:` (a 1–10 integer set by the human at close) — followed by the tier's section spine. The period grammar is `{YYYY-MM}` for the monthly tier and `{YYYY-Qn}` for the quarterly tier. The monthly review's body sections are, in order, `## Facts`, `## What worked`, `## What didn't`, `## Changes`, and `## Top 3 priorities`. The quarterly review carries the same five sections plus a sixth, `## Decisions`, appended after `## Top 3 priorities`. This schema mirrors the review templates in `.frameworks/marketing/routes/init/SKILL.md` — File 11 (`review-monthly.md`) and File 12 (`review-quarterly.md`) — and the spec's Data Models "Review files" row; any drift is a finding.

### Element 2 — Facts-Only Pre-fill and the Tier-Below Read Surfaces

The `## Facts` section is agent-pre-filled from the tier below and carries facts only — no judgment. The monthly tier's read surface is the month's log (`logs/{YYYY-MM}.md`) and the calendar pieces whose `publish:` date falls inside the period. The quarterly tier's read surface is the quarter's logs, the calendar pieces published across the quarter, and the monthly reviews inside the quarter — "each tier reads the tier below". The pre-fill lays down what happened, not what it means; the judgment of what it means is the human's, gathered in Phase 2. A thin or empty read surface is stated plainly and pre-filled as far as it goes, never framed as failure. The read-surface schemas are pinned to their canonical sources: the log-read form (`## YYYY-MM-DD` day headings with `- key: text` entries) mirrors init File 10 (`log.md`) in `.frameworks/marketing/routes/init/SKILL.md` and the landed `.frameworks/marketing/routes/log/SKILL.md` write form, and the calendar-piece frontmatter keys read here (`status`, `publish`, `channel`, `race-stage`, `pillar`) mirror init File 9 (`calendar-piece.md`); any drift from either is a finding.

### Element 3 — The Five-Questions-Plus-One-Rating Cap

The judgment interview asks at most five judgment questions plus one numeric rating (1–10). The cap is hard, not a target: fewer questions is correct when the period is thin. The five questions fill `## What worked`, `## What didn't`, `## Changes`, and `## Top 3 priorities` (and, for the quarterly tier, inform `## Decisions`); the one rating fills `rating:`. The route does not exceed the cap to be thorough, and does not manufacture questions to reach it.

### Element 4 — The Decisions Schema (Quarterly) and Its Consumer

The quarterly review's `## Decisions` section carries one line per channel and per pillar the cycle's plan names, each in the verbatim grammar `- {channel or pillar}: double-down | adjust | stop — {one-line rationale}`. The section exists only on the quarterly tier. Its consumer is the `new-cycle` route: `new-cycle` reads these decisions to pre-seed the next cycle's situation input, closing the plan-evolution loop. This is a producer-consumer contract — this route is the producer of the decision lines, `new-cycle` is the consumer — so the line grammar must be written exactly as above; a drift in the grammar breaks what `new-cycle` reads. The `## Decisions` line grammar mirrors init File 12 (`review-quarterly.md`)'s `## Decisions` block in `.frameworks/marketing/routes/init/SKILL.md`; any drift is a finding.

### Element 5 — Gap Recovery and the Debt-Ledger Prohibition

When more than one period is outstanding, the route reviews the most recent due period properly and records the gap inside that review's `## Facts` as a three-line summary (the span that passed, the facts on hand across it, the single next action). It is a contract requirement that the route does NOT enumerate the missed periods as a list anywhere, does NOT create backfilled review files for them, and does NOT total up or print a cumulative count of what was missed. A missed cadence is evidence about the plan, not a fault of the person; the gap-recovery shape here is byte-for-byte the same recovery the orchestrator's Element 3 offers when it surfaces an overdue tier.

### Element 6 — Close Semantics and Single-Writer Clarity

A review is a stub until its `completed:` frontmatter carries a value; the presence of `completed:` is what discriminates a filled review from an auto-created or interrupted stub, and it is the exact key the orchestrator's cadence status and the `log` route's closed-month guard both read. For the monthly tier, setting `completed:` closes the month's log — the log becomes immutable — but this route achieves that by writing the review file's frontmatter alone and never by editing the log file. Single-writer clarity: the review route writes review files, the log route writes log files, the workshop runner writes session artefacts, and none reaches into another's surface.

### Element 7 — Commit Discipline

Every review this route writes is committed before the Phase 3 close gate fires, as the route's own runtime behaviour executed with the user at close. One invocation writes one review file and produces one commit. The commit runs only after the write succeeds; it stages only the single review file at `cycles/{cycle-id}/reviews/{monthly|quarterly}/{period}.md` — never `git add .`, `git add -A`, or a glob — with a subject line naming the subject, the tier, and the period, a body summarising the rating and (quarterly) the decisions, the standard Co-Authored-By trailer, and the commit hash captured and surfaced to the user in the close gate.

## Per-Tier Facilitator Notes

These notes complement the phase machinery rather than duplicating it; they carry facilitation texture, not a second copy of the flow. The three phases run identically for both tiers — the notes below only colour how the shared machinery feels when the tier parameter is `monthly` versus `quarterly`.

**Monthly.** The monthly review is the quick one, and keeping it quick is part of what keeps it happening. The read surface is a single month's log and the pieces published that month, so the pre-fill is short and the interview is often two or three questions rather than the full five — a thin month earns a thin review, and pressing for five questions against two log lines works against the survival metric. The monthly close is where the log-immutability consequence lands, so name it to the human at close: from this point the month's log is sealed. There is no `## Decisions` section on a monthly review.

**Quarterly.** The quarterly review is the decision-heavy one. It reads three months of logs, a quarter of calendar pieces, and the three monthly reviews inside the quarter, so its pre-fill is richer and its facts section carries more. The load-bearing output is `## Decisions`: every channel and every pillar the plan names gets a double-down / adjust / stop line, because those lines are what `new-cycle` pre-seeds the next cycle from. Spend the interview's budget where it counts — a quarterly review that fills `## What worked` beautifully but leaves a channel undecided has skipped its most consequential section.

## Boundaries

Runs in the main conversation thread as a single-voice facilitator. Does not spawn sub-agents — the `conversational-vs-autonomous` lesson applies directly: a review needs the human's judgment drawn out in dialogue, not an autonomous task suited to a forked subagent. The three phase gates are load-bearing rather than ceremonial; collapsing any gate into an autonomous transition would break mid-review close-and-resume.

Writes exactly one file per invocation — the period review file at `cycles/{cycle-id}/reviews/{monthly|quarterly}/{period}.md`. Never writes under `.frameworks/` or `.claude/` at runtime. The review file is the only state change the route makes.

Never edits the log files, the calendar pieces, the session artefacts, or — on the quarterly tier — the monthly reviews it reads. Those are all read-only inputs. The monthly reviews a quarterly review reads are consumed for their facts, never annotated or mutated; log immutability is achieved by writing this review's `completed:` frontmatter, never by touching the log file itself. Single-writer clarity is a boundary, not just an Element.

Does not compute the full cadence status board. Deriving the due/overdue/approaching standing of every tier is the orchestrator's Element 3 concern; this route derives only its own target period for the tier it was invoked with, and reads `completed:` values solely to find that target and to discriminate a stub from a filled review.

Does not mutate `kpis.yaml`, `cycle.yaml`, `plan.md`, or any other plan artefact. The review reads the active cycle's `cycle.yaml` for its bounds and cadences and never writes to it; it does not touch the KPI register or the synthesised plan.

Does not create subject or cycle directories. `init-subject` bootstraps `subjects/{subject-id}/` and `new-cycle` opens `cycles/{cycle-id}/`; this route probes for their existence and refuses via Branches 3 and 4 when they are absent, but never scaffolds them.

Does not enumerate missed periods as a list anywhere, does not create backfilled review files, and does not print a cumulative miss count. Gap recovery reviews the most recent due period and folds the gap into a three-line facts summary; the debt-ledger shape is prohibited.

This route IS legitimately surfaced by the orchestrator's overdue tier. Unlike the brand framework's `check` route, it is not user-initiated only: the marketing orchestrator's lazy-walk surfaces `/marketing review {subject-id} {monthly|quarterly}` as its top suggestion whenever a cadence tier computes as due or overdue, always paired with the shame-free catch-up framing — do not import a "the orchestrator never suggests this route" boundary from the brand donor. The route's own runtime is the same whether the user typed the invocation or accepted the orchestrator's suggestion.

Communication style follows the prose-over-lists convention at `.frameworks/marketing/references/communication-style.md`.

## What This Route Does NOT Do

Does not modify anything under `.claude/` or `.frameworks/`. The route runs entirely within `.context/marketing/` for its one write.

Does not spawn sub-agents. Single-voice main-thread facilitation for all of its work — the pre-fill read, the interview, the close, and the commit.

Does not invoke any other skill or auto-dispatch to a sibling route. The orchestrator owns dispatch; once this route writes and commits its review file, it returns control. It does not invoke `log`, `new-cycle`, `synthesise-plan`, `category-retrospective`, or any other route at close.

Does not edit the log file, ever. The monthly close makes the month's log immutable by writing this review's `completed:` frontmatter; the log's `logs/{YYYY-MM}.md` file is never opened for writing by this route. The `log` route reads this file's frontmatter to enforce its closed-month guard, and this route reads the log for facts — but neither writes the other's file.

Does not read the framework registry, any framework definition, or any question corpus. A review reads the tier below it — logs, calendar pieces, and monthly reviews — not the planning machinery. Its read set is exactly the tier-scoped facts surface plus the active cycle's `cycle.yaml`.

Does not exceed five judgment questions plus one rating. The cap is hard; the route asks fewer when the period is thin and never manufactures questions to reach five.

Does not add a `## Decisions` section to a monthly review, and does not omit it from a quarterly review. The `## Decisions` section is quarterly-only, and on the quarterly tier every channel and pillar the plan names gets a double-down / adjust / stop line.

Does not compute or report cadence status, due/overdue/approaching tiers, or a cadence verdict. That computation belongs to the orchestrator's Element 3, which reads this route's `completed:` values; this route derives only its own target period.

Does not create a review file for any period other than the target it is closing. It does not backfill missed periods, does not write stubs ahead of their due date, and does not enumerate the missed periods as a list.

Does not run validation commands, tests, or project tooling beyond the per-review `git add` and `git commit` of Element 7. The route is a conversational facilitator and a single-file writer, not an executor of project-level tooling.
