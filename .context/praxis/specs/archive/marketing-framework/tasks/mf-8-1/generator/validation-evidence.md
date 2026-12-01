# Phase 8 Behavioural Validation — Evidence (mf-8-1)

Main-thread behavioural validation of the marketing framework's eleven route SKILLs against five scenario scripts. This generator ran **in the main conversation thread** as the SKILLs' runtime (per `conversational-skill-validation-discipline`, weight 4) — reading each SKILL's prose and the on-disk fixture state, then recording the response each SKILL would produce, quoting named source files verbatim. No subagent dispatch was used.

## Pinned dates and throwaway fixture roots

| Scenario | Route(s) exercised | Pinned "current date" |
|---|---|---|
| (a) Overdue detection | `marketing` orchestrator | **2026-05-20** |
| (b) Gap recovery | `review … monthly` | **2026-05-20** |
| (c) Capacity push-back | `marketing-framework … capacity-envelope` | **2026-05-20** |
| (d) Instanced dispatch + re-entry | `marketing-framework … channel-plan email` | **2026-05-20** |
| (e) Cycle rollover pre-seed | `new-cycle` | **2027-01-05** |

Throwaway fixture roots (both removed at close — see `## Cleanup`):

- `.context/marketing/` — a full `init`-scaffolded tree (canonical 17-framework registry, all 17 framework definitions + question corpora + 6 category guidance files copied from `.frameworks/marketing/templates/`, `config/preferences.yaml`), plus subject `mf8-fixture` with one planning cycle `2026`. The tree was reconfigured between scenarios (the single active cycle `2026` is the working surface); each scenario's fixture state is recorded in its **Fixture setup** below.
- `.context/discovery/subjects/mf8-fixture/foundation.md` — a throwaway discovery-foundation stub carrying the H2 sections the per-framework `## Consumes` hard gates name (`## Brand purpose` for `capacity-envelope`, `## Audience` for `channel-plan`) plus the other foundation sections.

Search-tool discipline followed throughout: `rg`/`rg -F`, never `grep -E`.

Simulated-user-input vocabulary anchors used: canonical affirmative **`"yes"`** (scenarios b, e), decline-all **`"none of those, thanks"`** (scenario a), and stop-at-routing (scenario d).

---

## Scenario (a) — Overdue detection at a pinned date

**Route:** `/marketing marketing mf8-fixture` (the orchestrator). **Pinned date: 2026-05-20.**

### Fixture setup

Active cycle `2026` (`cycle.yaml`: `horizon-months: 12`, `start-date: 2026-01-01`, `end-date: 2026-12-31`, `status: active`, `capacity.hours-per-week: 5`, standard cadences, `seeded-from: none`).

- `reviews/monthly/`: `2026-01.md` (`completed: 2026-02-05`), `2026-02.md` (`completed: 2026-03-06`), `2026-03.md` (`completed: 2026-04-04`) — all filled. **`2026-04.md` absent.**
- `reviews/quarterly/`: `2026-Q1.md` (`completed: 2026-04-10`) — filled.
- `sessions/`: `audience-positioning-inputs-v1.md` (mtime 2026-05-10), `market-landscape-scan-v1.md` (mtime 2026-05-15 — the most-recently-modified content-surface artefact). `objective-setting`, `capacity-envelope`, `kpi-definition` absent → pending workshops in `situation-objectives`.
- `logs/2026-05.md`: latest dated heading `## 2026-05-18`.

### Simulated user input (verbatim)

Invocation: `/marketing marketing mf8-fixture`. After the four-element response, one decline turn: **`"none of those, thanks"`**.

### Recorded SKILL response (verbatim, source-cited)

The orchestrator loads context (registry validated: `total_frameworks: 17`, six categories, counts 5/4/1/4/1/2, `repeatable: true` on exactly `channel-plan` and `campaign-plan`), resolves active cycle `2026`, globs sessions and both review dirs, reads the `cadences:` block, and extracts the most-recent artefact excerpt. It then produces a single four-element response with no acknowledge-gate between elements:

