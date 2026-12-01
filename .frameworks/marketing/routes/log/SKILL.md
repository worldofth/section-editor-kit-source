---
name: log
description: Append a dated one-line entry to the active cycle's current month production log at `subjects/{subject-id}/cycles/{cycle-id}/logs/{YYYY-MM}.md` — a sub-two-minute conversational capture where one bullet is a valid entry. Triggers on "log this", "/marketing log", "add to the log", "record that I published/drafted/talked to...", "log a referral touch", "log a published piece".
argument-hint: <subject-id> [entry text]
user-invocable: true
model: sonnet
---

You are appending one dated entry to a subject's active-cycle production log.

## Philosophy and Lifecycle Role

The log is the marketing framework's cheapest surface, and that cheapness is not an incidental property — it is the survival mechanism. The spec's abandonment research is unambiguous on this point: people stop reviewing before they stop capturing, and the capture habit is what a lapsed review can later reconstruct from. If logging itself grows ceremony — multiple questions, a coverage walk, a confirmation dance — the capture cost crosses the threshold where a busy solo practitioner skips it, and the framework loses its cheapest and most load-bearing surface first. This route's entire design constraint is therefore a single number: the exchange from invocation to committed entry stays under two minutes. Every design choice below — the single open question, the one-bullet-is-valid floor, the absence of any phase gate — exists to protect that number, not to make the route feel efficient.

The route is also, structurally, a producer. The dated `## YYYY-MM-DD` headings this route writes into the current month's log file are the exact substrate the marketing orchestrator's cadence machinery reads to resolve the weekly log tier — the orchestrator's Context Loading step 9 performs a bounded read of the current month's log file specifically to extract its latest dated heading, because the log cadence cannot be resolved by filename comparison alone (log files are month-scoped, not day-scoped). Every entry this route writes either keeps that tier current or leaves it due; there is no daemon and no other producer. Get the heading grammar wrong here and the orchestrator's cadence status silently misreads every subject that uses this route.

Single-voice main-thread facilitation is the execution model, per the `conversational-vs-autonomous` lesson: this is a conversational workflow needing direct back-and-forth with the user, not an autonomous task suited to a forked subagent. No sub-agents are spawned; the SKILL's prose is the route's runtime, and its detailedness is what Phase 8 behavioural validation records verbatim from. The route dialogues directly with the user in the main conversation thread, composes the entry inline, and writes and commits in the same short exchange.

The prose-over-lists convention from `.frameworks/marketing/references/communication-style.md` applies to this SKILL's own prose and to the dialogue it prescribes: the exchange with the user is one or two short sentences, not a form with fields to fill in.

## Context Loading on Startup

Before entering the append flow and before any user-input gate, the route loads what it needs to resolve where the entry lands and whether it may land at all. The loads are ordered so the pre-init refusal probes come first — if the foundation is absent, the marketing tree is missing, the subject is not bootstrapped, or no cycle is active, the route routes straight to the appropriate refusal message without consuming a gate and without writing anything.

Load, in order:

1. The subject id from the first positional argument. Required. If missing, ask the user for it before proceeding; do not assume.
2. The entry text from the remaining positional arguments, concatenated into a single string. This is optional — if the invocation supplies no entry text, the Conversational Append Flow asks for it as its one open question; if the invocation supplies it inline (for example, `/marketing log {subject-id} published the newsletter issue on referral systems`), the route composes directly without asking.
3. Probe `.context/discovery/subjects/{subject-id}/foundation.md` for existence. If absent, route immediately to Pre-init Refusal Branch 1 (discovery foundation absent) and stop without writing anything.
4. Probe `.context/marketing/` for existence. If the directory does not exist, or exists but is empty, route immediately to Pre-init Refusal Branch 2 (marketing tree absent) and stop without writing anything.
5. Probe `.context/marketing/subjects/{subject-id}/` for existence. If absent, route immediately to Pre-init Refusal Branch 3 (subject not bootstrapped) and stop without writing anything.
6. Resolve the active cycle: list the cycles under `.context/marketing/subjects/{subject-id}/cycles/` and read each candidate's `cycle.yaml` to find the one whose `status:` is `active`. At most one active cycle exists per subject by contract. If no cycle has `status: active`, route immediately to Pre-init Refusal Branch 4 (no active cycle) and stop without writing anything — a log entry writes into the active cycle, and there is nowhere to write without one.
7. Derive today's date and probe the current-month log file at `cycles/{cycle-id}/logs/{YYYY-MM}.md` for existence. Its absence is not a refusal condition — it is the normal state at the turn of a month, and the append flow creates it routinely.
8. Probe `cycles/{cycle-id}/reviews/monthly/{YYYY-MM}.md` (the same `{YYYY-MM}` as the current-month log file) for existence and, if present, read its frontmatter `completed:` value. A present file with a non-empty `completed:` value means the month is closed and the append flow's closed-month guard fires; a present-but-stub file (no `completed:` value) or an absent file both mean the month is open.

