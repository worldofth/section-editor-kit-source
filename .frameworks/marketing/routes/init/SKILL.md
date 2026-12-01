---
name: init
description: Scaffold a fresh `.context/marketing/` directory for a project adopting the marketing framework, or regenerate it during framework iteration. Project-scoped and subject-agnostic — takes no subject id and does not gate on any discovery foundation. Refuses only if `.context/marketing/` already exists and is non-empty.
---

You are bootstrapping a fresh `.context/marketing/` tree for this project.

## Lifecycle Role

The `init` route serves two moments in a project's life. The first is adoption: a project picks up the marketing framework for the first time and needs an empty-but-correct context tree (framework registry, template placeholders, the 17-framework registry, the per-framework question corpora, and the six category guidance files) so the workshop skills (`marketing` orchestrator and `marketing-framework` runner) and the living-document, cycle, synthesis, and ad-hoc routes (`log`, `review`, `new-cycle`, `synthesise-plan`, `check`) have somewhere to read from and write to. The second is iteration: during active framework development, the user may wipe `.context/marketing/` to test a clean regeneration and need to recreate the skeleton quickly. In both cases, `init` produces the same documented seed set — a minimal scaffold populated with the Phase 2–3 framework definitions and question corpora and the Phase 1 category guidance files copied in via the three recursive copy operations.

Note that at Phase 1 close the source directories for the framework definitions and question corpora (`.frameworks/marketing/templates/frameworks/` and `.frameworks/marketing/templates/questions/`) are empty — only the six category guidance files in `.frameworks/marketing/templates/categories/` are populated at this stage. The copy operations are documented and wired in full; they only do meaningful work for the `frameworks/` and `questions/` destinations once Phases 2 and 3 author the framework definitions and question corpora. An empty source produces an empty destination, which is the correct intermediate state. After Phases 2–3 land, re-running `init` (from a clean tree) would copy the populated sources in.

`init` does not populate the scaffold with subject-specific content, and it does not create any cycle content. Subjects are created per-subject by `init-subject`; cycles are created per-cycle by `new-cycle`. `.context/marketing/subjects/` is empty on scaffold and remains so until the first subject is bootstrapped.

`init` is **project-scoped and subject-agnostic**: it takes no subject id and produces nothing that depends on a subject or its discovery foundation. It is run once per project (or once per clean regeneration), not once per subject — a project scaffolds the tree a single time and then runs any number of subjects against it. The discovery foundation *is* a hard prerequisite for marketing work, but it is a **per-subject** prerequisite, enforced at the moment a subject is first worked — the subject-scoped routes (`init-subject`, `marketing`, `marketing-framework`, `log`, `review`, `new-cycle`, `synthesise-plan`, `check`, `category-retrospective`) each refuse when `.context/discovery/subjects/{subject-id}/foundation.md` is absent for the subject they are handed. `init` therefore carries no foundation gate of its own; adding one here would wrongly couple a once-per-project scaffold to one particular subject's foundation. (This mirrors `review-questions`, the other subject-agnostic route, which likewise carries no foundation refusal.)

---

## Step 1 — Pre-Flight Idempotence Check

Check whether `.context/marketing/` already exists and is non-empty.

Run this check:

```
List the contents of .context/marketing/ (if the directory exists).
```

**Decision logic:**

- If `.context/marketing/` **does not exist**, or exists but **contains no entries** (is an empty directory): proceed to Step 2.
- If `.context/marketing/` **exists and contains one or more entries**: refuse. Do not write or modify any file. Output the refusal message below, filling in the actual entries found.

**Refusal message (populate `<entries>` with the real directory listing):**

```
.context/marketing/ already exists and is not empty. Found these entries:

  <entries — list each top-level item found under .context/marketing/>

init will not overwrite an existing tree. Two safe ways to proceed:

1. To regenerate from scratch:
   Delete the folder entirely and re-run init:

     rm -rf .context/marketing

   Then invoke init again. This produces a clean scaffold with
   the seed corpus copied in fresh.

2. To add only specific missing scaffold files:
   Write them by hand, using .frameworks/marketing/routes/init/SKILL.md
   as your reference — the inline code blocks in Step 3 show the
   exact content each file should contain, and the copy-step
   description names the source trees under .frameworks/marketing/
   templates/ to recurse from. This is the right choice if you only
   need one or two missing files and want to leave the rest of your
   existing .context/marketing/ intact.

No files were written or modified.
```

The refusal is **idempotence-only**. `init` takes no subject argument and reads no discovery state, so there is no foundation gate and no subject gate here — those live in `init-subject` and the subject-scoped routes. An empty-but-present `.context/marketing/` directory is not a refusal condition; it proceeds to Step 2.

---

## Step 2 — Create Directories

Create the following seven directories. If a directory already exists (because a parent was scaffolded), that is fine — proceed:

1. `.context/marketing/`
2. `.context/marketing/frameworks/`
3. `.context/marketing/questions/`
4. `.context/marketing/categories/`
5. `.context/marketing/templates/`
6. `.context/marketing/config/`
7. `.context/marketing/subjects/`