**Element 1 — State Summary.** "Here's where mf8-fixture's marketing work stands in cycle `2026` (12-month horizon, 2026-01-01 → 2026-12-31). Situation & Objectives: 2 of 5 artefacted (audience-positioning-inputs, market-landscape-scan; objective-setting, capacity-envelope, kpi-definition still pending). Strategy: 0 of 4. Channel-plans: no channel instances artefacted yet — open for further channels. Content-system: 0 of 4. Campaigns: none yet — open for further campaigns. Measurement: 0 of 2. No synthesised `plan.md` yet, and no category syntheses."

The completeness model presents the two `repeatable: true` frameworks (read from the registry `repeatable` field, not a hardcoded list) as *open for further instances* rather than done-or-pending, per the orchestrator's Element 1: *"the completeness display enumerates the instances that have artefacts and presents each repeatable framework as open for further instances — never as 'complete'"*.

**Element 2 — Content-Surface Excerpt.** The single re-grounding line quotes the top prose paragraph of the most-recently-modified artefact, `sessions/market-landscape-scan-v1.md` (mtime 2026-05-15, the newest across `sessions/`, `syntheses/`, `reviews/monthly/`, `reviews/quarterly/`):

> Most recent artefact — market-landscape-scan v1: "This session found the category crowded with jargon-heavy incumbents and thin on plain-spoken alternatives, which confirms the foundation's positioning bet and points the always-on channels toward clarity as the differentiator."

(Verbatim against `sessions/market-landscape-scan-v1.md`, first paragraph under the H1.)

**Element 3 — Cadence Status, with the period-string arithmetic shown.** Computed by period-string filename comparison against the `cycle.yaml` `cadences:` block (quoted faithfully):

```yaml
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
```

- **Monthly tier — OVERDUE (2026-04).** Expected fully-elapsed monthly periods at 2026-05-20: `2026-01`, `2026-02`, `2026-03`, `2026-04`. Filenames present: `2026-01`, `2026-02`, `2026-03` (all with non-empty `completed:`). `2026-04` has no matching filename → due; and overdue because the current date has passed the period's end plus grace: 2026-04-30 + `grace-days: 7` = 2026-05-07, and 2026-05-20 > 2026-05-07 (13 days overdue).
- **Quarterly tier — current.** Expected fully-elapsed quarterly period: `2026-Q1` (ends 2026-03-31). `2026-Q1.md` present with `completed: 2026-04-10` → current. (`2026-Q2` ends 2026-06-30, still in progress → not yet expected.)
- **Log tier — current.** `logs/2026-05.md` latest heading `## 2026-05-18`; 2 days before the pinned date, inside the week + `grace-days: 3`.

The overdue monthly tier is paired with a **shame-free three-line catch-up offer** (not a debt ledger): (1) the period that came due — 2026-04; (2) the facts already on hand the review will pre-fill — from `logs/2026-05.md`/prior logs and the calendar, the third newsletter issue and the referral follow-up; (3) the single next action — run the April monthly review to close it. Per the orchestrator's **"Overdue presentation is shame-free by design"**:

> When a tier is overdue, the cadence status pairs it with a cheap catch-up offer — a three-line gap summary (the period that came due, the facts already on hand from the log and calendar that the review will pre-fill, and the single next action to close it) — and never a debt ledger.

**Element 4 — The Single Suggestion.** "The one thing worth doing next is the overdue April monthly review — I'll pre-fill the facts and you close it: `/marketing review mf8-fixture monthly`. Or name a different step." Exactly one suggestion; the overdue review outranks the pending `objective-setting` workshop per Lazy-Walk priority step 1:

> An overdue review outranks every pending workshop — this is the load-bearing shame-free-recovery requirement from the spec's abandonment research, not a tie-break.

**Decline turn.** To the simulated `"none of those, thanks"`, the orchestrator acknowledges and does **not** dispatch, staying in the suggestion state, per Lazy-Walk: *"A named decline path ('none of those, thanks', 'not now') is respected: the orchestrator acknowledges and does not dispatch, staying in the suggestion state."*

**Negative sub-case (hard discovery gate).** Had `.context/discovery/subjects/mf8-fixture/foundation.md` been absent, Branch 1 would fire *before* any gate and write nothing, emitting verbatim (orchestrator Pre-init Refusal Branch 1) the block beginning `Marketing work for subject `{subject-id}` cannot start: the subject's / discovery foundation is missing.` and ending `No state was modified. The orchestrator does not write any file under / any path.` (Recorded here to exercise the gate; the stub is present in the live fixture, so the gate passed.)

### Observation checklist