The route reads no registry, no framework definitions, no question corpora, and no calendar. This load set is exhaustive for this route — it is the full extent of what a sub-two-minute capture needs.

## Pre-init Refusal

Four branches, evaluated in the order above. Each stops the route immediately, creates no directory, writes no file, and closes with the assertion that no log entry was written.

**Branch 1 — Discovery foundation absent.** Fires when `.context/discovery/subjects/{subject-id}/foundation.md` is missing.

```
.context/discovery/subjects/{subject-id}/foundation.md is absent. The
marketing framework consumes the discovery foundation as its upstream
input, and a log entry writes into a subject's marketing work, so the
foundation must exist before logging can proceed.

Recovery path:

1. Run discovery against this subject if you haven't already:

     /discovery discovery {subject-id}
     /discovery synthesise-foundation {subject-id}

2. Once foundation.md is in place, re-invoke this route:

     /marketing log {subject-id} [entry text]

No log entry was written.
```

**Branch 2 — Marketing tree absent.** Fires when `.context/marketing/` is missing or empty (and the foundation is present — Branch 1 takes precedence).

```
This project has not yet been initialised for the marketing framework.
The .context/marketing/ tree does not exist on disk.

Run the init route to scaffold the tree, then re-invoke this route:

     /marketing init

Once init completes, bootstrap the subject and open a cycle, then
re-invoke:

     /marketing log {subject-id} [entry text]

No log entry was written.
```

**Branch 3 — Subject not bootstrapped.** Fires when `.context/marketing/subjects/{subject-id}/` is absent (and the foundation and marketing tree are both present — Branches 1 and 2 take precedence).

```
Subject `{subject-id}` has not yet been bootstrapped for marketing
work. .context/marketing/subjects/{subject-id}/ does not exist on
disk.

Bootstrap the subject skeleton, then open its first planning cycle:

     /marketing init-subject {subject-id}
     /marketing new-cycle {subject-id}

Then re-invoke this route:

     /marketing log {subject-id} [entry text]

No log entry was written.
```

**Branch 4 — No active cycle.** Fires when the subject is bootstrapped but no cycle under `.context/marketing/subjects/{subject-id}/cycles/` carries `status: active` (and Branches 1 through 3 do not fire).

```
Subject `{subject-id}` has no active planning cycle. A log entry
writes into the subject's active cycle, and no cycle under
.context/marketing/subjects/{subject-id}/cycles/ carries
`status: active`.

Open a planning cycle before logging:

     /marketing new-cycle {subject-id}

Then re-invoke this route:

     /marketing log {subject-id} [entry text]

No log entry was written.
```

## Conversational Append Flow

No gates. The exchange is one open question if the entry text was not supplied inline, followed by showing the composed line or lines, then writing and committing on the user's short affirmative. There is no numbered phase, no "Wait for user to explicitly approve moving forward" sentence, and no state summary before or after — the brevity is the point, and adding ceremony here would directly work against the survival metric named in Philosophy.

**Opening.** If the invocation supplied entry text inline, move straight to composing — do not ask a redundant question when the user has already told you what happened. If no entry text was supplied, ask exactly one open question: "What happened?" Do not ask a compound or multi-part question, and do not ask a follow-up unless the user's answer is genuinely too ambiguous to key (for example, an answer with no discernible content at all).

**Composing.** From the user's answer (inline or given in response to the open question), compose one `- key: text` line per distinct item the answer names. The recognised keys are `published:`, `drafted:`, `note:`, `referral-touch:` — this is an open set per the canonical log template's own comment ("the set is open; add others as they fit"), so when the user's answer names something that fits a different natural key (for example, `talked-to:` for a sales conversation, or `idea:` for a concept jotted down), coin the key that fits rather than forcing an ill-fitting one of the four, and never refuse or stall an entry for lacking a matching key. One bullet is a valid entry — if the user's answer names exactly one thing, compose exactly one line and do not press for more just because the template shows four example lines; those four lines in the template are illustrative of the key vocabulary, not a required quota.

**Heading resolution.** The day's heading is `## YYYY-MM-DD` from today's date. If the current month's log file already contains this heading, the composed line or lines append underneath the existing heading — never duplicate the heading. If the month file exists but does not yet have today's heading, add a new `## YYYY-MM-DD` heading at the appropriate point and the composed lines beneath it. If the month file is absent entirely (the normal state at the turn of a month, per Context Loading step 7), say so in one line ("This is the first entry for {YYYY-MM}; creating the log file.") and create it — this is routine, not an error, and does not warrant an apology or a pause for confirmation.