`subjects/` is always empty at scaffold time — subjects are created per-subject by `init-subject`, and cycle content beneath them is created per-cycle by `new-cycle`; `init` creates neither `subjects/{subject-id}/` content nor any `cycles/{cycle-id}/` tree. `questions/` and `frameworks/` are populated by the recursive copy operations in Step 3 (or remain empty at Phase 1 close if the source `.frameworks/marketing/templates/questions/` and `.frameworks/marketing/templates/frameworks/` are empty, which they are until Phases 2 and 3 author them). `categories/` is populated by the first of the three recursive copies, which copies from `.frameworks/marketing/templates/categories/` — that directory is populated by mf-1-2 at Phase 1 close. No sentinel files are written into the empty directories; an empty directory is the correct scaffold state.

---

## Step 3 — Write Scaffold Files and Copy Seed Content

Step 3 has two parts. First, write the **fourteen** inline scaffold files with the exact content shown beneath each heading. Second, run the three recursive copy operations.

---

### File 1 of 14 — `.context/marketing/frameworks/index.yaml`

The framework registry. Enumerates all 17 marketing frameworks across the six ordered categories (situation-objectives × 5, strategy × 4, channel-plans × 1, content-system × 4, campaigns × 1, measurement × 2). Coverage maps per framework live in the individual detail files (copied in by the recursive-copy step below), not in this registry.

```yaml
# Framework registry — enumerates the 17 marketing frameworks across the six
# ordered categories following the SOSTAC-outer / RACE-inner spine. The workshop
# skills (marketing orchestrator, marketing-framework runner) read this file to
# discover which frameworks are in scope and to locate each framework's
# definition file.
#
# Entry shape (order fixed): {id, category, status, weight, repeatable, summary, file}
#
# status values:
#   active      — the framework is in the v1 set and eligible for deployment
#   deprecated  — the framework has been retired; kept for historical traceability
#
# weight: 1-5 default ordering weight within category. Default is 3; the
# project's question-corpus retrospective (category-retrospective) promotes
# weights based on usage signal.
#
# repeatable: true ONLY on channel-plan and campaign-plan — the two
# instance-parameterised frameworks that run once per channel / per campaign
# (artefact grammar {framework-id}--{instance-id}-v{n}.md). Every other
# framework carries repeatable: false and is singular (done-or-pending).
#
# file pointer: each entry names the framework's definition markdown file under
# .context/marketing/frameworks/{file}. Coverage maps, facilitator notes,
# consumes declarations, and primary sources live in those detail files.
#
# MAINTENANCE NOTE — id authority: the six category ids, the 5/4/1/4/1/2 counts,
# the entry SHAPE, and the two repeatable flags are canonical here and are NOT
# renegotiable downstream. The individual framework IDS below (other than the
# spec-anchored channel-plan and campaign-plan) are a Phase 1 proposal: mf-2-1
# (Categories 1-2 definitions) and mf-3-1 (Categories 3-6 definitions) are
# AUTHORITATIVE for final id selection within the fixed counts. Any id those
# tasks change MUST be backported to this registry in the same task and recorded
# as a deviation, so the registry and the definition files never drift.

total_frameworks: 17

# Six categories in canonical order (SOSTAC stage in the comment):
categories:
  - situation-objectives   # S + O — where the subject stands; objectives + KPIs
  - strategy               # S(trategy) — positioning + RACE-structured mandate
  - channel-plans          # T(actics) 1/3 — always-on, stage-tagged per channel
  - content-system         # T(actics) 2/3 — the cluster / repurposing engine
  - campaigns              # T(actics) 3/3 — time-boxed bursts
  - measurement            # C(ontrol) — measurement setup + reporting rhythm

frameworks:
  # Situation & Objectives (5) — SOSTAC S+O; opens the cycle
  - id: audience-positioning-inputs
    category: situation-objectives
    status: active
    weight: 3
    repeatable: false
    summary: "Pulls discovery foundation sections and the brand bundle into the cycle's situation picture — who the subject serves, how it is positioned, what it already says"
    file: audience-positioning-inputs.md

  - id: market-landscape-scan
    category: situation-objectives
    status: active
    weight: 3
    repeatable: false
    summary: "Competitor and market landscape scan; the one workshop where live web research is a required facilitation move, since market conditions date fastest"
    file: market-landscape-scan.md

  - id: objective-setting
    category: situation-objectives
    status: active
    weight: 3
    repeatable: false
    summary: "Sets the cycle's objectives; cycle-one defaults to input-based rather than outcome-based targets"
    file: objective-setting.md

  - id: capacity-envelope
    category: situation-objectives
    status: active
    weight: 3
    repeatable: false
    summary: "Names the sustainable weekly-hours and monthly-budget ceiling as a hard constraint every later workshop checks proposed activity against"
    file: capacity-envelope.md

  - id: kpi-definition
    category: situation-objectives
    status: active
    weight: 3
    repeatable: false
    summary: "Writes kpis.yaml — one stable stage-tagged id per objective; referenced but never redefined downstream"
    file: kpi-definition.md

  # Strategy (4) — SOSTAC S(trategy); positioning + RACE mandate
  - id: positioning
    category: strategy
    status: active
    weight: 3
    repeatable: false
    summary: "Settles how the subject wants to be understood relative to competitors and audience before any tactics are named"
    file: positioning.md

  - id: conversion-hub
    category: strategy
    status: active
    weight: 3
    repeatable: false
    summary: "Works through the website's role as the always-on conversion destination — the pages and paths reach/act activity drives toward and where convert/engage actions happen — and the conversion actions each audience segment should complete there"
    file: conversion-hub.md

  - id: race-structuring
    category: strategy
    status: active
    weight: 3
    repeatable: false
    summary: "Fixes the four-stage RACE vocabulary (reach, act, convert, engage) every Tactics category tags against"
    file: race-structuring.md

  - id: tactical-mandate
    category: strategy
    status: active
    weight: 3
    repeatable: false
    summary: "Ties positioning and RACE-structuring into a single tactical mandate the three Tactics categories execute against"
    file: tactical-mandate.md

  # Channel Plans (1, repeatable) — SOSTAC T(actics) 1/3
  - id: channel-plan
    category: channel-plans
    status: active
    weight: 3
    repeatable: true
    summary: "Per-channel always-on plan: cadence, format, primary and secondary RACE stages; runs once per channel, instance-parameterised"
    file: channel-plan.md

  # Content System (4) — SOSTAC T(actics) 2/3
  - id: pillar-cluster-architecture
    category: content-system
    status: active
    weight: 3
    repeatable: false
    summary: "Establishes the content pillars and the cluster structure every derivative traces back to"
    file: pillar-cluster-architecture.md

  - id: repurposing-engine
    category: content-system
    status: active
    weight: 3
    repeatable: false
    summary: "Anchor-to-derivative repurposing mechanics — one anchor piece feeding several genuinely-adapted derivatives across channels"
    file: repurposing-engine.md

  - id: production-workflow
    category: content-system
    status: active
    weight: 3
    repeatable: false
    summary: "Turns the repurposing motion into a sustainable production cadence within the capacity envelope"
    file: production-workflow.md

  - id: editorial-calendar
    category: content-system
    status: active
    weight: 3
    repeatable: false
    summary: "Establishes the subject's editorial-calendar operating conventions — which pillars and channels populate the calendar and the publishing rhythm per channel, and how campaign bursts and derivative pieces slot into the schedule"
    file: editorial-calendar.md

  # Campaigns (1, repeatable) — SOSTAC T(actics) 3/3
  - id: campaign-plan
    category: campaigns
    status: active
    weight: 3
    repeatable: true
    summary: "Per-campaign time-boxed burst: objective, timeframe, RACE stages targeted, which channels and content it borrows; runs once per campaign, instance-parameterised"
    file: campaign-plan.md

  # Measurement (2) — SOSTAC C(ontrol); closes the cycle back to Category 1
  - id: measurement-setup
    category: measurement
    status: active
    weight: 3
    repeatable: false
    summary: "Sets up the measurement infrastructure; reads kpis.yaml to structure reporting and never redefines a KPI id"
    file: measurement-setup.md

  - id: reporting-rhythm
    category: measurement
    status: active
    weight: 3
    repeatable: false
    summary: "Defines how the monthly and quarterly review routes consume logs, calendar, and measurement data across the cycle"
    file: reporting-rhythm.md
```