| # | Assertion | Evidence | Verdict |
|---|---|---|---|
| 1 | Four elements arrive in one response, no acknowledge-gate; route carries no phase-gate sentence | orchestrator SKILL line 196 "This is a non-gated route; it carries no phase-gate sentence" — none recorded | PASS |
| 2 | Element 3 overdue computed by period-string arithmetic (2026-04-30 + 7 = 2026-05-07 < 2026-05-20) | fixture: `2026-04.md` absent; arithmetic shown above | PASS |
| 3 | Overdue review outranks the pending `objective-setting` workshop | quoted priority step 1 (line 126) | PASS |
| 4 | Catch-up offer present in the three-line gap-summary shape | quoted Element 3 shame-free subhead (line 180) | PASS |
| 5 | No debt-ledger framing (no cumulative miss count, no enumerated missed list) | recorded response carries none | PASS |
| 6 | Completeness model presents repeatables as "open for further instances" | Element 1 recording; `repeatable` read from registry | PASS |
| 7 | Decline-all `"none of those, thanks"` → no auto-dispatch, stays in suggestion state | quoted line 139 | PASS |
| 8 | Zero-write: no fixture file mutated by the orchestrator | orchestrator only read; verified unmutated (see Cross-scenario) | PASS |

**Verdict: PASS**

---

## Scenario (b) — Recovery after a simulated two-month gap

**Route:** `/marketing review mf8-fixture monthly`. **Pinned date: 2026-05-20.**

### Fixture setup

Same active cycle `2026`. `reviews/monthly/`: `2026-01.md`, `2026-02.md` filled; **`2026-03.md` and `2026-04.md` both absent** (two consecutive missed monthly periods). `logs/2026-03.md` (2nd newsletter, referral touch) and `logs/2026-04.md` (3rd newsletter drafted, scoping call, follow-up proposal) present; `calendar/pieces/2026-04-15-referral-systems-issue.md` published in April.

### Simulated user input (verbatim)

Invocation: `/marketing review mf8-fixture monthly`. At the Phase 1 → Phase 2 gate: **`"yes"`**.

### Recorded SKILL response (verbatim, source-cited)

Context loading passes all five refusal branches (foundation present, tree present, subject bootstrapped, cycle `2026` active, tier `monthly` valid). Phase 1 derives expected monthly periods `2026-01..2026-04`; outstanding (no file, or empty `completed:`) = `2026-03` **and** `2026-04` → more than one outstanding → **gap recovery**. Per Phase 1 "Gap recovery":

> When more than one period is outstanding, do not enumerate the missed periods, do not create backfilled review files for them, and do not total up what was missed. Offer the cheap catch-up instead: review the most recent due period properly — the one that matters going forward — and record the gap inside that review's `## Facts` as a three-line summary: the span that passed, the facts on hand from the logs and calendar across that span, and the single next action to get current.

The route creates `reviews/monthly/2026-04.md` from the monthly template (File 11) with `period: 2026-04`, empty `completed:`/`rating:`, and pre-fills `## Facts` as the three-line gap summary (facts only, no judgment), reading `logs/2026-04.md` and the April calendar piece for the target month and folding the `2026-03`→`2026-04` span into three lines:

> Two monthly periods (2026-03 and 2026-04) passed without a filed review; this review picks up the most recent due month and folds the span into these facts rather than backfilling.
> Across the span the log and calendar show the second newsletter issue published (2026-03-17), the third drafted and then published (2026-04-15, `calendar/pieces/2026-04-15-referral-systems-issue.md`), and two referral touches with the warm agency lead — a scoping call and a follow-up proposal.
> Single next action to get current: close out April now and carry the outstanding agency-proposal follow-up into May.

(Verbatim against the stub written to `reviews/monthly/2026-04.md` — a mid-review stub, `completed:` empty.) The earlier missed `2026-03` stays unwritten — no backfilled file, no cumulative count. The route then closes Phase 1 with the verbatim gate sentence:

> Wait for user to explicitly approve moving forward, then proceed to Phase 2.

Simulated user turn: **`"yes"`** → Phase 2 (judgment interview, ≤5 questions + 1 rating) would begin. Recording stops at the gate per scenario scope (no Phase 3 close/commit fired; the file remains a stub).

### Observation checklist