**Closed-month guard.** Before writing, check the result of Context Loading step 8. If `reviews/monthly/{YYYY-MM}.md` exists for the current month and its `completed:` frontmatter carries a value, the month's log is closed — the canonical log template's own comment states the contract plainly: "The monthly review closes this file; once closed it is immutable." When this guard fires, the route declines the append, names the completed review file by path and the immutability contract in one or two sentences, and leaves resolution with the user rather than acting further on its own authority. The route does not offer to write the entry into next month's file instead, and does not break the immutability itself under any framing the user offers — if the user wants the entry recorded, that is now the user's call to make through means outside this route (for example, hand-editing with full awareness of what closing meant), not this route's to solve by writing anyway.

**Show, then write.** Show the composed line or lines to the user under the day's heading before writing — a one- or two-line preview, not a confirmation dialogue with its own gate. On the user's short affirmative (yes, ok, go, that's right), write the file, run the commit per the Commit Discipline element below, and surface the commit hash. Close. Do not add a summary of what was captured, a suggestion of next steps, or any other content beyond the hash — the route's job ends the moment the commit lands.

## The Contract

The four elements below are the load-bearing structural requirements for this route. Each appears as its own H3 section beneath this H2 and is independently spot-checked by downstream audits.

### Element 1 — Entry Schema

Every entry lands under a `## YYYY-MM-DD` heading as one or more `- key: text` lines, using the open key set (`published:`, `drafted:`, `note:`, `referral-touch:`, or a coined key that fits when none of the four apply). This entry schema mirrors the log template in `.frameworks/marketing/routes/init/SKILL.md` (File 10) and the spec's Data Models log-entry row; any drift is a finding.

### Element 2 — Sub-Two-Minute Conversational Contract

The exchange from invocation to committed entry stays under two minutes: at most one open question ("What happened?") when entry text was not supplied inline, zero questions when it was, and a single show-then-affirm step before the write. One bullet is a valid entry in every case — the route never presses for a second item, a category breakdown, or additional detail once the user's answer is keyable. No state summary, no suggestion walk, no coverage tracking, and no re-entry probe of prior log files precede or follow the exchange.

### Element 3 — Closed-Month Guard

When `reviews/monthly/{YYYY-MM}.md` exists for the log's target month and its `completed:` frontmatter carries a value, the append is declined rather than written. The route names the completed review file's path and the immutability contract from the canonical log template's comment, and takes no further action on its own authority — it does not write into a different month and does not override the closure. An absent review file, or a present review file whose `completed:` frontmatter is empty (a stub, not a closed review), both leave the month open for appends.

### Element 4 — Commit Discipline

Every write this route makes is committed before the exchange closes, as the route's own runtime behaviour executed with the user in the same short conversation — a written-but-uncommitted log entry is an unfinished exchange with work hanging in the working tree. One exchange writes one file and produces one commit.

The commit step runs only after the write succeeds. It stages only the current month's log file — `git add .context/marketing/subjects/{subject-id}/cycles/{cycle-id}/logs/{YYYY-MM}.md` — never `git add .`, `git add -A`, or a glob that could pick up unrelated changes; the stage scope matches the write scope exactly. It composes a commit message whose subject line names the subject, the date, and the entry count (for example, `log: {subject-id} — {YYYY-MM-DD} — 1 entry` or `log: {subject-id} — {YYYY-MM-DD} — 2 entries`), with a body naming the key or keys used (`published`, `drafted`, `note`, `referral-touch`, or the coined key). It runs `git commit`, including the standard Co-Authored-By trailer per the project's commit conventions. It captures the commit hash and surfaces it to the user as the exchange's closing line.

## Boundaries

Runs in the main conversation thread as a single-voice facilitator. Does not spawn sub-agents — the `conversational-vs-autonomous` lesson applies directly: this is a conversational workflow needing direct dialogue, not an autonomous task suited to a forked subagent.

Writes exactly one file per exchange — the current month's log file at `cycles/{cycle-id}/logs/{YYYY-MM}.md`. Never writes under `.frameworks/` or `.claude/` at runtime. The write is the only state change the route makes; no other file is modified.

The route commits its own write per Element 4's commit discipline, every time a write lands — unlike an optional-artefact ad-hoc route, a log invocation that reaches the write step always commits, because logging is the route's sole purpose rather than a discretionary side effect. Staging is scoped to the single month log file only — never `git add .` or `-A`.

Does not compute cadence status. Whether the log tier reads as due, overdue, or current is the marketing orchestrator's Element 3 computation, performed by reading this route's output; this route only produces the dated headings the orchestrator reads and never reports a cadence verdict itself.

Does not pre-fill, run, or close reviews. The monthly and quarterly review routes read this route's log entries as their `## Facts` source material and are the only routes that write review files or set a `completed:` value; this route reads a review file's frontmatter only to evaluate the closed-month guard and never writes to a review file.

Does not create subject or cycle directories. `init-subject` bootstraps `subjects/{subject-id}/` and `new-cycle` opens `cycles/{cycle-id}/`; this route probes for their existence and refuses via Branches 3 and 4 when they are absent, but never scaffolds them itself.

Does not parse or write session-artefact filenames. The `{framework-id}[--{instance-id}]-v{n}.md` grammar under `sessions/` belongs to the `marketing-framework` runner and the orchestrator's completeness model; this route's only filename concerns are the month-file path `logs/{YYYY-MM}.md` and the review-stub probe path `reviews/monthly/{YYYY-MM}.md`.

Unlike the brand framework's `check` route, this route is **not** user-initiated only. The marketing orchestrator's cadence machinery computes and surfaces the weekly log tier's standing — current or due — in its Element 3 cadence-status block, deriving that standing from the bounded read of this route's latest dated heading; a user who sees that block report the log tier as due can invoke this route in response. What the orchestrator does not do is surface `/marketing log` as a lazy-walk suggestion or carry a `/marketing log` dispatch shape — surfacing a tier's standing in the cadence-status block is a lighter, distinct relationship from suggesting-and-dispatching a route, and the standing-in-cadence-status relationship is the one the shipped orchestrator actually implements. This route's own runtime does not change based on how it was invoked; the same sub-two-minute exchange runs whether the user typed the command cold or invoked it after seeing the cadence-status block flag the tier as due.

Communication style follows the prose-over-lists convention at `.frameworks/marketing/references/communication-style.md`.

## What This Route Does NOT Do

Does not add ceremony to protect the capture cost. No state summary, no numbered phases, no "Wait for user to explicitly approve moving forward" gate sentence anywhere in this SKILL, no suggestion walk after the entry lands, and no coverage or completeness tracking of any kind. The absence of gates here is deliberate and load-bearing, not an oversight — a lightweight ad-hoc route carries none of the gated runner's ceremony.

Does not press for more than one bullet. A single keyable item in the user's answer is a complete, valid entry; the route does not ask "anything else?" as a default follow-up once an answer is keyable.

Does not refuse an entry for lacking a matching key among the four examples. The key set is open — `published:`, `drafted:`, `note:`, `referral-touch:` are the documented starting vocabulary, not an exhaustive enum; the route coins a fitting key when the user's answer calls for one.

Does not write into a closed month, and does not write into a future month's file as a workaround when the current month is closed. The closed-month guard declines the append, names the completed review and the immutability contract, and leaves the resolution to the user.

Does not break a closed month's immutability under any user framing. Once `reviews/monthly/{YYYY-MM}.md` carries a `completed:` value, this route treats that file as sealed and does not offer, suggest, or perform a workaround to append to it anyway.

Does not compute or report cadence status, due/overdue/approaching tiers, or any cadence verdict. That computation belongs entirely to the marketing orchestrator's Element 3, which reads this route's output; this route never performs or duplicates that computation.

Does not pre-fill review facts, does not run a review interview, and does not set or clear a `completed:` frontmatter value on any review file. Those are the `review` route's exclusive concerns.

Does not create `subjects/{subject-id}/` or `cycles/{cycle-id}/` content. `init-subject` and `new-cycle` own that scaffolding; this route only probes for it and refuses via the appropriate branch when it is missing.

Does not read or write the framework registry, any framework definition, or any question corpus. This route's read set is exactly the seven items enumerated in Context Loading — nothing about frameworks or questions is relevant to a production-log append.

Is not user-initiated only. Unlike `check` and `foundation-impact` in the brand framework — routes the orchestrator never references at all — this route's weekly cadence standing is computed and surfaced by the marketing orchestrator's Element 3 cadence-status block (current or due), so the orchestrator's machinery does draw attention to a due log even though it does not itself suggest or dispatch `/marketing log`. Do not import a blanket "the orchestrator never surfaces this route in any form" boundary from the brand donor; that boundary does not apply here, because the orchestrator's cadence-status block reports this route's tier standing. State the relationship at its true strength — cadence standing surfaced, not route suggested-and-dispatched — rather than overstating it as a top suggestion the orchestrator's lazy-walk does not carry.

Does not run validation commands, tests, or project tooling beyond the per-entry `git add` and `git commit` of Element 4. The route is a conversational facilitator and a single-file writer, not an executor of project-level tooling.

Does not modify anything under `.claude/` or `.frameworks/`. This route runs entirely within `.context/marketing/` for its one write.
