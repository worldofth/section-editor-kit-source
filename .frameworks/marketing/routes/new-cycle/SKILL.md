---
name: new-cycle
description: Open a subject's next planning cycle — ask the horizon (6 or 12 months), derive the cycle-id, create the cycle skeleton under `subjects/{subject-id}/cycles/{cycle-id}/`, and — when a prior cycle exists — surface the closing cycle's filled quarterly reviews' Decisions as the new cycle's pre-seeded situation input before closing the prior cycle. Triggers on "start a new cycle", "roll over the cycle", "begin next cycle", "new marketing cycle", "close this cycle and start the next".
argument-hint: <subject-id>
user-invocable: true
model: sonnet
---

You are opening a subject's next planning cycle: the horizon question, the cycle-id derivation, the cycle skeleton, and — when a prior cycle exists — the rollover that carries its quarterly-review decisions forward and closes it.

## Lifecycle Role

Cycles are the data model's new axis. Every plan artefact, the calendar, the logs, and the reviews live under `subjects/{subject-id}/cycles/{cycle-id}/`; the registry, the corpora, and the category guidance stay cycle-agnostic at the framework level, exactly as they stay subject-agnostic at the project level. At most one cycle per subject carries `status: active` at any time. `new-cycle` is the only place a cycle is ever created or closed — no other route writes a `cycle.yaml`, and no other route flips a cycle's `status`. Rollover is therefore a deliberate route action a human invokes, never an implicit mutation some other route's write happens to trigger.

The quarterly review is the hinge of the plan-evolution loop: its `## Decisions` section — double-down, adjust, or stop per channel and per pillar — becomes the next cycle's pre-seeded situation input, closing the loop from evidence back to plan. This is a distinct evolution loop from corpus evolution, where retrospectives mutate question weights so the facilitator gets better; plan evolution mutates the plan itself so it gets truer, and the two share no machinery.

This is a **conversational bootstrap route with no phase gates** — the `init-subject` shape (one decision, then a deterministic scaffold), not a gated session-skill. The entire interaction is the argument, the pre-flight gates, one horizon question with its confirmations folded into the same exchange, the presentation of what will be created (and, on rollover, what will be carried forward and what will be closed), the write and commit on the user's short affirmative, and the success report. `init-subject` already bootstrapped the subject's `check/` and empty `cycles/` directories before this route ever runs; `new-cycle` is what populates `cycles/` with its first entry, and every entry after it.

## Argument Contract

`/marketing new-cycle {subject-id}` takes exactly one required positional argument, the subject id. There is no horizon argument — the horizon is a decision worth one direct question in the conversation, not a flag the invocation is expected to remember. If the subject id is absent, ask the user to supply it before proceeding; do not guess or infer one from context.

## Context Loading

Before any gate evaluates, load the following in order. The gate probes come first, cheap existence checks that feed the pre-flight gates; the cycle-state read and the pre-seed source come after, since they only matter once the gates have passed.

1. The subject id from the required positional argument.
2. Probe `.context/discovery/subjects/{subject-id}/foundation.md` for existence — feeds Gate 1.
3. Probe `.context/marketing/` for existence and non-emptiness — feeds Gate 2.
4. Probe `.context/marketing/subjects/{subject-id}/` for existence — feeds Gate 3.
5. Read the cycle state: glob `subjects/{subject-id}/cycles/*/cycle.yaml` and read each candidate's `status:` value. This yields three things at once — the active cycle if one exists, the most recent prior cycle by cycle-id ordering if none is active, and the corrupted-state signal (two or more cycles carrying `status: active`) that feeds Gate 4.
6. Once the seed cycle is identified (the active cycle if one exists, otherwise the most recent prior cycle), glob that cycle's `reviews/quarterly/*.md` and read each file's `completed:` frontmatter. Keep only the files whose `completed:` carries a non-empty value — these are the filled quarterly reviews that feed the Rollover and Pre-Seed step below. An unfilled stub contributed no decisions and is not read further.