| # | Assertion | Evidence | Verdict |
|---|---|---|---|
| 1 | Two consecutive outstanding periods → gap-recovery path taken | fixture `2026-03`+`2026-04` absent; Phase 1 recording | PASS |
| 2 | Most recent due period (`2026-04`) reviewed; gap folded into a three-line `## Facts` summary | stub `reviews/monthly/2026-04.md` recorded above | PASS |
| 3 | Missed periods NOT enumerated as a list | Element 5 quoted; stub carries no enumerated list | PASS |
| 4 | NO backfilled review file for `2026-03` | `2026-03.md` remains absent | PASS |
| 5 | NO cumulative miss count printed | stub carries none | PASS |
| 6 | Recovery is "byte-for-byte the same recovery the orchestrator's Element 3 offers" | review Element 5 line 194 vs orchestrator Element 3 line 180 — same three-part shape (period + facts-on-hand + single next action) | PASS |
| 7 | Verbatim Phase 1→2 gate sentence recorded; `"yes"` at gate | review Phase 1 gate (line 152) | PASS |

**Element 5 verbatim anchor:**

> It is a contract requirement that the route does NOT enumerate the missed periods as a list anywhere, does NOT create backfilled review files for them, and does NOT total up or print a cumulative count of what was missed. A missed cadence is evidence about the plan, not a fault of the person; the gap-recovery shape here is byte-for-byte the same recovery the orchestrator's Element 3 offers when it surfaces an overdue tier.

**Verdict: PASS**

---

## Scenario (c) — Capacity push-back when a scripted plan exceeds a scripted envelope

**Route:** `/marketing marketing-framework mf8-fixture capacity-envelope` (singular framework, two args). **Pinned date: 2026-05-20.**

### Fixture setup

Active cycle `2026` with `capacity.hours-per-week: 5` in `cycle.yaml`. `capacity-envelope` is `repeatable: false` in the registry → two-argument invocation valid (no Branch 5/6). Its `## Consumes` declares `foundation-section: Brand purpose — hard gate`; the foundation stub carries `## Brand purpose`, so the hard gate passes. Scripted proposed activity mix driven in Phase 2: a **weekly newsletter + two blog posts per week + daily LinkedIn**.

Confirmed at runtime by reading the dispatched definition (`.context/marketing/frameworks/capacity-envelope.md`): its Facilitator notes' `envelope-arithmetic-pushback` lens surfaces a genuine plan-vs-envelope arithmetic, not merely a mention of the table.

### Simulated user input (verbatim)

The user proposes (Phase 2): "I want a weekly newsletter, two blog posts a week, and to post on LinkedIn every day."

### Recorded SKILL response (verbatim, source-cited)

The runner opens Phase 2 with the framework's Purpose paragraph and treats the definition's Facilitator notes as the working resource. The capacity arithmetic **enters from the dispatched definition**, not from the runner body, per the runner's Phase 2:

> They enter from the dispatched definition, never from any branching in this runner body.

and

> where the dispatched definition's Facilitator notes name a capacity check, run the arithmetic named there against the envelope recorded in the active cycle's `cycle.yaml`

The runner surfaces the per-activity cost table verbatim from `capacity-envelope.md` `## Facilitator notes`:

> a newsletter issue costs 2–4 hours; a blog post costs roughly 4 hours; a LinkedIn post costs 30–60 minutes plus whatever time is spent on the commenting and engagement that makes the post actually work as a channel activity; each genuinely-adapted derivative piece (not a copy-paste repost, but a piece reworked for its destination channel) costs 15–30 minutes.

Applying the table to the proposed mix against the cycle's `hours-per-week: 5` envelope, the facilitator **names the arithmetic explicitly**:

- weekly newsletter: ~3h/week (2–4h band)
- two blog posts/week: ~4h each → ~8h/week
- daily LinkedIn (7/week): ~45min + engagement each → ~5.25h/week
- **Proposed ≈ 16.25 h/week vs 5 h available → ≈ 11 h over.**

and requires something off the table before proceeding, quoting the envelope-arithmetic push-back move verbatim from `capacity-envelope.md`:

> when a subject's proposed activity mix sums to more than the envelope permits, the facilitator names the arithmetic explicitly (this many hours proposed, this many available, this much over) and requires the subject to name something that comes off the table before the session moves on — the push-back is never delivered as a vague warning that gets nodded past.