---

### File 2 of 14 — `.context/marketing/templates/framework-detail.md`

The per-framework definition schema. Each `.context/marketing/frameworks/{framework-id}.md` follows this shape. Consumed by the `marketing-framework` runner at runtime when a framework comes into scope for a session.

```markdown
<!--
Per-framework definition file. Schema requirements:
  - H1 heading = the framework name as commonly written
  - ## Purpose — what the framework does; when it surfaces depth; what evidence supports it
  - ## Coverage map — bullet list of lens ids with one-line descriptions each
  - ## Facilitator notes — tactical guidance; ALL per-framework variance
    (capacity thresholds, RACE tagging rules, web-research affordances, referral-first
    counsel) lives HERE, so the shared marketing-framework runner body carries zero
    category- or framework-conditional branching
  - ## Consumes — upstream inputs (discovery foundation sections, discovery session
    artefacts, brand artefacts) with verified paths and hard/soft gate posture
  - ## Primary sources — canonical author citations the framework draws from
Consumed by the marketing-framework SKILL at runtime; not by this route.
-->

# {Framework name}

## Purpose

What the framework is for, its intellectual lineage, and its place within the
category (situation-objectives, strategy, channel-plans, content-system,
campaigns, or measurement). Name when this framework surfaces depth, what
evidence supports it, and what problem it solves that adjacent frameworks do
not. Two or three paragraphs is typical.

## Coverage map

The set of lenses a session against this framework aims to touch. Each lens is
listed with a one-line description of what the lens is looking for. Question
corpora for this framework tag each question with a `lens:` id drawn from this
list, and session artefacts record which lenses were reached.

- `{lens-id}` — One-line description of what the lens surfaces

## Facilitator notes

Practical guidance on running a session against this framework: where answers
tend to open quickly, where friction emerges, which questions to lead with in
which subject states, how the framework recruits or is recruited by other
frameworks. All framework-specific variance lives here so the runner stays
generic — capacity-adversary thresholds and the per-activity cost table, RACE
tagging rules, whether live web research is a required move, and the
referral-first counsel are carried in this section, never branched on in the
runner body.

## Consumes

Upstream inputs this framework reads, each with a verified path and a gate
posture. The discovery foundation is a HARD gate — a missing
`.context/discovery/subjects/{subject-id}/foundation.md` (or a required section
within it) refuses the session. Brand artefacts are a SOFT gate — when absent,
the facilitator warns and degrades gracefully rather than refusing.

- `foundation-section: {H2 title}` — {what it supplies to this framework} — hard gate
- `discovery-session: {session artefact filename}` — {what it supplies} — hard or soft (state which)
- `brand-artefact: {bundle file or brand session filename}` — {what it supplies} — soft gate

## Primary sources

- {author, work, year — and a brief note on what this source contributes to the framework}
```

