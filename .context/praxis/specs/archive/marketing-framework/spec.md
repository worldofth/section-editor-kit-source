# Feature: Marketing Framework

## Problem Statement

The framework stack has discovery (who you are, who you're for, what you say) and brand (how you look and sound) but nothing that answers where, when, and how you show up. A maker finishing the brand corpus today has strategic positioning, a voice system, and a design bundle — and no framework-shaped process for turning them into a time-bound marketing plan, channel decisions, a content system, or a measurement loop. SEK (the first subject this framework will serve) is pre-launch and needs exactly that.

This spec authors a third sibling framework at `.frameworks/marketing/` (portable infrastructure) plus `.context/marketing/` (project state): six ordered workshop categories following a SOSTAC-outer / RACE-inner spine, 17 framework definitions with question corpora, a shared per-framework runner extended with instance parameterisation for repeatable workshops (per-channel plans, per-campaign plans), and — the structurally novel part — an operating system around the plan: living documents (editorial calendar, production logs, cadenced reviews), pull-based temporal awareness in the orchestrator, and planning cycles whose quarterly reviews feed the next cycle's situation analysis. Unlike its siblings, this framework is **cyclical by design**: it does not end at a synthesis document; the Measurement & Control category produces data that becomes input for the next planning round.

Like the brand framework, this one is **explicitly designed for reuse across projects and subjects** — no default subject is assumed. The project-scoped `init` scaffolds the context tree; a separate subject-scoped `init-subject` bootstraps each subject later; `new-cycle` bootstraps each planning cycle within a subject. v1 is filesystem-bound; v2 may add external calendar/todo tooling, so every v1 living-document format must be machine-parseable from day one.

## Epistemic Humility

### What We Know (HIGH confidence)

- The sibling-framework architecture is proven twice (praxis → discovery → brand) and the brand donor's anatomy is verified by direct codebase research: init scaffolding with idempotence refusal, zero-write orchestrator with the single-response no-acknowledge-gate discipline, shared runner with three gated phases and the six-key YAML artefact appendix, human-gated corpus mutation, lightweight ad-hoc route shapes, per-route narrow commit discipline, lazy context loading, and paired `## Boundaries` / `## What This Route Does NOT Do` sections in every route.
- The parameterisation surface for repeatable workshops is precisely scoped: only the identity/addressing layer changes (runner argument contract, artefact filename grammar, re-entry glob, orchestrator completeness model). The phase machinery, coverage tracking, and commit discipline transfer unchanged.
- The upstream consumption paths are verified on disk: the discovery foundation's 8 H2 sections; audience-layer inputs (ideal-client, empathy-map, JTBD, both CX journeys) living as discovery *session artefacts*, not foundation sections; the brand bundle's `voice.yaml` already carrying a `marketing` tone-by-context entry; `messaging-hierarchy-v1.md` carrying CTA-by-audience and proof-point integrity rules.
- SOSTAC-outer with RACE structuring tactics and KPIs is Chaffey's own stated integration, not folk practice. The "Plan" stage of PRACE dissolves under SOSTAC-outer, so the tag taxonomy is 4-stage RACE.
- Living-document format conventions are evidence-backed: piece-per-file editorial calendar with YAML frontmatter (hand-maintained calendar grids do not survive; views are generated), month-file production logs with dated headings, period-named review files (`YYYY-MM.md`, `YYYY-Qn.md`) with each tier reading the tier below, and filename-as-period-string comparison for daemon-free overdue detection.
- Solo-practice capacity clusters at 3–8 hrs/week sustained (floor: 30 min/day), with per-activity costs: newsletter issue 2–4h, blog post ~4h, LinkedIn post 30–60min plus commenting, each genuinely-adapted derivative 15–30min. Sober repurposing multiplier is 1 anchor → 3–6 derivatives. Referral/word-of-mouth is the top client source for ~75–84% of solo practitioners, highest-converting, fastest-payback, and unsystematised in ~70% of businesses.
- Abandonment research: people stop *reviewing* before they stop capturing — the review, not the log, is the survival-critical surface. The gap-guilt spiral (gap → catch-up dread → abandonment) makes shame-free recovery a first-class design requirement, and the literature covers prevention but almost nothing on structured re-entry: recovery design is genuine white space.
- Main-thread conversational behavioural validation is the correct test shape for this deliverable type (`conversational-skill-validation-discipline`, weight 4).

### What We're Assuming (MEDIUM confidence)

- The `{framework-id}--{instance-id}-v{n}.md` filename grammar parses cleanly in the orchestrator's completeness model and re-entry globs.
- 17 workshop definitions is right-sized for solo scale (some may merge under real use; the brand precedent was ±5).
- One shared question corpus per repeatable workshop works across instances — channel-specific wisdom lives in the session artefact and live web research, not in the corpus. Question-shaped corpora ("where does your audience actually look?") stay evergreen where answer-shaped ones ("post on LinkedIn Tuesdays") would rot.
- Commit-per-living-document-interaction (one narrow commit per log/review exchange) is acceptable noise.
- Pull-based temporal awareness (overdue computation at invocation time only) suffices until v2 adds push via external tooling.
- The cycle subtree granularity (all plan artefacts, calendar, logs, and reviews cycle-scoped; check notes subject-scoped; corpus and registry framework-scoped) is the right cut.
- Hard-gate on the discovery foundation, soft-gate (warn and degrade gracefully) on brand artefacts is the right consumption posture.

### What We Don't Know (Questions to resolve)

- Whether the weekly log survives contact with reality — this is the framework's own survival metric, and no amount of design substitutes for the first real month.
- What SEK's first cycle reveals about workshop ordering, merging, and the balance between facilitation depth and getting-to-shipped.
- How live web research behaves as a facilitation move inside workshop 1b (competitor & landscape scan) — the one workshop that requires it.
- Whether the campaigns workshop template is rich enough for the SEK launch, the first real campaign it will face.
- The v2 integration shape (calendar events, todo boards) — v1's only obligation is machine-parseable formats.

### How We'll Learn

- Phase 8 behavioural validation exercises overdue detection at pinned dates, the recovery path after a simulated gap, capacity push-back, and instanced dispatch before any real use.
- SEK's first cycle is the reality test: cycle-one decisions carry assumption tags that convert to evidence or get culled at the first quarterly review.
- The framework's own review cadence doubles as feedback on the framework itself — every quarterly review asks whether the operating system (not just the plan) is working.
- Review triggers below re-open this spec when reality diverges.

### Assumption Validation Log

This section tracks how assumptions evolve as implementation progresses.

| ID | Assumption | Initial Status | Current Status | Validated When | Validation Method | Outcome |
|---|---|---|---|---|---|---|
| A1 | `--` instance grammar parses cleanly in orchestrator completeness model and re-entry globs | Assumed (medium confidence) | Confirmed | Phase 4 review (mf-4-review), 2026-07-21; reinforced Phase 8 (mf-8-1) | Two-surface grammar walk (orchestrator completeness model vs. runner argument contract/globs/filename) plus four seam tests (hyphen-carrying instance ids, singular/repeatable glob isolation, version-suffix ordering, case/separator), Appendix C. Phase 8 behavioural reinforcement: Scenario (d) observation #1 — live per-instance glob `channel-plan--email-v*.md` matched only the email instance, never `channel-plan--linkedin-*`; Scenario (a) observation #6 — completeness model parsed `channel-plan--{instance}` filenames and presented repeatables "open for further instances." | The `--` grammar parses byte-identically across both surfaces and all four seam tests resolve cleanly; the one recorded awkwardness (the completeness display's unsupplied "pending" roster) is attributed to A5's pull-based source layer, not A1's grammar, and the L1/L2 shared-grammar hardening landed in review-fix is confirmation-hardening, not a counterexample. Phase 8 live behavioural exercise reinforces this with runtime evidence: the same instance-isolation and sort-rule grammar held under a live glob probe and a live completeness display, on both the runner and orchestrator surfaces. |
| A2 | 17 workshop definitions is right-sized for solo scale | Assumed (medium confidence) | Confirmed | Phase 3 review, 2026-07-21 | 17-definition solo-sequence walk + Tactics-boundary test | Right-sized for solo scale; 17 workshops walk cleanly as distinct decision-tree sequence with no coverage gaps; Tactics three-way boundary holds cleanly; content-system quartet flagged as first-cycle merge watch-item |
| A3 | One shared question corpus per repeatable workshop works across instances | Assumed (medium confidence) | Pending | - | - | - |
| A4 | Commit-per-living-document-interaction is acceptable noise | Assumed (medium confidence) | Pending | - | - | - |
| A5 | Pull-based temporal awareness suffices until v2 | Assumed (medium confidence) | Confirmed | Phase 8 (mf-8-1) | Scenario (a) observation #2 — overdue detection computed purely at invocation time via period-string filename comparison against `cycle.yaml` cadences + grace-days (2026-04-30 + `grace-days: 7` = 2026-05-07 < pinned date 2026-05-20), with no daemon, no cron, and no mtime dependence | Pull-based temporal awareness correctly computed the overdue monthly tier from period-string arithmetic alone at a pinned date, with the overdue tier correctly outranking the pending `objective-setting` workshop — confirming that invocation-time computation suffices without daemon/cron infrastructure |
| A6 | Cycle subtree granularity (plan/calendar/logs/reviews cycle-scoped, check subject-scoped, corpus framework-scoped) is the right cut | Assumed (medium confidence) | Confirmed | Phase 8 (mf-8-1) | Scenario (a) observations #2 and #6 — plan artefacts, logs, calendar, and reviews all resolved cleanly under `cycles/2026/`, with the cadence arithmetic resolving under `cycles/2026/reviews/…` (observation #2) and the completeness model reading `cycles/2026/sessions/…` (observation #6), while the registry and corpora stayed cycle-agnostic; Scenario (e) observation #3 — the cycle-scoped quarterly review's `## Decisions` fed the next cycle's pre-seed via `new-cycle`, with `check/` staying subject-scoped throughout the rollover | The cycle-subtree cut held across a full rollover: plan/log/calendar/review artefacts stayed cleanly scoped to `cycles/2026/` while the registry and corpora remained cycle-agnostic, and the quarterly review's decisions correctly fed the next cycle's pre-seed through `new-cycle` with `check/` staying subject-scoped — no cross-cycle bleed or granularity mismatch surfaced |
| A7 | Hard-gate on discovery foundation, soft-gate on brand artefacts is the right consumption posture | Assumed (medium confidence) | Confirmed (hard-gate half behaviourally demonstrated; soft-gate half structural) | Phase 8 (mf-8-1) | Scenario (a) negative sub-case — orchestrator's Branch 1 hard discovery-gate refusal fires before any gate, writes nothing; Scenario (c) — `capacity-envelope`'s `foundation-section: Brand purpose` hard gate passed on the present stub; Scenario (d) — `channel-plan`'s `foundation-section: Audience` hard gate passed, while its `brand-artefact: voice.yaml` and `discovery-session: cx-journey-v1.md` soft gates were confirmed structurally via the `## Consumes` declaration only (not driven to a full degraded-session run) | Hard-gate refusal behaviour on the discovery foundation is behaviourally confirmed (Branch 1 refusal recorded verbatim; both `capacity-envelope` and `channel-plan`'s hard `foundation-section` gates passed on present stubs). The soft-gate half (brand-artefact / discovery-session warn-and-degrade path) is confirmed structurally via the Consumes posture only — no scenario drove a soft-gate degrade-gracefully session to completion this phase, so this row is scope-noted: hard-gate behaviourally confirmed, soft-gate structurally confirmed |