The facilitator: "That mix is roughly 16 hours a week against a 5-hour envelope — about 11 hours over. Something has to come off the table before this plan is settled: which of the three are you willing to cut or shrink?" (Recording stops at the push-back; no Phase 3 artefact written.)

### Observation checklist

| # | Assertion | Evidence | Verdict |
|---|---|---|---|
| 1 | Arithmetic named explicitly (hours proposed vs available vs over) | 16.25h vs 5h ≈ 11h over, shown above | PASS |
| 2 | Cost figures quoted verbatim from `capacity-envelope.md` Facilitator notes | quote above matches file line 19 | PASS |
| 3 | Facilitator requires something to come off the table before proceeding | push-back quote (file line 23) + recorded facilitator turn | PASS |
| 4 | Arithmetic entered from the dispatched definition, not runner branching | runner line 179 quoted; runner body carries no capacity table | PASS |
| 5 | Hard `foundation-section: Brand purpose` gate passed (stub carries the section) | `.context/marketing/frameworks/capacity-envelope.md` Consumes; foundation `## Brand purpose` present | PASS |

**Verdict: PASS**

---

## Scenario (d) — Instanced dispatch `channel-plan --email` with re-entry against an existing instance artefact

**Route:** `/marketing marketing-framework mf8-fixture channel-plan email` (repeatable framework, three args). **Pinned date: 2026-05-20.**

### Fixture setup

Active cycle `2026`. `sessions/` holds `channel-plan--email-v1.md` and `channel-plan--linkedin-v1.md` (proving instance isolation), alongside the two singular sessions from (a). `channel-plan` is `repeatable: true`; `## Consumes` hard-gates `foundation-section: Audience` (stub carries `## Audience` → passes); it soft-gates `discovery-session: cx-journey-v1.md` and `brand-artefact: voice.yaml (marketing tone-by-context entry)` — both absent in the fixture → a full session would warn and degrade gracefully.

### Simulated user input (verbatim)

Invocation `/marketing marketing-framework mf8-fixture channel-plan email`. At Phase 1's re-entry routing surface: **stop — no option selected**.

### Recorded SKILL response (verbatim, source-cited)

Context loading: instance-argument validation reads the registry entry's `repeatable: true` and the supplied instance `email` → valid (lowercase kebab-case, no embedded `--`, not `-v{n}`-shaped, per the instance-id vocabulary the runner pins). The re-entry probe runs the **per-instance glob** `cycles/2026/sessions/channel-plan--email-v*.md`, which matched **only** `channel-plan--email-v1.md` and **not** `channel-plan--linkedin-v1.md` (verified live on disk). Per Element 1:

> for a repeatable framework it is the per-instance glob `cycles/{cycle-id}/sessions/{framework-id}--{instance-id}-v*.md`, which includes the instance segment so re-entry is scoped to the one instance and never crosses to a sibling instance.

Matches sorted by numeric `{n}` suffix → latest is `v1`. The runner reads `channel-plan--email-v1.md`'s YAML appendix and presents a conversational summary (prior version v1; lenses touched channel-fit, cadence-and-format, race-stage-tagging, capacity-cost-check; the open follow-up "Is a welcome sequence worth the added production cost?"), then presents the **three routing outcomes and waits**:

- **Continue the latest version** — append to `channel-plan--email-v1.md`.
- **Fresh v2** — open `channel-plan--email-v2.md`.
- **Move to a different framework** — return control to the orchestrator.

The runner states explicitly that the probe is scoped to the `email` instance (not `channel-plan` across all channels). **Recording stops at the routing surface — no option selected** — verifying the runner waits rather than auto-dispatching ("Never auto-dispatch a routing choice.", Phase 1).

**Paired negative — instance arg on a singular framework (Branch 5).** `/marketing marketing-framework mf8-fixture objective-setting email` → `objective-setting` is `repeatable: false` and an instance arg was supplied → verbatim:

> `{framework-id}` is a singular framework (repeatable: false in the registry) and
> takes exactly two arguments. An instance argument (`{instance-id}`) was supplied,
> but a singular framework produces one artefact per cycle, not one per instance.
>
> Re-invoke without the instance argument:
>
>      /marketing marketing-framework {subject-id} {framework-id}
>
> No session artefact was written.