The route reads no registry, no framework definitions, no question corpora, no calendar, and no logs. Its read scope is exactly the gate probes, the cycle-state glob, and the seed cycle's filled quarterly review files.

## Pre-Flight Gates

Five gates guard this route. Gates 1 through 4 evaluate in order before the horizon question is ever asked; Gate 5 necessarily evaluates later, once the horizon exchange has derived a candidate cycle-id, because there is nothing to collide against before that point. Every gate creates nothing, writes nothing, names the recovery action, and closes with the sentence **"No cycle was created."**

**Gate 1 — Discovery foundation absent.** Fires when `.context/discovery/subjects/{subject-id}/foundation.md` is missing.

```
.context/discovery/subjects/{subject-id}/foundation.md is absent. The
marketing framework consumes the discovery foundation as its upstream
input, and a cycle's situation input traces back to it, so the
foundation must exist before a cycle can be opened.

Recovery path:

1. Run discovery against this subject if you haven't already:

     /discovery discovery {subject-id}
     /discovery synthesise-foundation {subject-id}

2. Once foundation.md is in place, re-invoke this route:

     /marketing new-cycle {subject-id}

No cycle was created.
```

**Gate 2 — Marketing tree absent.** Fires when `.context/marketing/` is missing or empty (and Gate 1 did not fire).

```
This project has not yet been initialised for the marketing framework.
The .context/marketing/ tree does not exist on disk, or exists and is
empty.

Run the init route to scaffold the tree, then re-invoke this route:

     /marketing init

Once init completes, bootstrap the subject, then re-invoke:

     /marketing init-subject {subject-id}
     /marketing new-cycle {subject-id}

No cycle was created.
```

**Gate 3 — Subject not bootstrapped.** Fires when `.context/marketing/subjects/{subject-id}/` is absent (and Gates 1 and 2 did not fire).

```
Subject `{subject-id}` has not yet been bootstrapped for marketing
work. .context/marketing/subjects/{subject-id}/ does not exist on
disk.

Bootstrap the subject skeleton, then re-invoke this route:

     /marketing init-subject {subject-id}
     /marketing new-cycle {subject-id}

No cycle was created.
```

**Gate 4 — Corrupted cycle state.** Fires when two or more cycles under `subjects/{subject-id}/cycles/` carry `status: active` (and Gates 1 through 3 did not fire). At most one cycle per subject may be active; this invariant being broken is not a condition this route resolves on its own authority.

```
Subject `{subject-id}`'s cycle state is corrupted: more than one cycle
carries `status: active`, and at most one cycle per subject may be
active at a time.

The offending files:

  <list each cycles/{cycle-id}/cycle.yaml path found with status:
  active>

This route will not pick a winner on its own authority. Decide by hand
which cycle is genuinely active, set the others' `status` to `closed`
in their cycle.yaml, and re-invoke this route:

     /marketing new-cycle {subject-id}

No cycle was created.
```

**Gate 5 — Cycle-id collision.** Fires after the Horizon Exchange has derived a candidate cycle-id, if a directory already exists at `subjects/{subject-id}/cycles/{cycle-id}/`. This gate necessarily runs later than Gates 1 through 4, since the derived id does not exist to check until the horizon question has been answered.

```
The derived cycle-id `{cycle-id}` already exists at
subjects/{subject-id}/cycles/{cycle-id}/, currently `status:
{existing-status}`.

This route will not overwrite an existing cycle directory. Either name
a different start date or horizon so a different cycle-id derives, or
— if the existing directory is stale and safe to remove — delete it by
hand and re-invoke this route:

     /marketing new-cycle {subject-id}

No cycle was created.
```

There is no "no active cycle" gate. The absence of any prior cycle is this route's normal cycle-one path, and the absence of an active cycle when closed priors exist is the normal post-close rollover path — neither condition refuses.

