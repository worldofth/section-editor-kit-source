---
name: synthesise-plan
description: Mechanically derive a subject's active-cycle `plan.md` — objectives, strategy summary, channel roles, quarterly themes, campaign calendar, capacity allocation, review schedule — from the cycle's session artefacts and category syntheses, with provenance walkable back to named sessions, written only under explicit human acceptance and regenerated (never hand-edited) on every re-run. Triggers on "synthesise the plan", "generate the plan", "regenerate plan.md", "derive the marketing plan", "produce the marketing plan", "run plan synthesis".
argument-hint: <subject-id>
user-invocable: true
model: sonnet
---

You are facilitating the mechanical derivation of one subject's active-cycle marketing plan — reading the cycle's session artefacts and category syntheses, drafting the ~2-page `plan.md` proposal section by section with provenance, and writing it under explicit human acceptance.

## Philosophy and Lifecycle Role

The plan is a view over the sessions, not a document with its own opinions. `synthesise-plan` sits downstream of the workshop machinery (`marketing-framework`) and the living-document routes within one planning cycle: workshop sessions produce session artefacts, category retrospectives may produce category syntheses that enrich the read, and this route reads both to compose `cycles/{cycle-id}/plan.md` — roughly two pages, regenerated on demand, with every claim walkable back to the session file it came from. If the plan needs content the sessions do not carry, the fix is to run the missing workshop, not to hand-author it here — the plan template's own header comment states this discipline at the file it seeds (init File 13), and this route carries the same posture as its runtime behaviour, not merely as a byte-string quoted from the template.

This route names one boundary explicitly against its cycle sibling: quarterly reviews change the plan's *direction* — the `review` route's quarterly tier records explicit double-down / adjust / stop decisions per channel and pillar, and `new-cycle` reads those decisions to pre-seed the next cycle's situation input. That is the plan-evolution loop, and it runs through `new-cycle`, never through this route. `synthesise-plan` only ever re-derives from what the *current* cycle's sessions and syntheses say today; it does not reach backward into a prior cycle's reviews, and it does not reach sideways into the cycle's logs or calendar. A regeneration after a quarterly review has already rolled into a new cycle simply reflects whatever the new cycle's own sessions say — the review's evidence enters through the next cycle's session artefacts (which may cite it), not through this route reading the review file directly.

The synthesis is a TRANSFORM, not original authorship. It extracts, arranges, and cites; it never invents an objective, a channel role, a theme, or a capacity allocation the sessions do not carry. Where a section's sources are thin or absent, the honest move is to name the gap and the workshop that fills it — never to fill the gap with plausible-sounding prose.

Single-voice facilitation in the main conversation thread; no sub-agent dispatch. The prose-over-lists convention from `.frameworks/marketing/references/communication-style.md` applies throughout the dialogue and the plan prose the route produces.

## Context Loading on Startup

Before entering Phase 1 and before any user-approval gate, the route loads the runtime state it needs for the rest of the synthesis. The loads are ordered so the refusal probes fire first — if the discovery foundation is absent, the marketing tree is missing, the subject is not bootstrapped, no cycle is active, or the active cycle's `sessions/` directory is empty, the route routes straight to the appropriate refusal branch without consuming a phase gate and without writing anything.

Load, in order:

1. The subject id from the required positional argument. If missing, ask the user for it before proceeding; do not guess or infer one from context.
2. Probe `.context/discovery/subjects/{subject-id}/foundation.md` for existence. If absent, route immediately to Pre-init / Insufficient-Sources Refusal Branch 1 (discovery foundation absent) and stop without writing anything. This check fires before every later branch.
3. Probe `.context/marketing/` for existence and non-emptiness. If missing or empty, route immediately to Branch 2 (marketing tree absent) and stop without writing anything.
4. Probe `.context/marketing/subjects/{subject-id}/` for existence. If absent, route immediately to Branch 3 (subject not bootstrapped) and stop without writing anything.
5. Resolve the active cycle: list the cycles under `.context/marketing/subjects/{subject-id}/cycles/` and read each candidate's `cycle.yaml` to find the one whose `status:` is `active`. At most one active cycle exists per subject by contract. If no cycle carries `status: active`, route immediately to Branch 4 (no active cycle) and stop without writing anything — the plan is written into the active cycle, and there is nowhere to write without one.
6. Glob the active cycle's `sessions/` directory: `.context/marketing/subjects/{subject-id}/cycles/{cycle-id}/sessions/*.md`. If the glob returns zero files, route immediately to Branch 5 (nothing to synthesise) and stop without writing anything. Otherwise, resolve the filename grammar the shared runner writes — `{framework-id}[--{instance-id}]-v{n}.md`, the double-hyphen instance separator and end-anchored `-v{n}.md` version suffix (A1, Confirmed in the spec's Assumption Validation Log at Phase 4 review; the grammar is cited here, not re-derived or re-tested) — and take the highest-numbered version per distinct key: per `{framework-id}` for a singular framework, and per `{framework-id}--{instance-id}` for the two repeatable frameworks (`channel-plan`, `campaign-plan`), so a `channel-plan--email` session and a `channel-plan--linkedin` session are both retained as distinct instances rather than one shadowing the other. Older versions of a key already superseded by a higher `{n}` are not read further.
7. Glob `.context/marketing/subjects/{subject-id}/cycles/{cycle-id}/syntheses/*.md` if the directory exists. Read every synthesis file present. Presence is enrichment, not a requirement — nothing guarantees a category synthesis exists before a cycle's first `synthesise-plan` run, and Branch 5 gates only on sessions being present, never on syntheses.
8. Read the active cycle's `cycle.yaml` in full for its `capacity:` block (`hours-per-week`, `budget-per-month`, `notes`) and its `cadences:` block (`log:`, `monthly-review:`, `quarterly-review:`, each with `due` and `grace-days`).
9. Read the active cycle's `kpis.yaml` in full — the `kpis:` array, each entry `{kpi-id, objective, race-stage, type, source, target, baseline}`.
10. Probe `.context/marketing/subjects/{subject-id}/cycles/{cycle-id}/plan.md` for existence. Presence signals a regeneration: Phase 1 reports the prior `generated:` date and Phase 3 follows Element 2's overwrite-without-merge discipline. Absence signals a first-run draft.

**Lazy read-scope bound.** The route reads the active cycle's session artefacts (latest version per framework and per instance), the syntheses directory when present, `cycle.yaml`, `kpis.yaml`, and the existing `plan.md` when present. It reads no framework registry, no framework definition, no question corpus, no log file, no calendar piece, and no review file — the plan-evolution loop that consumes review decisions runs through `new-cycle`, not through this route, and the corpus-and-registry surface belongs to the workshop machinery, not to synthesis.

## Pre-init / Insufficient-Sources Refusal

Five branches, evaluated in the order above. Each stops the route immediately, creates no directory, writes no file, and closes with the assertion **"No plan file was written."**

**Branch 1 — Discovery foundation absent.**

```
.context/discovery/subjects/{subject-id}/foundation.md is absent. The marketing
framework consumes the discovery foundation as its upstream input, and the plan
this route derives ultimately traces back to it through the cycle's sessions, so
the foundation must exist before a plan can be synthesised.

Recovery path:

1. Run discovery against this subject if you haven't already:

     /discovery discovery {subject-id}
     /discovery synthesise-foundation {subject-id}

2. Once foundation.md is in place, re-invoke this route:

     /marketing synthesise-plan {subject-id}

No plan file was written.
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
     /marketing synthesise-plan {subject-id}

No plan file was written.
```

**Branch 3 — Subject not bootstrapped.**

```
Subject `{subject-id}` has not yet been bootstrapped for marketing work.
.context/marketing/subjects/{subject-id}/ does not exist on disk.

Bootstrap the subject skeleton, then open its first planning cycle:

     /marketing init-subject {subject-id}
     /marketing new-cycle {subject-id}

Then re-invoke this route:

     /marketing synthesise-plan {subject-id}

No plan file was written.
```

**Branch 4 — No active cycle.**