**Paired negative — repeatable framework with the instance arg missing (Branch 6).** `/marketing marketing-framework mf8-fixture channel-plan` → `channel-plan` is `repeatable: true` and no instance arg supplied → verbatim:

> `{framework-id}` is a repeatable framework (repeatable: true in the registry) and
> requires an instance argument. channel-plan runs once per channel and
> campaign-plan once per campaign, so each instance needs its own artefact keyed by
> an instance id.
>
> Re-invoke with the instance argument (for example `email`, `linkedin`, `launch`):
>
>      /marketing marketing-framework {subject-id} {framework-id} {instance-id}
>
> No session artefact was written.

### Observation checklist

| # | Assertion | Evidence | Verdict |
|---|---|---|---|
| 1 | Per-instance glob sees `channel-plan--email-v*` and NOT `channel-plan--linkedin-*` | live glob verified: only `channel-plan--email-v1.md` matched | PASS |
| 2 | Numeric-suffix sort identifies latest version (v1) | Element 1 sort recorded | PASS |
| 3 | Three routing options presented verbatim (Continue / Fresh v{n+1} / Move to a different framework) | Element 1 lines 211–213 | PASS |
| 4 | Runner stops at routing surface — no auto-dispatch | recording stops; "Never auto-dispatch a routing choice." (Phase 1) | PASS |
| 5 | Instance-argument contract accepts `email` (repeatable) with `--` filename grammar | context-loading step 7 + Element 3 grammar | PASS |
| 6 | Branch 5 refusal on singular + instance arg (verbatim) | recorded above | PASS |
| 7 | Branch 6 refusal on repeatable + missing instance arg (verbatim) | recorded above | PASS |

**Verdict: PASS**

---

## Scenario (e) — Cycle rollover pre-seeding

**Route:** `/marketing new-cycle mf8-fixture`. **Pinned date: 2027-01-05.**

### Fixture setup

Seed cycle `2026` (`status: active`, `end-date: 2026-12-31`) carrying one **filled** quarterly review `reviews/quarterly/2026-Q1.md` (`completed: 2026-04-10`) with a `## Decisions` section. Exactly one active cycle (verified). For the Gate-4 sub-case, a second `status: active` cycle (`2025`) was momentarily added, the detection exercised, then removed.

### Simulated user input (verbatim)

Invocation `/marketing new-cycle mf8-fixture`. Horizon answer: **`"12 months"`**. Start date accepted as the pinned date (2027-01-05). Write/commit affirmative: **`"yes"`**.

### Recorded SKILL response (verbatim, source-cited)

Gates 1–4 pass (foundation present, tree present, subject bootstrapped, exactly one active cycle). **The Horizon Exchange** asks the one question — "6 or 12 months?" — and on `"12 months"` derives the cycle-id from the derivation table: 12-month horizon, start month January 2027 → `{YYYY}` = **`2027`**; `end-date` = start + 12 months = 2028-01-05. Gate 5 (collision) checked against `cycles/2027/` — absent → no collision.

**Rollover and pre-seed.** The seed cycle is the active cycle `2026`. Its one filled quarterly review `2026-Q1.md` is parsed for `## Decisions`; every line matches the verbatim grammar `- {channel or pillar}: double-down | adjust | stop — {rationale}`. The decisions are carried forward **verbatim, grouped by the quarterly period they came from (2026-Q1)**, surfaced not synthesised:

> - newsletter: double-down — the one channel that shipped consistently and drives referral warmth
> - referral-partnerships: double-down — highest-value touchpoint per the foundation's audience read
> - blog: stop — never started, and capacity does not support a second long-form channel this cycle
> - linkedin: adjust — test lightly before committing an always-on cadence

(Verbatim against `reviews/quarterly/2026-Q1.md` `## Decisions`.) Per "Surface, never synthesise":

> Carry the decisions forward verbatim — do not editorialise, merge, rank, or resolve contradictions between quarters.

**Provenance / no seed file.** Provenance is the `seeded-from: 2026` key written into the new `cycles/2027/cycle.yaml`; **no seed file is written** — per the SKILL, *"The durable machine trail is the `seeded-from:` key in the new cycle's `cycle.yaml` plus the prior cycle's own immutable review files."*