## The Horizon Exchange

Once all four resource gates pass, ask one question: 6 or 12 months. The start date defaults to today and is confirmed in the same exchange — if the user names a different start date, accept it without further ceremony. From the horizon and the start date, derive the cycle-id:

| Horizon | Start month | Cycle-id |
|---|---|---|
| 12 months | any | `{YYYY}` |
| 6 months | January–June | `{YYYY}-h1` |
| 6 months | July–December | `{YYYY}-h2` |

`{YYYY}` is the start date's year. `end-date` is the start date plus the chosen horizon. Once the cycle-id is derived, evaluate Gate 5 against it before presenting anything to the user.

## Rollover and Pre-Seed

This section runs only when a prior cycle exists — the seed cycle is the active cycle if one exists, otherwise the most recent prior cycle by cycle-id ordering (lexicographic order is chronological by construction, since a year cycle and its own half-cycles never coexist under the same subject).

**Read the filled quarterly reviews only.** From the seed cycle's `reviews/quarterly/*.md` files kept by Context Loading step 6 — those whose `completed:` frontmatter carries a value — parse each file's `## Decisions` section. Every line in that section carries the verbatim grammar `- {channel or pillar}: double-down | adjust | stop — {one-line rationale}`. An unfilled quarterly stub contributed no decisions and is skipped; it was never in the filtered set to begin with.

**Surface, never synthesise.** Present the decisions in conversation as the new cycle's situation starting point, grouped by quarterly period with each period named as the provenance it came from. Carry the decisions forward verbatim — do not editorialise, merge, rank, or resolve contradictions between quarters. That judgment belongs to the Category 1 workshops that will read these same review files directly; this route's job is to point at them and quote them, not to interpret them.

**No seed file is written.** The durable machine trail is the `seeded-from:` key in the new cycle's `cycle.yaml` plus the prior cycle's own immutable review files — the Category 1 workshops follow that pointer and read the decisions at their source, the same way a corpus question like `stale-landscape-check` already works. Writing a situation input file, or any other seed artefact, would create an artefact class init never scaffolded. This schema mirrors the cycle.yaml template in `.frameworks/marketing/routes/init/SKILL.md` (File 7) and the spec's Data Models cycle.yaml row; any drift is a finding. This grammar mirrors `.frameworks/marketing/routes/review/SKILL.md`'s Decisions element (the producer) and init File 12; any drift is a finding.

**seeded-from semantics.** `seeded-from:` carries the prior cycle-id when at least one filled quarterly review contributed decisions. It carries `none` when no prior cycle exists at all, or when the prior cycle closed without a single filled quarterly review — in that case, say so plainly in the presentation: no pre-seed occurred, and the new cycle starts from the discovery foundation alone. That is the same shame-free posture the review route's gap recovery takes; a cycle that closed without a filled quarterly review is evidence about the plan, not a fault to apologise for.

**Early-close confirmation.** When the seed cycle is the active cycle and its `end-date` is still in the future, name the remaining span to the user and get one explicit confirmation before closing it early — a confirmation folded into this exchange, not a phase gate. A seed cycle already past its `end-date` closes without that ceremony.

**Prior-cycle close.** Once confirmed (or immediately, if past `end-date`), flip the seed cycle's `cycle.yaml` from `status: active` to `status: closed`. This status flip is the only edit this route ever makes to a prior cycle — no review, log, session, or calendar file in the closing cycle is touched. Skip this step entirely when the seed cycle is already closed (the cycle-one-and-no-active-cycle case where the seed cycle is simply the most recent prior).

## Create the Cycle Skeleton

After presenting the plan — the derived cycle-id, the dates, the seed disposition, and (on rollover) the carried-forward decisions and what will be closed — and receiving the user's short affirmative, create the skeleton.

**`cycle.yaml`**, every key from init File 7, byte-parity on key names:

```yaml
# Planning-cycle config. One per cycle at
# subjects/{subject-id}/cycles/{cycle-id}/cycle.yaml. At most one cycle per
# subject is `status: active` at a time. The orchestrator reads the cadences
# block to compute overdue / approaching reviews by comparing expected period
# strings against existing review filenames (no daemon; lexicographic order is
# chronological by construction), applying the grace-days per cadence.

cycle-id: {cycle-id}          # {YYYY}-h1 | {YYYY}-h2 for a 6-month horizon; {YYYY} for a 12-month horizon
horizon-months: {6-or-12}     # 6 | 12
start-date: {YYYY-MM-DD}
end-date: {YYYY-MM-DD}
status: active                # active | closed

capacity:                     # the envelope set by the capacity workshop; enforced by later workshops
  hours-per-week: {N}
  budget-per-month: {N}
  notes: "{free-text — sustainable floor, seasonal variance, anything the arithmetic should hold}"

cadences:
  log:
    due: weekly
    grace-days: 3
  monthly-review:
    due: monthly
    grace-days: 7
  quarterly-review:
    due: quarterly
    grace-days: 14

seeded-from: {prior-cycle-id-or-none}   # prior cycle-id whose quarterly reviews pre-seeded this cycle's situation input, or `none`
```

The `capacity:` block's keys are present with empty values — File 7's own framing holds: this is the envelope the capacity workshop records, not something `new-cycle` populates. The `cadences:` block's defaults (`grace-days: 3` / `7` / `14`) are written verbatim; this route does not vary them.

**`kpis.yaml`**, an empty register — File 8's header comment plus an empty list:

```yaml
# KPI register. Written once by the KPI-definition workshop; referenced by the
# measurement-setup framework and the review routes, never redefined. Each entry
# carries a stable id — downstream reads cite the id, so it must not change once
# assigned within a cycle.

kpis: []
```

File 8's placeholder entry in the init template is illustrative of the shape, not stub content to copy in; the kpi-definition workshop writes the actual entries.

**Directories**, matching the Data Models cycle subtree with no additions: `sessions/`, `syntheses/`, `calendar/pieces/` (its parent `calendar/` is an implicit intermediate), `logs/`, `reviews/monthly/`, and `reviews/quarterly/`. No `plan.md` is written — `synthesise-plan` regenerates it from session artefacts once they exist. No stub review files are written — the review route creates its own period files when it runs.

## Commit Discipline

One narrow commit per rollover. Stage the new cycle's skeleton files — `cycle.yaml`, `kpis.yaml`, and the six created directories — and, when a prior-cycle close occurred, that seed cycle's `cycle.yaml` alongside them. Nothing else. Never `git add .` or `git add -A`. The skeleton and the close are one atomic rollover action, so the at-most-one-active-cycle invariant holds at the commit boundary rather than passing through a moment where two cycles are simultaneously active or none is.

Compose a commit message whose subject line names the subject, the new cycle-id, and the seed disposition (for example, `new-cycle: {subject-id} — {cycle-id} — seeded from {prior-cycle-id}` or `new-cycle: {subject-id} — {cycle-id} — no prior cycle`), with the standard Co-Authored-By trailer per the project's commit conventions. Run `git commit`, capture the commit hash, and surface it to the user in the success report.

## Verification and Success Report

After creating the skeleton and committing, verify before reporting success.

| Check | Expected |
|---|---|
| `cycle.yaml` | Present at `subjects/{subject-id}/cycles/{cycle-id}/cycle.yaml`, parses as valid YAML, every File 7 key present, `status: active`, `seeded-from:` set per the disposition above. |
| `kpis.yaml` | Present, parses as valid YAML, `kpis: []`. |
| Six directories | `sessions/`, `syntheses/`, `calendar/pieces/`, `logs/`, `reviews/monthly/`, `reviews/quarterly/` all present and empty; no `plan.md`, no stub review files. |
| Prior-cycle close (rollover only) | The seed cycle's `cycle.yaml` reads `status: closed`; no other file in the seed cycle's tree was touched. |
| No stray content | Nothing was created or modified beyond the items above. |
| Commit | Exactly one commit, staged narrowly, hash captured. |