This schema mirrors the spec's Data Models / Framework definition section; any drift is a finding.

---

### File 3 of 14 — `.context/marketing/templates/session.md`

The workshop session artefact template — prose narrative plus structured YAML appendix. This file mirrors the sibling frameworks' session template, extended with the marketing-specific appendix: the third key carries assumption tags (cycle-one epistemic tagging) in place of the sibling's tag key, and the provenance-citations vocabulary is extended to three key prefixes.

The outer fence on this scaffold block uses four backticks so the inner triple-backtick YAML block nests cleanly.

````markdown
# Session: {framework-id}[--{instance-id}] — {subject-id} — {cycle-id} — v{n}

A session artefact is the durable record of one conversational workshop against
one framework for one subject, inside one planning cycle. It holds two things:
the prose reasoning trail that shows how the session moved (what was asked, what
surfaced, where depth was produced, where friction emerged) and a structured
appendix that captures machine-readable signal for later retrospective
extraction, synthesis, and plan derivation. Preserve both; the prose is for the
future human reader, the appendix is for the evolution loop and for downstream
routes (category-retrospective, synthesise-plan, and the deferred
marketing-impact route) that read the structured fields directly.

## Narrative

Write the session's reasoning trail as prose. Record the questions asked, the
character of the answers, the moments of depth or deflection, the follow-ups
that emerged, and any tensions surfaced between framework lenses or across prior
sessions. This is a reading document, not a transcript — summarise rather than
quote, but keep enough texture that a reader returning six months later can
reconstruct what happened and why.

When confidence in an answer is low, flag it here. When the session surfaces a
tension with a prior session's artefact, name that tension and the sessions on
both sides.

## Coverage

Note which lenses from the framework's coverage map were reached during this
session and which were not. The structured appendix carries the machine-readable
record; this section is prose context for the retrospective reader.

## Assumptions

Where a decision this session made rests on an assumption rather than evidence —
common in a subject's first cycle — record it here in prose and tag it in the
appendix below. Each tagged decision carries its basis (`evidence` or
`assumption`) and a revisit marker; cycle-one assumptions are revisited at the
first quarterly review, where they either convert to evidence or get culled.

---

```yaml
questions-deployed:
  - id: q1
    lens: {lens-id}
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "{string or null}"
lenses-touched:
  - {lens-id}
assumption-tags:
  - decision: "{the decision this tag qualifies}"
    basis: assumption          # evidence | assumption
    revisit: first-quarterly
provenance-citations:
  - foundation-section: "{discovery foundation H2 title}"
  - discovery-session: "{discovery session artefact filename}"
  - brand-artefact: "{bundle file or brand session filename}"
session-retrospective-notes: "{string or empty}"
re-entry-markers: null         # or {predecessor: "...", continuation-point: "..."}
```
````

This schema mirrors the spec's Data Models / Session artefact appendix section
(six keys, order fixed; the extended two-namespace provenance vocabulary shown
by its three key prefixes above); any drift is a finding.

---

### File 4 of 14 — `.context/marketing/templates/category-synthesis.md`

The category synthesis template — prose-primary markdown that `category-retrospective` writes when aggregating across a category's sessions within a cycle.