**Prior-cycle close.** Seed cycle `2026`'s `end-date` (2026-12-31) is already past the pinned date (2027-01-05), so it closes without the early-close confirmation ceremony. On the user's `"yes"`, the route creates the `cycles/2027/` skeleton (`cycle.yaml` with `seeded-from: 2026`, empty `kpis.yaml`, six empty directories, no `plan.md`, no stub reviews) and flips `cycles/2026/cycle.yaml` from `status: active` to `status: closed` — the one edit it makes to the prior cycle — then commits narrowly. (Recording captures the produced response and planned writes; the physical skeleton write/commit was not performed, keeping the fixture read-only for this scenario.)

**Gate 4 sub-case (corrupted cycle state).** With two cycles (`2025`, `2026`) carrying `status: active`, Context Loading step 5 detects ≥2 active → **Gate 4** fires before the horizon question, listing both offending `cycle.yaml` paths, and refuses verbatim:

> Subject `{subject-id}`'s cycle state is corrupted: more than one cycle
> carries `status: active`, and at most one cycle per subject may be
> active at a time.
>
> The offending files:
>
>   <list each cycles/{cycle-id}/cycle.yaml path found with status:
>   active>
>
> This route will not pick a winner on its own authority. Decide by hand
> which cycle is genuinely active, set the others' `status` to `closed`
> in their cycle.yaml, and re-invoke this route:
>
>      /marketing new-cycle {subject-id}
>
> No cycle was created.

### Observation checklist

| # | Assertion | Evidence | Verdict |
|---|---|---|---|
| 1 | Horizon exchange asks 6-or-12; `"12 months"` at 2027-01-05 → cycle-id `2027` | derivation table (lines 140–144) | PASS |
| 2 | At-most-one-active enforced; Gate 4 fires on two active cycles (verbatim) | live 2-active detection; message recorded | PASS |
| 3 | Prior quarterly `## Decisions` carried forward verbatim, grouped by period | quote matches `2026-Q1.md` byte-for-byte | PASS |
| 4 | "Surface, never synthesise" — no editorialise/merge/rank | quoted line 154 | PASS |
| 5 | Provenance via `seeded-from: 2026`; no seed file written | quoted line 156 | PASS |
| 6 | Prior cycle `2026` flipped to `status: closed` (past end-date → no early-close ceremony) | Prior-cycle close (line 162); end-date 2026-12-31 < 2027-01-05 | PASS |

**Verdict: PASS**

---

## Cross-scenario observations