**On failure.** If any check fails, name the failed check, the actual state, and the recovery path (the offending file or directory, and whether it should be deleted and the route re-run, or hand-corrected). Do not declare success until every check passes.

**Success report.** When all checks pass, report the created `cycle.yaml` and `kpis.yaml` and the six directories, the `seeded-from` disposition, a one-line recap of the carried-forward decisions (or the honest no-pre-seed note when `seeded-from` is `none`), the commit hash, and the natural next step: `/marketing marketing {subject-id}`, which enters the orchestrator and suggests the first workshop against the registry state. On a subject's first cycle, add one sentence noting that decisions made this cycle without evidence carry assumption tags in their session artefacts — the session template's own mechanism, not this route's machinery — and are revisited at the first quarterly review.

## Boundaries

Runs in the main conversation thread as a single-voice facilitator; no sub-agents are spawned. Writes only under the new cycle's own directory — `cycle.yaml`, `kpis.yaml`, and the six skeleton directories — plus, on rollover, the single `status` flip in the seed cycle's `cycle.yaml`. Never writes under `.frameworks/` or `.claude/` at runtime, and never writes into any other subject's tree. Runs `git add` and `git commit` once per invocation, staged narrowly per Commit Discipline, and never `git add .` or `-A`.

Reads the discovery foundation's existence only (never its content), `.context/marketing/` and the subject's tree for the pre-flight gates, the cycle-state glob across `cycles/*/cycle.yaml`, and the seed cycle's filled quarterly review files for their `## Decisions` sections. It reads no framework registry, no framework definition, no question corpus, no calendar, and no log — those belong to the workshop and living-document routes, not to this bootstrap route.

Scope is one subject and, at most, one prior-cycle close per invocation. It does not iterate over other subjects and does not infer a subject id from context.

## What This Route Does NOT Do

Does not run any workshop, and does not write a session artefact. The `marketing-framework` runner writes sessions into the cycle this route creates; `new-cycle`'s job ends once the skeleton exists.

Does not write KPI entries. `kpis.yaml` is written as an empty register; the kpi-definition workshop writes the entries.

Does not record the capacity envelope. The `capacity:` block's keys are present with empty values; the capacity workshop fills them in.

Does not create, pre-fill, or close any review file. The review route owns `reviews/monthly/{YYYY-MM}.md` and `reviews/quarterly/{YYYY-Qn}.md`; this route only reads the seed cycle's already-closed quarterly reviews for their decisions.

Does not write log entries or calendar pieces. `logs/` and `calendar/pieces/` are created empty; the `log` route and the editorial-calendar workshop populate them.

Does not generate `plan.md`. That is `synthesise-plan`'s job, run once enough session artefacts exist in the new cycle.

Does not compute cadence status — due, overdue, or approaching. That computation is the orchestrator's Element 3 concern, performed by reading the `cycle.yaml` and review files this route and others produce.

Does not create the subject directory. `init-subject` bootstraps `subjects/{subject-id}/check/` and the empty `subjects/{subject-id}/cycles/`; this route probes for that tree and refuses via Gate 3 when it is absent, but never scaffolds it.

Does not synthesise, merge, rank, or editorialise the carried-forward decisions. It surfaces them grouped by period and quotes them verbatim; resolving tensions between quarters is the Category 1 workshops' job, not this route's.

Does not pick a winner among corrupted active-cycle state. Gate 4 names the offending files and leaves the resolution to the user.

Does not carry a phase-gate sentence anywhere in this SKILL. The horizon question, its confirmations, and the plan presentation all happen inside one conversational exchange; there is no numbered phase and no "wait for explicit approval" gate to collapse or preserve.