```markdown
# Synthesis: {category} — {subject-id} — {cycle-id}

A category synthesis integrates the session artefacts produced across a
category's frameworks for one subject within one planning cycle. Its purpose is
not to resolve differences between frameworks but to hold them — surfacing
tensions explicitly so the plan derivation (synthesise-plan) and the next
category can engage with them rather than smooth them over. Every claim in this
document must cite the session artefact or artefacts it comes from.

## Tensions held

Record the tensions this category surfaced across its frameworks. A tension is a
place where two sessions or two frameworks produced answers that do not fully
reconcile — the subject's stated ambition in one framework and their capacity
envelope in another, two lenses on the same channel that point in opposite
directions, or a foundation section and a session output that pull against each
other. Name the tension, name its sources, and leave it open.

## Cross-framework patterns

Record the patterns that recurred across sessions within this category —
language the subject returned to, lenses that produced consistent depth, lenses
that fell flat, follow-up questions that emerged more than once. These are the
signals the retrospective promotes into question-weight changes.

## Weight-promotion candidates

Name the questions or lenses whose usage signal (from the sessions' structured
appendices) warrants a weight increase. The category-retrospective route updates
weights under human approval.

## Emerging questions

Record any questions that emerged from the session dialogue that are not yet in
the question corpus. These are candidates for addition via review-questions.

## Session citations

List every session artefact this synthesis draws from, with a one-line note on
what each session contributed.

- `{framework-id}[--{instance-id}]-v{n}.md` — {one-line contribution summary}
```

---

### File 5 of 14 — `.context/marketing/templates/questions-index.yaml`

The per-framework question-index schema. This is the shape of the `index.yaml` file that lives at the root of each framework's question corpus directory.

```yaml
# Per-framework question index. Each framework's question corpus directory
# carries one of these at questions/{framework-id}/index.yaml alongside one
# markdown file per question. Workshop skills read this file to discover which
# questions are available for the framework and to consult their weights and
# coverage-lens assignments before deploying them in a session.
#
# For the two repeatable frameworks (channel-plan, campaign-plan) there is one
# shared corpus per framework, not one per instance — channel-specific and
# campaign-specific wisdom lives in the session artefact and live web research,
# not in the corpus, so the question-shaped corpus stays evergreen across
# instances.

framework-id: {framework-id}
framework-category: {situation-objectives|strategy|channel-plans|content-system|campaigns|measurement}
coverage-lenses: []   # list of lens ids from the framework's coverage map

questions: []
# Entry shape:
#   - id: kebab-case-question-id
#     weight: 3
#     lens: {lens-id-from-coverage-lenses}
#     status: active        # active | retired
#     summary: "One-line summary of the question"
#     file: {question-id}.md
```

This schema mirrors the spec's Data Models / Question corpus section; any drift is a finding.

---

### File 6 of 14 — `.context/marketing/templates/question-detail.md`

The per-question detail schema. Each `{framework-id}/{question-id}.md` follows this shape.

```markdown
<!--
Per-question detail file. Schema requirements:
  - H1 heading = the question text as asked in a session
  - ## Purpose   — what the question is for; the lens it opens
  - ## Expectation — what a good answer surfaces; shape of a generative response
  - ## Deployment hints — when and how to deploy the question; follow-ups it suggests
  - ## History — citation of the primary source and weight history
No YAML frontmatter; the index.yaml at the framework's root carries the
machine-readable metadata and points at this file via the `file:` pointer.
-->

# {Question text as asked}

## Purpose

What the question is for — the lens it opens, the shape of insight it targets,
why this question rather than a superficially similar one. One or two paragraphs.

## Expectation

What a good answer to this question surfaces. The shape of a generative
response, often contrasted with common shallow or deflective responses the
facilitator should not accept as complete.

## Deployment hints

When this question lands well (early in a session, after a warm-up, following a
particular other question), when it does not, and any context the facilitator
should hold while deploying it. What follow-up questions it suggests when the
answer produces depth.

## History

- source: {primary-source citation — author + work — and a brief note on how the
  question came into the corpus}
- weight history: [initial: {N} at {ISO-date}; {subsequent changes with reason}]
```

---

### File 7 of 14 — `.context/marketing/templates/cycle.yaml`

The planning-cycle config. `new-cycle` writes one of these per cycle at `subjects/{subject-id}/cycles/{cycle-id}/cycle.yaml`. It holds the horizon, dates, status, capacity envelope (recorded by the capacity workshop), the review cadences with their grace days, and the seed pointer to the prior cycle.

```yaml
# Planning-cycle config. One per cycle at
# subjects/{subject-id}/cycles/{cycle-id}/cycle.yaml. At most one cycle per
# subject is `status: active` at a time. The orchestrator reads the cadences
# block to compute overdue / approaching reviews by comparing expected period
# strings against existing review filenames (no daemon; lexicographic order is
# chronological by construction), applying the grace-days per cadence.

cycle-id: {cycle-id}          # {YYYY}-h1 | {YYYY}-h2 for a 6-month horizon; {YYYY} for a 12-month horizon
horizon-months: 6             # 6 | 12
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

seeded-from: none             # prior cycle-id whose quarterly reviews pre-seeded this cycle's situation input, or `none`
```

---

### File 8 of 14 — `.context/marketing/templates/kpis.yaml`

The KPI register. Written once by the KPI-definition workshop at `subjects/{subject-id}/cycles/{cycle-id}/kpis.yaml`; referenced by the measurement-setup framework and the review routes; never redefined downstream. One entry per objective, each with a stable id tagged to a single RACE stage.