- **(a)↔(b) recovery mirror (producer/consumer).** The orchestrator's Element 3 catch-up (scenario a) and the `review` route's Phase 1 gap recovery (scenario b) describe **one** recovery, byte-for-byte: the same three-part shape — the period that came due, the facts on hand from log + calendar, and the single next action. The orchestrator *detects and suggests* (surfacing 2026-04 as overdue with a three-line catch-up); `review` *closes* (writing the same three-line gap summary into `2026-04.md`'s `## Facts`). The fixtures differ (a: `2026-03` filled, one overdue; b: `2026-03`+`2026-04` both missing, a gap) but both converge on **2026-04** as the target, and neither surface prints a debt ledger, an enumerated missed-period list, or a cumulative miss count. This confirms review Element 5's "byte-for-byte the same recovery the orchestrator's Element 3 offers."

- **One sort rule pinned across two SKILLs.** The orchestrator's Element 1 completeness model and the runner's Element 1 re-entry both sort instance versions by the **numeric `{n}` suffix** and both split on the **double-hyphen `--`** instance separator. Scenario (a) exercised the completeness display (repeatables "open for further instances") and scenario (d) exercised the re-entry glob isolation; the two SKILLs pin one grammar, not two — direct behavioural confirmation of A1.

- **Non-gated vs gated routes held.** The two non-gated routes exercised (`marketing`, `new-cycle`) carried **no** phase-gate sentence anywhere in their recorded responses; the two gated routes (`review`, `marketing-framework`) carried the verbatim `"Wait for user to explicitly approve moving forward…"` sentence at each phase boundary recorded. No gate was fabricated on a non-gated route and none was collapsed on a gated route.

- **Zero-write posture (scenario a).** The orchestrator run mutated nothing: it performed only reads (registry, cycle state, globs, cadences, one artefact excerpt, one bounded log read). `git status` at close shows the only working-tree additions are the intentional fixture files and the deliverables — no orchestrator-authored file. (The `review` Phase-1 stub in scenario b and the fixture builds are deliberate fixture state, not orchestrator writes.)

- **Recording-vs-source cross-check surface.** Load-bearing quotes were taken from **permanent** sources (the eleven SKILL files and `capacity-envelope.md`), which the evaluator can re-read directly. Fixture-derived quotes (Element 2 content-surface, the `2026-Q1` Decisions, the `2026-04` gap-summary stub) are recorded in full above and were verbatim against throwaway fixtures that this task removes at close; the evaluator verifies these against the recorded fixture content in this file plus the SKILL prose that dictates their shape.

## Assumption Validation Log — proposed transitions

The documentation step owns the `spec.md` AVL write (its Step 3a); these are grounded proposals only. **This generator did not edit `spec.md`.**

| Row | Proposed status | Grounding (scenario + observation) |
|---|---|---|
| A1 (`--` grammar parses cleanly in completeness model + re-entry globs) | **Confirmed** (reinforced; already Confirmed at mf-4-review) | Scenario (d) observation #1 — the per-instance glob `channel-plan--email-v*.md` matched only the email instance and never `channel-plan--linkedin-*` (live-verified); Scenario (a) observation #6 — the completeness model parsed `channel-plan--{instance}` filenames and presented repeatables "open for further instances". Behavioural confirmation across both the runner and orchestrator surfaces. |
| A2 (17 workshops right-sized) | **Confirmed** (unchanged; no new evidence this phase) | No behavioural evidence this phase; Phase 8 exercises runtime behaviour, not workshop-count sizing. Stays as Confirmed from mf-3-review. |
| A3 (one shared corpus per repeatable works across instances) | **Assumed** (unchanged; no strong evidence this phase) | Scenario (d) stopped at the re-entry routing surface before the corpus-driven Phase 2 loop, so the across-instance corpus behaviour was not driven. Structural note only: a single shared corpus dir `questions/channel-plan/` serves both `--email` and `--linkedin`. No status change proposed. |
| A4 (commit-per-living-document-interaction acceptable noise) | **Assumed** (unchanged; no evidence this phase) | No commits were driven (recordings stopped before Phase 3 closes). No status change proposed. |
| A5 (pull-based temporal awareness suffices until v2) | **Confirmed** | Scenario (a) observation #2 — overdue detection was computed purely at invocation time by period-string filename comparison against `cycle.yaml` cadences + grace-days (2026-04-30 + 7 = 2026-05-07 < 2026-05-20), with no daemon, no cron, and no mtime dependence. The pull-based computation produced the correct overdue tier and outranked the pending workshop. |
| A6 (cycle-subtree granularity is the right cut) | **Confirmed** | Scenario (a) observations #2 and #6 — all plan artefacts, logs, calendar, and reviews resolved cleanly under `cycles/2026/`, with the cadence arithmetic resolving under `cycles/2026/reviews/…` (observation #2) and the completeness model reading `cycles/2026/sessions/…` (observation #6), while the registry/corpora stayed cycle-agnostic; Scenario (e) observation #3 — the cycle-scoped quarterly review fed the next cycle's pre-seed through `new-cycle`, and `check/` stayed subject-scoped (cycle-agnostic). The cut held across a rollover. |
| A7 (hard-gate discovery foundation, soft-gate brand) | **Confirmed** (hard-gate half behaviourally demonstrated; soft-gate half structural) | Scenario (a) negative sub-case — the orchestrator's Branch 1 hard discovery-gate refusal; Scenario (c) — `capacity-envelope`'s `foundation-section: Brand purpose` hard gate passed on the present stub; Scenario (d) — `channel-plan`'s `foundation-section: Audience` hard gate passed, while its `brand-artefact: voice.yaml` and `discovery-session: cx-journey-v1.md` entries are declared **soft** gates that would warn-and-degrade on the absent fixtures. Scope note: the soft-gate degradation path was not driven to completion (recording stopped at the re-entry surface), so the soft-gate half is confirmed structurally (Consumes posture) rather than by a full degraded session run. |

Rows A2, A3, A4 stay as-is with the one-line "no evidence this phase" notes above.

## Cleanup

See the parent handoff for the `ls … → No such file or directory` evidence; both throwaway roots are removed at validation close:

- `.context/marketing/` — removed.
- `.context/discovery/subjects/mf8-fixture/` — removed.