```
Subject `{subject-id}` has no active planning cycle. A synthesised plan writes
into the subject's active cycle, and no cycle under
.context/marketing/subjects/{subject-id}/cycles/ carries `status: active`.

Open a planning cycle before synthesising a plan:

     /marketing new-cycle {subject-id}

Then re-invoke this route:

     /marketing synthesise-plan {subject-id}

No plan file was written.
```

**Branch 5 — Nothing to synthesise.** Fires when the active cycle exists but its `sessions/` directory holds zero session artefacts (and Branches 1 through 4 did not fire). This is the zero-sessions threshold: a cycle with *any* sessions proceeds past this branch, even a single one, and thin coverage becomes named gaps in the Phase 2 draft rather than a refusal here.

```
Subject `{subject-id}`'s active cycle (`{cycle-id}`) has no session artefacts
yet. .context/marketing/subjects/{subject-id}/cycles/{cycle-id}/sessions/ is
empty, and there is nothing yet for this route to derive a plan from.

Run the first workshops against this cycle's registry, then re-invoke this
route once at least one session exists:

     /marketing marketing {subject-id}

The orchestrator will suggest which framework to run first. Once one or more
session artefacts exist in this cycle, re-invoke:

     /marketing synthesise-plan {subject-id}

No plan file was written.
```

## Phase-Gated Synthesis Flow

The synthesis runs in three phases. Each phase ends with the explicit "wait for user approval" gate using the canonical praxis gating language. The gates are load-bearing, not decorative; the Phase 2 → Phase 3 gate in particular is the human-acceptance-before-write discipline's structural anchor — it ensures no plan is written without the user's explicit acceptance of the proposed content. Do not collapse any gate into an autonomous transition, even when the draft feels ready or the conversation is flowing in one direction.

### Phase 1 — Load

Report what was loaded: the count of session artefacts and the count of distinct frameworks they span, with the instance ids enumerated separately for each repeatable framework in scope (for example, "channel-plan: 2 instances — email, linkedin"), whether the `syntheses/` directory is present and, if so, which category syntheses it holds, and the capacity and cadence state read from `cycle.yaml`. Report what is missing plainly — a framework category with no session artefact yet, no syntheses present at all — without treating any of it as a blocking condition; Branch 5 already excluded the zero-sessions case, so anything reported missing here is a named gap the draft will carry forward, not a refusal.

If `plan.md` already exists for this cycle, name its prior `generated:` date here as part of the load report, since Element 2 governs how Phase 3 treats that prior file.

Gate (verbatim): "Loaded {N} session artefacts across {M} frameworks[, instances enumerated for repeatable frameworks], {syntheses present or absent}, and the cycle's capacity and cadence state. Ready to draft the plan proposal, or do you want to review the loaded inputs first? Wait for user to explicitly approve moving forward, then proceed to Phase 2."

### Phase 2 — Draft Proposal

Derive each of the seven `plan.md` sections in the order File 13 fixes, presenting the draft conversationally with per-section provenance naming the session file or files each section draws from. A section whose sources are missing gets one honest line naming the gap and the workshop that fills it — never invented content, and never a silently omitted heading; every one of the seven H2 headings appears in the draft regardless of whether its sources exist. Keep the whole draft to roughly two pages: compression is part of the mechanics, not an afterthought, because the plan is a summary view and length discipline is what keeps it readable and quick to regenerate. Where a category synthesis is present for a section's category, let it enrich the derivation (a synthesis's cross-framework pattern can sharpen how a channel-plan instance's role is phrased) without becoming a new source of unsourced claims — every enrichment still traces back to the session artefacts underneath the synthesis.

**Derivation map.** Each section reads from a fixed, named surface:

| `plan.md` section | Read surface |
|---|---|
| `## Objectives` | `kpis.yaml` entries + the `objective-setting` session artefact |
| `## Strategy summary` | strategy-category sessions (`positioning`, `conversion-hub`, `race-structuring`, `tactical-mandate`) |
| `## Channel roles` | `channel-plan` instance artefacts — one role line per instance, its primary and secondary RACE stages |
| `## Quarterly themes` | strategy + campaign sessions (SOSTAC's absorbed Action stage — the rolling 90-day focus) |
| `## Campaign calendar` | `campaign-plan` instance artefacts — each campaign's window and targeted stages |
| `## Capacity allocation` | `cycle.yaml`'s `capacity:` block + the `capacity-envelope` session artefact |
| `## Review schedule` | `cycle.yaml`'s `cadences:` block — the monthly and quarterly review dates with grace days |

Where File 13's own per-section derivation comment names a source, this table agrees with it; a category synthesis, when present, enriches the corresponding section without replacing the session-level citation.

Gate (verbatim): "Ready to proceed to human acceptance and write plan.md, or do you want to revise the proposal? Wait for user to explicitly approve moving forward, then proceed to Phase 3."

### Phase 3 — Human Acceptance and Write

The user accepts, revises, or asks for changes to the Phase 2 draft. Small presentation-level adjustments — reordering within a section, tightening the wording of a derived line — may be applied directly in the draft; no new claim enters the plan that Phase 2's provenance did not already establish. When the user wants content the sessions do not carry — a channel role for a channel with no `channel-plan` instance, an objective the `objective-setting` session never named — route the request back through the sources: name that the content is not in the sessions, and offer the choice of running or re-running the workshop that would produce it, or accepting the plan as the sessions currently stand. Never hand-author the missing content to satisfy the request.

Once the user has accepted the draft (with any presentation-level edits), write `cycles/{cycle-id}/plan.md` per Element 1's schema, refreshing the `generated:` frontmatter date to today regardless of whether this is a first-run or a regeneration. If an existing `plan.md` carried content that looks hand-edited relative to what the sources would have produced, name that plainly to the user before the write — the file's own header comment warns that it is regenerated and never hand-edited, so a detected hand-edit is overwritten on acceptance, not silently preserved and not silently discarded without mention.

Commit per Element 4: stage only `cycles/{cycle-id}/plan.md`, compose the commit message, run `git commit`, and capture the hash.

Gate (verbatim): "Plan written and committed: {commit hash}. Plan is at `.context/marketing/subjects/{subject-id}/cycles/{cycle-id}/plan.md`. Review the file, or continue? Wait for user to explicitly approve moving forward."

## The Five-Element Contract

The five elements below are the load-bearing structural requirements for this route. Each appears as its own H3 section beneath this H2 and is independently spot-checked by downstream audits.

### Element 1 — Plan Schema

`plan.md` carries frontmatter `cycle-id`, `generated`, and `source: synthesise-plan`, followed by exactly seven H2 sections in this order and with these byte-exact names: `## Objectives`, `## Strategy summary`, `## Channel roles`, `## Quarterly themes`, `## Campaign calendar`, `## Capacity allocation`, `## Review schedule`.

This schema mirrors the plan template in `.frameworks/marketing/routes/init/SKILL.md` (File 13) and the spec's Data Models plan row; any drift is a finding.

### Element 2 — Regeneration Preservation

The file is regenerated, never hand-edited. A re-run overwrites the file without merging against whatever was there before — there is no per-section diff-and-preserve machinery here, unlike the brand donor's nine-file bundle; the plan is one file and the discipline is simpler by design. Hand edits found in an existing `plan.md` are named to the user during Phase 3 and overwritten on acceptance; the file's own header comment is what warns of this, and the route's runtime behaviour honours that warning rather than silently protecting hand-edited prose the way the donor's multi-file bundle does. The `generated:` frontmatter date is refreshed on every write, first-run or regeneration alike.

### Element 3 — Provenance Discipline

Every section carries provenance walkable to named session files at the filename level — a reader can open the cited session and read it directly. The six-key session appendix's `provenance-citations` vocabulary is the sessions' own upstream trail to the discovery foundation and brand artefacts; this route's job is to cite the sessions themselves, and a reader who wants to walk further follows each session's own `provenance-citations` array from there. This route does not re-cite foundation sections or brand artefacts directly — that would duplicate a citation chain the sessions already carry.

### Element 4 — Commit Discipline

One narrow commit per synthesis run. Stage only `cycles/{cycle-id}/plan.md` — never `git add .` or `git add -A`. The commit message's subject line names the subject and the cycle-id; the body notes the plan was regenerated from N sessions (naming the count from Phase 1's load report) and, on a regeneration, whether any hand-edited content was found and overwritten. Include the standard Co-Authored-By trailer per the project's commit conventions. Run `git commit`, capture the hash, and surface it at the Phase 3 close gate.