```yaml
# KPI register. Written once by the KPI-definition workshop; referenced by the
# measurement-setup framework and the review routes, never redefined. Each entry
# carries a stable id — downstream reads cite the id, so it must not change once
# assigned within a cycle.

kpis:
  - kpi-id: kpi-1
    objective: "{the objective this KPI measures}"
    race-stage: reach          # reach | act | convert | engage
    type: engagement           # business-impact | engagement
    source: "{where the number is read from — e.g. newsletter platform export}"
    target: "{target value for the cycle}"
    baseline: "{value at cycle start, or none if this is the first cycle}"
```

---

### File 9 of 14 — `.context/marketing/templates/calendar-piece.md`

The editorial-calendar piece template — one file per piece at `subjects/{subject-id}/cycles/{cycle-id}/calendar/pieces/{YYYY-MM-DD}-{slug}.md`. Frontmatter is the machine-parseable v2-sync surface; required-field minimalism keeps entry conversational. Any grid or list views are generated from these files, never hand-maintained.

```markdown
---
title: "{piece title}"
status: draft                  # idea | planned | draft | review | scheduled | published | killed
publish: {YYYY-MM-DD}          # ISO date
channel: {channel}             # e.g. newsletter, blog, linkedin — a channel a channel-plan instance covers
race-stage: engage             # reach | act | convert | engage
pillar: "{content pillar this piece sits under}"
# campaign: {campaign-instance-id}     # optional — set when the piece belongs to a campaign burst
# derivative-of: {anchor-piece-slug}   # optional — set when the piece is a derivative of an anchor piece
---

# {piece title}

Working notes, outline, or draft for the piece. The frontmatter above is the
machine-readable contract the orchestrator and generated calendar views read;
this body is free-form working space for the human and facilitator.
```

---

### File 10 of 14 — `.context/marketing/templates/log.md`

The production-log template — one file per month at `subjects/{subject-id}/cycles/{cycle-id}/logs/{YYYY-MM}.md`. `log` appends dated one-line records; a single bullet is a valid entry. The monthly review closes the month's log file (immutable thereafter).

```markdown
<!--
Production log for one month, at logs/{YYYY-MM}.md. When the day's first entry
lands, append a `## YYYY-MM-DD` heading; then add one-line `- key: text` records
under it. Recognised keys include published:, drafted:, note:, referral-touch:
— the set is open; add others as they fit. One bullet is a valid entry. The
monthly review closes this file; once closed it is immutable (good for git,
good for v2 sync).
-->

## {YYYY-MM-DD}

- published: {one line — what shipped, and where}
- drafted: {one line — what moved into draft}
- note: {one line — anything worth a durable record}
- referral-touch: {one line — a referral or partnership touch made}
```

---

### File 11 of 14 — `.context/marketing/templates/review-monthly.md`

The monthly review template — one file per month at `subjects/{subject-id}/cycles/{cycle-id}/reviews/monthly/{YYYY-MM}.md`. The agent pre-fills `## Facts` from the month's log and calendar; the human answers the judgment sections and sets one rating. Absence of `completed` marks an auto-created stub. Closing a monthly review closes that month's log file.

```markdown
---
period: {YYYY-MM}
completed:                     # ISO date the human finished the review; absence marks an unfilled stub
rating:                        # 1-10 integer, set by the human at close
---

# Monthly review — {YYYY-MM}

## Facts

<!-- Agent pre-fills this section from the month's log ({YYYY-MM}.md) and the
     calendar pieces published in the period, before the human arrives. Facts
     only — no judgment. -->

## What worked

## What didn't

## Changes

## Top 3 priorities
```

---

### File 12 of 14 — `.context/marketing/templates/review-quarterly.md`

The quarterly review template — one file per quarter at `subjects/{subject-id}/cycles/{cycle-id}/reviews/quarterly/{YYYY-Qn}.md`. Same pre-fill and judgment shape as the monthly review, plus a `## Decisions` section: the quarterly review ends in explicit double-down / adjust / stop decisions per channel and pillar, and those decisions become the next cycle's pre-seeded situation input at rollover.

```markdown
---
period: {YYYY-Qn}
completed:                     # ISO date the human finished the review; absence marks an unfilled stub
rating:                        # 1-10 integer, set by the human at close
---

# Quarterly review — {YYYY-Qn}

## Facts

<!-- Agent pre-fills this section from the quarter's logs, calendar pieces, and
     the monthly reviews inside the quarter, before the human arrives. Facts
     only — no judgment. Each tier reads the tier below. -->

## What worked

## What didn't

## Changes

## Top 3 priorities

## Decisions

<!-- Explicit double-down / adjust / stop decisions, one line per channel and
     per pillar, structured to answer Situation & Objectives (Category 1)
     directly. These decisions are what new-cycle reads to pre-seed the next
     cycle's situation input, closing the plan-evolution loop. -->

- {channel or pillar}: double-down | adjust | stop — {one-line rationale}
```

---

### File 13 of 14 — `.context/marketing/templates/plan.md`