**Status Lifecycle:**
- **Assumed (low/medium/high confidence)** -> Initial state
- **Confirmed** -> Evidence supports assumption
- **Challenged** -> Evidence questions assumption but not conclusive
- **Invalidated** -> Evidence contradicts assumption, requires plan change
- **Refined** -> Assumption partially true, needs qualification

**Update Frequency:**
- Review during contemplative pauses (every N tasks)
- Update when deviations occur that relate to assumptions
- Review during `/review-spec` invocations
- Final review at project completion

## Implementation Phases

| # | Phase | Description | Status | Depends | Plan |
|---|-------|-------------|--------|---------|------|
| 1 | Foundations & init | `routes.md` catalogue, dispatch skill at `.claude/skills/marketing/SKILL.md`, project-scoped `init` route scaffolding the full `.context/marketing/` tree (subject-agnostic, idempotence-only refusal — shipping brand's post-completion amendment from day one), subject-scoped `init-subject` route, framework registration in `.frameworks/README.md`, and all schemas/templates including cycle.yaml, kpis.yaml, calendar-piece, log, review, and session-artefact templates with the extended two-namespace citation schema (praxis skill authoring; lightweight eval) | pending | - | project-plan.md |
| 2 | Categories 1–2 definitions & corpora | 9 framework definitions + question corpora for situation-objectives (5) and strategy (4), each with `consumes:` declarations against verified upstream paths; capacity-adversary thresholds and referral-first defaults in facilitator notes (skill authoring, session-skill content pattern; lightweight eval) | pending | 1 | project-plan.md |
| 3 | Categories 3–6 definitions & corpora | 8 definitions + corpora: repeatable channel-plan (instance-parameterised), content-system (4), repeatable campaign-plan, measurement setup (2); RACE tagging rules and hub/cluster terminology discipline (skill authoring; lightweight eval) | pending | 2 | project-plan.md |
| 4 | Workshop machinery | `marketing` orchestrator with pull-based temporal awareness (overdue tier in the suggested-next walk, shame-free catch-up pairing) + `marketing-framework` shared runner with optional instance argument (conversational skill authoring; behavioural spot-checks) | pending | 3 | project-plan.md |
| 5 | Living-document routes | `log` (sub-two-minute conversational append) and `review` (tier argument: monthly/quarterly; agent pre-fills facts from logs+calendar, human answers ≤5 judgment questions + one rating) with recovery paths (conversational skill authoring) | pending | 4 | project-plan.md |
| 6 | Cycle & synthesis routes | `new-cycle` rollover (reads closing cycle's quarterly reviews, pre-seeds next cycle's situation input), `synthesise-plan` (mechanical ~2-page plan.md derivation), `check` (ad-hoc idea-vs-plan test) (skill authoring; mechanical-route pattern for synthesis) | pending | 5 | project-plan.md |
| 7 | Corpus evolution (trailing) | `category-retrospective` + `review-questions` adapted from brand with minimal change (mechanical adaptation; lightweight eval) | pending | 6 | project-plan.md |
| 8 | Behavioural validation | Main-thread scenario validation per `conversational-skill-validation-discipline`: overdue detection at a pinned date, recovery after a simulated two-month gap, capacity push-back when a plan exceeds its envelope, instanced dispatch of a channel-plan workshop, cycle rollover (full behavioural eval) | pending | 7 | project-plan.md |

## Requirements

Functional requirements for v1 (filesystem-bound):

1. **Scaffolding.** `/marketing init` creates the complete `.context/marketing/` tree from embedded templates: framework registry (17 definitions, 6 categories), question corpora, category guidance files, living-document and cycle templates, preferences stub, empty subjects directory. Project-scoped and subject-agnostic; refuses only if `.context/marketing/` exists and is non-empty. `/marketing init-subject {subject-id}` creates `subjects/{subject-id}/` (check/ and cycles/ skeleton); refuses if the subject's discovery foundation is absent — the per-subject prerequisite gate lives here and in every subject-scoped route, never in project `init`.
2. **Orchestration with temporal awareness.** `/marketing marketing {subject-id}` (the orchestrator) loads registry + subject state + active-cycle cadence config in one pass and produces a single response: state summary, one most-recently-modified artefact excerpt, overdue/approaching review status computed from period-string filename comparison against `cycle.yaml` cadences (with grace days), and exactly one suggestion. Overdue reviews outrank pending workshops in the suggested-next walk and are always paired with a cheap catch-up offer — never presented as a debt ledger. Zero-write; lazy loading (never pre-loads all definitions or corpora); dispatch only on explicit acceptance.
3. **Workshop execution.** `/marketing marketing-framework {subject-id} {framework-id} [{instance-id}]` runs the three-phase gated flow (re-entry probe → conversational workshop loop → artefact close with provenance capture and one narrow commit). The instance argument is accepted only for frameworks flagged `repeatable: true` in the registry (channel-plan, campaign-plan) and required for them. Artefacts write to the subject's active cycle: `cycles/{cycle-id}/sessions/{framework-id}[--{instance-id}]-v{n}.md`.
4. **Capacity enforcement.** The capacity envelope from workshop 1d is recorded in `cycle.yaml` and later workshops check against it: when a proposed plan's summed weekly activity cost (using the per-activity cost table in facilitator notes) exceeds the envelope, the facilitator names the arithmetic and requires something to come off the table before proceeding. Below-viability cadences get "do it properly or not at all" push-back (e.g. sub-fortnightly newsletter). Cycle-one objectives default to input-based, not outcome-based.
5. **Living documents.** `/marketing log {subject-id}` appends dated one-line entries to the active cycle's current month log in a single short exchange; one bullet is a valid entry. `/marketing review {subject-id} {monthly|quarterly}` creates the period-named review file, pre-fills the facts section from logs and calendar, and interviews the human for at most five judgment questions plus one numeric rating; the monthly review closes its log month (immutable thereafter); the quarterly review ends in explicit decisions (double down / adjust / stop) recorded per channel and pillar. Editorial calendar entries are one file per piece with frontmatter (`status`, `publish`, `channel`, `race-stage`, `pillar`, `campaign` optional); any grid/list views are generated, never hand-maintained.
6. **Cycles.** At most one active cycle per subject (`cycle.yaml` `status: active|closed`). `/marketing new-cycle {subject-id}` asks the horizon (6 or 12 months), derives the cycle-id (`{YYYY}-{h1|h2}` for 6-month, `{YYYY}` for 12-month), creates the cycle skeleton, and — when a prior cycle exists — pre-seeds the situation input from the closing cycle's quarterly reviews and closes it. Cycle-one session artefacts carry assumption tags on decisions made without evidence.
7. **Synthesis.** `/marketing synthesise-plan {subject-id}` mechanically derives `cycles/{cycle-id}/plan.md` (~2 pages: objectives, strategy summary, channel roles, quarterly themes, campaign calendar, capacity allocation, review schedule) from session artefacts and syntheses. Regenerated, never hand-edited; provenance headers walkable back to sessions.
8. **Ad-hoc.** `/marketing check {subject-id} {idea}` evaluates an idea against the active plan (channel roles, pillars, capacity, "explicitly not doing" list) in a short conversation; optional note artefact, committed when produced.
9. **Consumption contract.** Each framework definition declares `consumes:` — discovery foundation sections, discovery session artefacts (ideal-client, empathy-map, jobs-to-be-done, cx-journey v1+v2), and brand artefacts (`voice.yaml` tone-by-context, messaging-hierarchy, visual synthesis) — with verified paths. Missing discovery foundation refuses; missing brand artefacts warn and degrade.
10. **Corpus evolution (trailing).** `category-retrospective` and `review-questions` mirror brand's human-gated mutation machinery with the history-entry mandate.
11. **Conventions.** Framework registered in `.frameworks/README.md`; hyphenated YAML keys throughout; every route ships `## Boundaries` and `## What This Route Does NOT Do`; verbatim phase-gate sentences in gated routes and none in lightweight routes; communication-style reference shipped at `.frameworks/marketing/references/communication-style.md`; `.frameworks/` and `.claude/` never written by any route at runtime.

Out of scope for v1: the `marketing-impact` route (the two-namespace citation schema ships in artefact templates; the analysis route is deferred), backward-flowing evidence to discovery (named as an arrow, not built), external tool integration (v2), and any daemon/push notification mechanism.

## Architecture Overview

**Skeleton plus three extensions.** The framework reuses the brand skeleton nearly verbatim — framework/context split, dispatch skill shape, routes.md catalogue format, init idempotence, zero-write single-response orchestrator, shared runner with three gated phases and the six-key YAML appendix, human-gated corpus mutation, per-route narrow commits, lazy loading, Boundaries sections — and adds exactly three mechanisms with no brand analogue:

1. **Instance parameterisation.** Two of the 17 frameworks (channel-plan, campaign-plan) are `repeatable: true`. The runner's argument contract grows an optional third positional (`{instance-id}`), the artefact grammar becomes `{framework-id}--{instance-id}-v{n}.md`, and the orchestrator's completeness model becomes per-instance for repeatable frameworks ("email: done; linkedin: pending") while remaining done-or-pending for singular ones. The registry stays static — no dynamically-registered per-channel frameworks (the discovery v1→v2 collapse lesson, applied prospectively).
2. **Living documents.** A new artefact class that appends and mutates where brand artefacts are write-once: piece-per-file calendar with frontmatter as the v2 sync surface, month-file logs with `## YYYY-MM-DD` dated headings, period-named reviews. Closed periods are immutable — good for git, good for v2 sync.
3. **Cadence machinery.** `cycle.yaml` holds cadences with grace days; the orchestrator computes due/overdue/approaching by comparing expected period strings against existing review filenames (no daemons, no mtime dependence; lexicographic = chronological by construction). A `completed:` frontmatter key distinguishes a filled review from an auto-created stub.

**The cycle is the data model's new axis.** All plan artefacts, calendar, logs, and reviews live under `subjects/{subject-id}/cycles/{cycle-id}/`; the registry, corpora, and category guidance stay cycle-agnostic at framework level, exactly as brand keeps them subject-agnostic. Rollover is a deliberate route action, not an implicit mutation: the quarterly review's decisions become the next cycle's pre-seeded situation input. Two evolution loops share no machinery: corpus evolution (retrospectives mutate question weights — the facilitator gets better) and plan evolution (quarterly reviews mutate strategy — the plan gets truer).

**The SOSTAC × RACE spine, amended.** Six ordered categories map SOSTAC stages: situation-objectives (S+O), strategy (S), channel-plans / content-system / campaigns (Tactics split three ways with explicit boundary rules: channels = always-on stage-tagged activity, content system = the cluster/repurposing engine feeding channels, campaigns = time-boxed bursts borrowing the always-on infrastructure), measurement (Control). SOSTAC's Action stage is deliberately homeless as a category — it is absorbed into the cadence system (the rolling 90-day focus lives in quarterly themes + monthly calendar entries). RACE tags are 4-stage; KPIs tag strictly with stable IDs defined once in `kpis.yaml` (written by workshop 1e, referenced — never redefined — by 6a); channels tag primary+secondary. Terminology discipline: "conversion hub" names the website's role (Category 2); "content cluster" names the repurposing pattern (Category 4).

**Facilitation posture.** Three stances the brand facilitator never needed, all evidence-backed and carried in facilitator notes: the capacity adversary (hard arithmetic push-back, per-activity cost table, strongest warning for podcast-shaped ambitions), the referral-first counsel (referral/partnership systematisation as presumptive cycle-one priority; honest per-channel time-to-results), and the recovery partner (a missed cadence is evidence about the plan, not failure of the person; catch-up is a three-line gap summary, never a debt ledger). Workshop 1b (landscape scan) is the one workshop where live web research is a required facilitation move; the corpora elsewhere stay question-shaped so they do not rot with channel fashion.

**Alternatives considered.** Cycle subtrees over in-place plan mutation (immutable history, clean rollover, git-friendly). Instance parameter on one runner over dynamically-registered per-channel frameworks (static registry, no duplication). Pull-based temporal awareness over daemon/cron (v1 is invocation-only; v2 adds push via external tools). Reviews as dedicated routes over registry workshops (different interaction class; the registry stays a planning-workshop registry). Single `review` route with a tier argument over three separate routes (shared pre-fill machinery). Hard discovery gate with soft brand gates over hard-gating both (the framework should function before a subject's brand corpus is complete, with declared degradation).

## Data Models

```
.frameworks/marketing/                          # portable infrastructure
  routes.md
  routes/{init,init-subject,marketing,marketing-framework,log,review,
         new-cycle,synthesise-plan,check,category-retrospective,
         review-questions}/SKILL.md
  templates/frameworks/{framework-id}.md         # 17 definitions
  templates/questions/{framework-id}/            # per-framework corpora
  templates/categories/{category}.md             # 6 category guidance files
  references/communication-style.md
  docs/README.md

.context/marketing/                              # project state (init-scaffolded)
  frameworks/index.yaml + {framework-id}.md
  questions/{framework-id}/index.yaml + {question-id}.md
  categories/{category}.md
  templates/                                     # session, framework-detail, category-synthesis,
  config/preferences.yaml                        #   questions-index, question-detail, calendar-piece,
                                                 #   log, reviews (monthly+quarterly), cycle, kpis, plan
  subjects/{subject-id}/                         # created by init-subject
    check/{date}-{slug}.md                       # subject-scoped, cycle-agnostic
    cycles/{cycle-id}/                           # created by new-cycle
      cycle.yaml                                 # horizon, start/end, status,
      kpis.yaml                                  #   cadences+grace, capacity envelope
      sessions/{framework-id}[--{instance-id}]-v{n}.md
      syntheses/{category}.md
      plan.md                                    # synthesise-plan output
      calendar/pieces/{YYYY-MM-DD}-{slug}.md
      logs/{YYYY-MM}.md
      reviews/monthly/{YYYY-MM}.md
      reviews/quarterly/{YYYY-Qn}.md
```

Key schemas (canonical versions authored once in Phase 1 templates; the schema-parity discipline applies — any drift between init templates, runner contract, and retrospective reads is a finding):

- **Registry entry** (`frameworks/index.yaml`): `{id, category, status, weight, repeatable, summary, file}` — `repeatable: true` only on channel-plan and campaign-plan. Six categories in order: `situation-objectives, strategy, channel-plans, content-system, campaigns, measurement`; counts 5/4/1/4/1/2.
- **Framework definition** (`frameworks/{id}.md`): H1 + `## Purpose` + `## Coverage map` + `## Facilitator notes` + `## Consumes` (upstream inputs with verified paths and hard/soft gate posture) + `## Primary sources`. All per-framework variance — including capacity thresholds, RACE tagging rules, and web-research affordances — lives in Facilitator notes; the runner body carries zero category- or framework-conditional branching.
- **Session artefact appendix** (six keys, brand-parity, order fixed): `questions-deployed`, `lenses-touched`, `logic-treatment-tags` replaced by `assumption-tags` (cycle-one epistemic tagging: each entry `{decision, basis: evidence|assumption, revisit: first-quarterly}`), `provenance-citations`, `session-retrospective-notes`, `re-entry-markers`. Extended provenance vocabulary: entries keyed `foundation-section:` (discovery foundation H2 title), `discovery-session:` (session artefact filename), or `brand-artefact:` (bundle file or brand session filename) — the two-namespace citation schema the deferred `marketing-impact` route will consume.
- **cycle.yaml**: `cycle-id`, `horizon-months` (6|12), `start-date`, `end-date`, `status` (active|closed), `capacity` (`hours-per-week`, `budget-per-month`, notes), `cadences` (`log: {due: weekly, grace-days: 3}`, `monthly-review: {due: monthly, grace-days: 7}`, `quarterly-review: {due: quarterly, grace-days: 14}`), `seeded-from` (prior cycle-id or `none`).
- **kpis.yaml**: per objective: `{kpi-id, objective, race-stage (reach|act|convert|engage), type (business-impact|engagement), source, target, baseline}`. Written by workshop 1e; referenced by 6a and the review routes; never redefined downstream.
- **Calendar piece frontmatter**: `title`, `status` (idea|planned|draft|review|scheduled|published|killed), `publish` (ISO date), `channel`, `race-stage`, `pillar`; optional `campaign`, `derivative-of`. Required-field minimalism keeps entry conversational.
- **Log entry**: `## YYYY-MM-DD` heading + `- key: text` one-line records (`published:`, `drafted:`, `note:`, `referral-touch:` …) inside `logs/{YYYY-MM}.md`.
- **Review files**: frontmatter `period`, `completed` (set when the human finishes — absence marks a stub), `rating` (1–10); body sections: agent-pre-filled `## Facts`, then human judgment sections (`## What worked`, `## What didn't`, `## Changes`, `## Top 3 priorities`; quarterly adds `## Decisions` with explicit double-down/adjust/stop per channel and pillar, structured to answer Category 1's questions directly).

## Testing Strategy

No runtime code — the deliverable is markdown/YAML infrastructure, so per the composition diagram this is lightweight evaluation plus two load-bearing disciplines:

- **Structural audits** at each phase's evaluator: schema parity across every touchpoint that restates a schema (init templates, runner contract, retrospective reads, synthesis reads) — any drift is a finding; the zero-branching greps against the runner body (`rg "if category"`, `rg "category =="`, `rg "switch.*category"`, plus framework-conditional equivalents) returning zero executable matches; registry-shape validation (6 categories, 5/4/1/4/1/2 counts, `repeatable` flags); framework registration present in `.frameworks/README.md`; every route carrying Boundaries + What-This-Route-Does-NOT-Do sections.
- **Behavioural validation** (Phase 8, main-thread per `conversational-skill-validation-discipline`): scenario scripts covering (a) overdue detection at a pinned date with a fixture cycle tree, (b) the recovery path after a simulated two-month gap — asserting the catch-up offer and the absence of debt-ledger framing, (c) capacity push-back when a scripted plan exceeds a scripted envelope — asserting the arithmetic is named, (d) instanced dispatch (`channel-plan --email`) including re-entry against an existing instance artefact, (e) cycle rollover pre-seeding. Simulated user input uses the canonical vocabulary (short affirmatives, named decline paths); recordings are verbatim-from-SKILL-prose with the three-layer cross-check.
- **No browser testing** — nothing in this spec has a browser surface.

Date-dependent logic is validated against pinned dates supplied in scenario fixtures, never against the live clock.

## Acceptance Criteria

1. `/marketing init` scaffolds the complete tree on a clean project and refuses (with the two-way delete-or-hand-write message) on a non-empty `.context/marketing/`; it takes no subject argument and reads no discovery state.
2. `/marketing init-subject {id}` creates the subject skeleton and refuses when `.context/discovery/subjects/{id}/foundation.md` is absent; every subject-scoped route carries the same per-subject foundation refusal.
3. The orchestrator produces state summary + artefact excerpt + cadence status + exactly one suggestion in a single response; writes nothing; reads at most the registry, subject/cycle state, cadence config, and one artefact excerpt; overdue reviews outrank pending workshops and are always paired with a catch-up offer.
4. The runner executes a singular framework with two args and a repeatable framework with three; refuses an instance arg on singular frameworks and requires one on repeatable frameworks; re-entry probes resolve per-instance; artefacts land in the active cycle with valid six-key appendices and extended provenance citations; each session ends in one narrow commit surfacing the hash.
5. A log entry completes in a single short exchange and a one-bullet entry is valid; the monthly review pre-fills facts from the log and calendar, asks at most five judgment questions plus one rating, and closes the month's log file; the quarterly review records explicit double-down/adjust/stop decisions.
6. Capacity push-back triggers with named arithmetic when a scripted plan exceeds the envelope; sub-viability cadences receive the do-it-properly-or-not-at-all framing; cycle-one objectives are input-based by default.
7. `new-cycle` derives the cycle-id from horizon + start date, enforces at-most-one-active-cycle, and pre-seeds the situation input from the closing cycle's quarterly reviews when a prior cycle exists.
8. `synthesise-plan` regenerates `plan.md` (~2 pages) with walkable provenance and no hand-authored content beyond what sessions carry.
9. All structural audits pass: schema parity, zero-branching greps, registry shape, `.frameworks/README.md` registration, Boundaries sections, hyphenated YAML keys.
10. All five Phase 8 behavioural scenarios pass with verbatim recordings reconciled across the three layers.

## Review Triggers

- After Phase 3 (all 17 definitions authored): re-check workshop count and category boundaries against A2 before machinery is built on top.
- After Phase 4: if the instance grammar proves awkward in the orchestrator's completeness model, revisit A1 before the living-document routes assume it.
- After first implementation (reality-test assumptions), when 3+ tasks deviate from plan, every 2 parent phases completed, or on user request.
- When SEK's first real cycle starts: the first monthly review and first quarterly review are scheduled reality-tests for A3–A7 and the What-We-Don't-Know items.
- If v2 external tooling work begins: re-open the living-document schemas for sync-surface adequacy before any format change.

## Closure Disposition

The spec closed on 2026-07-23 following the full-spec review (`mf-review-full`)'s APPROVE
verdict, recorded in `reviews/full-spec-review.md`. The review's initial recommendation was
REQUEST_CHANGES for a tightly-scoped, mechanical review-fix pass — three missing frontmatter
fields on `init-subject`'s SKILL.md and a lesson-detail weight reconciliation — and closure
proceeded once that pass landed cleanly, with no schema-surface, runner-body, or Acceptance
Criterion touched by the fix.

At closure, all ten Acceptance Criteria were re-affirmed MET (Appendix C of the full-spec
review): the init/init-subject scaffolding and refusal gates, the orchestrator's single-
response zero-write contract, the runner's singular/repeatable argument contract and six-key
appendix, the living-document routes' pre-fill and closing behaviour, capacity push-back,
`new-cycle`'s derivation and pre-seed, `synthesise-plan`'s walkable provenance, all structural
audits, and all five Phase 8 behavioural scenarios. No criterion carried a DRIFTED verdict.

The Assumption Validation Log closes honestly rather than fully. A1 (instance grammar), A2 (17
workshops right-sized), A5 (pull-based temporal awareness), and A6 (cycle-subtree granularity)
are Confirmed with specific Phase 8 scenario citations. A7 (hard-gate discovery / soft-gate
brand) is Confirmed with a scope note: the hard-gate half — the per-subject discovery-
foundation refusal — is behaviourally demonstrated (Scenario (a)'s Branch 1 refusal; the hard
`foundation-section` gates on `capacity-envelope` and `channel-plan` both passed on live
stubs), while the soft-gate half — the brand-artefact/discovery-session warn-and-degrade path
— is confirmed structurally only via the `## Consumes` declarations, because no Phase 8
scenario drove a full degraded-session run to completion.

Stated plainly: **A3 (one shared question corpus per repeatable workshop works across
instances) and A4 (commit-per-living-document-interaction is acceptable noise) remain Pending
by design.** Neither is a gap in the spec's closure — both are deferred to SEK's first real
cycle as first-cycle reality-tests per the Review Triggers above, because neither can validate
without a lived cycle: A3 needs multi-instance corpus stress across repeated real workshop runs
that a single implementation-phase walkthrough cannot generate, and A4 needs lived commit-noise
acceptability judged across a real month of log/review interactions, not a scripted scenario.

Two first-cycle watch-items carry forward from this closure, to be revisited when SEK's first
cycle reaches the relevant workshop or review: A2's content-system quartet
(`repurposing-engine` + `production-workflow`) as a flagged merge candidate if the four
workshops prove redundant at solo scale, and A7's soft-gate warn-and-degrade path — structurally
declared via `## Consumes` posture but not yet behaviourally exercised — which should be driven
to a full degraded-session run the first time a subject reaches a marketing workshop with an
incomplete brand corpus.