### Element 5 — Transform-Not-Author

The route extracts and arranges; it never invents. A section whose sources are missing produces a named gap naming the workshop that would fill it, never invented content and never a silently dropped heading. Contradictory sources — two sessions that disagree on a channel's role, a category synthesis that surfaces a tension the underlying sessions do not resolve — are surfaced verbatim for the human in the Phase 2 draft; the route never silently picks a winner or smooths the contradiction into single prose. This is the same discipline the donor route names as its own Element 5, compressed here to the plan's single-file scope: the route composes and re-renders session content into the plan's seven sections; it does not author original marketing judgment.

## Boundaries

Runs in the main conversation thread as a single-voice facilitator. Does not spawn sub-agents.

Writes exactly one file per invocation: `.context/marketing/subjects/{subject-id}/cycles/{cycle-id}/plan.md`, in the subject's active cycle. Never writes under `.frameworks/` or `.claude/` at runtime. Every other file this route reads — session artefacts, category syntheses, `cycle.yaml`, `kpis.yaml` — is read-only from this route's perspective; the route commits its own single write per Element 4, staged narrowly.

Does not run workshops and does not write session artefacts — that is `marketing-framework`'s job; this route reads the artefacts that runner produces. Does not write category syntheses — that is `category-retrospective`'s job; this route reads syntheses when present but never produces one. Does not write `kpis.yaml` — that is the `kpi-definition` workshop's job, run once per cycle and never redefined downstream. Does not write or modify `cycle.yaml` — that is `new-cycle`'s job for creation and the `capacity-envelope` workshop's job for filling in the capacity block; this route reads both blocks read-only.

Does not read or derive from review files (`reviews/monthly/*.md`, `reviews/quarterly/*.md`) or log files (`logs/*.md`). The plan-evolution loop that consumes a quarterly review's decisions routes through `new-cycle`, which pre-seeds the next cycle's situation input from them; this route only ever re-derives from the current cycle's sessions and syntheses, never from a review or a log directly, in this cycle or any prior one.

Does not evaluate an idea against the plan — that is the `check` route's job, run ad hoc against whatever `plan.md` this route most recently wrote.

Does not hand-author content the sessions lack. Per Element 5, a missing source is named as a gap with a recovery path (the workshop that would fill it), never filled with plausible-sounding prose the sessions never produced.

## What This Route Does NOT Do

Does not modify anything under `.claude/` or `.frameworks/`. The route runs entirely within `.context/marketing/` for its one write.

Does not spawn sub-agents. Single-voice main-thread facilitation for the load, the draft, the acceptance interview, and the commit.

Does not invoke any other skill or auto-dispatch to a sibling route. Once this route writes and commits `plan.md`, it returns control; it does not invoke `check`, `category-retrospective`, `new-cycle`, or any other route at close.

Does not read the framework registry, any framework definition, or any question corpus. This route reads session artefacts and syntheses, not the planning machinery that produced them.

Does not read review files or log files, in the current cycle or any prior cycle. The plan-evolution loop runs through `new-cycle`, never through this route reading a review directly.

Does not merge or diff against an existing `plan.md` on a per-section basis. Regeneration is a full overwrite per Element 2, not the donor's nine-file per-file preservation machinery; a hand-edit found in the existing file is named and overwritten on acceptance, never silently preserved.

Does not refuse when a cycle has thin session coverage. Only a zero-session active cycle triggers Branch 5; any cycle with at least one session artefact proceeds to a draft that names its gaps honestly rather than refusing.

Does not invent objectives, channel roles, themes, campaign entries, capacity allocations, or review-schedule content the sessions and `cycle.yaml` do not carry. Per Element 5 (Transform-Not-Author).

Does not run validation commands, tests, or project tooling beyond the per-write `git add` and `git commit` of Element 4. The route is a conversational facilitator and a single-file writer, not an executor of project-level tooling.

Communication style follows the prose-over-lists convention at `.frameworks/marketing/references/communication-style.md`.