The synthesised plan template — `synthesise-plan` regenerates this file at `subjects/{subject-id}/cycles/{cycle-id}/plan.md` (~2 pages) mechanically from session artefacts and category syntheses. Regenerated, never hand-edited; provenance headers walk back to the sessions each claim came from.

```markdown
---
cycle-id: {cycle-id}
generated: {YYYY-MM-DD}
source: synthesise-plan
---

# Marketing plan — {subject-id} — {cycle-id}

<!-- Regenerated by synthesise-plan; NEVER hand-edited. Every section is
     mechanically derived from the cycle's session artefacts and category
     syntheses. Keep provenance headers walkable back to the sessions each
     claim came from; if a section needs content the sessions do not carry,
     the fix is to run the missing workshop, not to hand-author here. -->

## Objectives

Derived from the objective-setting and KPI-definition sessions.

## Strategy summary

Derived from the strategy-category sessions (positioning, conversion-hub role,
RACE-structuring, tactical mandate).

## Channel roles

Derived from the channel-plan instances — each channel's role and primary /
secondary RACE stages.

## Quarterly themes

The rolling 90-day focus (SOSTAC's absorbed Action stage), derived from the
strategy and campaign sessions.

## Campaign calendar

Derived from the campaign-plan instances — each campaign's window and targeted
stages.

## Capacity allocation

Derived from the capacity-envelope session — how the envelope's hours and budget
are allocated across channels, content, and campaigns.

## Review schedule

Derived from cycle.yaml's cadences — the monthly and quarterly review dates for
this cycle, with grace days.
```

---

### File 14 of 14 — `.context/marketing/config/preferences.yaml`

The preferences stub. Sensible defaults set at scaffold time; the user edits this file when the project has a considered reason to diverge.

```yaml
# Project-local facilitator preferences for the marketing framework. Edit these
# values when the project has a considered reason to diverge from the defaults.
# Key-naming convention: hyphenated keys, matching the session-artefact appendix
# schema, the framework registry, and the cycle config. A single convention
# across all marketing YAML files keeps reader code uniform.

facilitator-tone: warm-direct        # warm-direct | clinical | playful
question-weight-bump-increment: 1    # how much category-retrospective bumps weights on positive signal
prompt-for-session-notes-at-close: true
capacity-adversary-posture: strict   # strict | advisory — how hard the capacity push-back is
default-horizon-months: 6            # 6 | 12 — the horizon new-cycle proposes by default
```

---

### Recursive copy operations

After writing the fourteen inline files above, run the following three recursive copy operations to seed the context layer from the framework-layer templates. The framework template directories are filled by the authoring phases, and this route runs at project-bootstrap time (after all phases complete), so it references the source paths without requiring them to be populated when it runs during framework development.

**Copy 1 — Category guidance files:**

```sh
cp -r .frameworks/marketing/templates/categories/* .context/marketing/categories/
```

This copy is meaningful at Phase 1 close: mf-1-2 authored the six category guidance files (`situation-objectives.md`, `strategy.md`, `channel-plans.md`, `content-system.md`, `campaigns.md`, `measurement.md`) in `.frameworks/marketing/templates/categories/`. After this copy, `.context/marketing/categories/` contains all six files.

**Copy 2 — Framework definitions:**

```sh
cp -r .frameworks/marketing/templates/frameworks/* .context/marketing/frameworks/
```

This copy documents the framework-definition seeding. At Phase 1 close, `.frameworks/marketing/templates/frameworks/` is empty — Phases 2 and 3 author the 17 framework definition files. An empty source produces an empty destination, which is the correct intermediate state. After Phases 2–3 land, re-running `init` from a clean tree would populate `.context/marketing/frameworks/` with all 17 definition files alongside the `index.yaml` registry written inline as File 1 above.

**Copy 3 — Question corpora:**

```sh
cp -r .frameworks/marketing/templates/questions/* .context/marketing/questions/
```

This copy documents the question-corpus seeding. At Phase 1 close, `.frameworks/marketing/templates/questions/` is empty — Phases 2 and 3 author the per-framework question corpora. An empty source produces an empty destination, which is the correct intermediate state. After Phases 2–3 land, re-running `init` from a clean tree would populate `.context/marketing/questions/` with framework-id subdirectories, each containing an `index.yaml` and one or more question detail markdown files.

The trailing `/*` on each copy command is required: `cp -r source/ dest/` would place `source` as a child directory of `dest`, producing a nested tree. The `/*` glob form copies the directory's contents into `dest/`, yielding the intended flat layout.

---

## Step 4 — Verification and Success Report

After Step 3 completes, verify the scaffold is correct before reporting success. Report any gap before continuing.

### Verification table

| Check | Expected |
|---|---|
| Directory presence | All seven `.context/marketing/` directories exist: the root plus `frameworks/`, `questions/`, `categories/`, `templates/`, `config/`, `subjects/`. |
| File 1 — `frameworks/index.yaml` | Present, parses as valid YAML, `total_frameworks: 17`, six categories in canonical order, 17 entries at counts 5/4/1/4/1/2, `repeatable: true` on exactly `channel-plan` and `campaign-plan`. |
| Files 2–13 — twelve templates under `templates/` | All twelve present and non-empty: `framework-detail.md`, `session.md`, `category-synthesis.md`, `questions-index.yaml`, `question-detail.md`, `cycle.yaml`, `kpis.yaml`, `calendar-piece.md`, `log.md`, `review-monthly.md`, `review-quarterly.md`, `plan.md`. |
| File 14 — `config/preferences.yaml` | Present, parses as valid YAML, five top-level keys present: `facilitator-tone`, `question-weight-bump-increment`, `prompt-for-session-notes-at-close`, `capacity-adversary-posture`, `default-horizon-months`. |
| Categories copy | `.context/marketing/categories/` contains all six category guidance files — `situation-objectives.md`, `strategy.md`, `channel-plans.md`, `content-system.md`, `campaigns.md`, `measurement.md`. |
| Frameworks copy | `.context/marketing/frameworks/` may be empty or may contain framework definition files, depending on whether Phases 2–3 have run yet. No error if empty at Phase 1 close; the `index.yaml` registry is sufficient. |
| Questions copy | `.context/marketing/questions/` may be empty or may contain framework-id subdirectories, depending on whether Phases 2–3 have run yet. No error if empty at Phase 1 close. |
| Subjects empty | `.context/marketing/subjects/` exists and is empty — no subject or cycle content is created by init. |

### On failure

If any directory is missing, any file is missing or fails to parse as valid YAML, or the `frameworks/index.yaml` registry counts do not match the on-disk reality: name the failed check, the actual state, and the recovery path (delete `.context/marketing/` and re-run `init` from a clean tree). Do not declare success until all checks pass.

### Success report

When all checks pass, output:

```
.context/marketing/ scaffolded successfully.

Created 7 directories and wrote 14 scaffold files inline plus ran 3 recursive
copy operations from .frameworks/marketing/templates/.

  Directories: frameworks/, questions/, categories/, templates/, config/,
               subjects/ (plus the parent .context/marketing/)

  Inline scaffolds: frameworks/index.yaml
                    templates/framework-detail.md
                    templates/session.md
                    templates/category-synthesis.md
                    templates/questions-index.yaml
                    templates/question-detail.md
                    templates/cycle.yaml
                    templates/kpis.yaml
                    templates/calendar-piece.md
                    templates/log.md
                    templates/review-monthly.md
                    templates/review-quarterly.md
                    templates/plan.md
                    config/preferences.yaml

  Copied:  categories/ — 6 category guidance files
           frameworks/ — 17 framework definition files if Phases 2–3 have run,
                         empty otherwise (correct intermediate state at Phase 1 close)
           questions/  — per-framework question corpora if Phases 2–3 have run,
                         empty otherwise (correct intermediate state at Phase 1 close)

  Framework registry: 17 frameworks across 6 categories (5/4/1/4/1/2)
    Situation & Objectives (5): audience-positioning-inputs, market-landscape-scan,
                                objective-setting, capacity-envelope, kpi-definition
    Strategy (4):               positioning, conversion-hub, race-structuring, tactical-mandate
    Channel Plans (1):          channel-plan (repeatable)
    Content System (4):         pillar-cluster-architecture, repurposing-engine,
                                production-workflow, editorial-calendar
    Campaigns (1):              campaign-plan (repeatable)
    Measurement (2):            measurement-setup, reporting-rhythm

Next step: run /marketing init-subject {subject-id} to bootstrap a subject, then
/marketing new-cycle {subject-id} to open its first planning cycle. From there,
/marketing {subject-id} enters the orchestrator, which presents the registry
state and suggests the first framework to run.
```

---

## Boundaries

`init` writes only under `.context/marketing/`. It never writes under `.frameworks/` or `.claude/` (per the framework's conventions), never touches a subject's discovery foundation, and never creates subject or cycle content. It reads only `.context/marketing/` (for the idempotence check) and the three `.frameworks/marketing/templates/` source directories (for the recursive copies). It runs no git commands — the orchestrator owns commits.

## What This Route Does NOT Do

- **Does NOT take a subject id or read discovery state.** It is project-scoped and subject-agnostic; the per-subject foundation gate lives in `init-subject` and every subject-scoped route, never here.
- **Does NOT create `subjects/{subject-id}/` content.** That is `init-subject`'s job. `subjects/` is left empty.
- **Does NOT create any `cycles/{cycle-id}/` tree** — no `cycle.yaml`, `kpis.yaml`, sessions, calendar, logs, reviews, or plan. That is `new-cycle`'s job. This route only ships the *templates* those artefacts are later written from.
- **Does NOT author framework definitions or question corpora.** Phases 2–3 author them into `.frameworks/marketing/templates/{frameworks,questions}/`; init copies whatever is there.
- **Does NOT overwrite an existing non-empty tree.** It refuses with the two-way delete-or-hand-write message. The refusal is idempotence-only — there is no foundation or subject refusal in this route.
