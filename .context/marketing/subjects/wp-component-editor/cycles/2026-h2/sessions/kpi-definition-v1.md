# Session: kpi-definition — wp-component-editor — 2026-h2 — v1

## Narrative

This workshop closed the Situation & Objectives category by writing `kpis.yaml` — six stable, stage-tagged identifiers, one per measurable objective from `objective-setting`, defined once here and referenced but never redefined downstream. Everything upstream was settled (the objectives were already RACE-mapped and PostHog already chosen), so the session was largely formalisation: assigning each objective a stable id, tagging its single RACE stage, classifying it business-impact or engagement, naming an unambiguous source-of-truth, and setting a cycle-one baseline and target that preserves the input-based / tracked-signal split established in objective-setting.

**The register.** Six KPIs. In Reach: kpi-1 (reasoning pieces published, target 2-3/month), kpi-2 (social posting cadence), and kpi-3 (relevant follower growth). In Act: kpi-4 (traceable website visits). In Convert: kpi-5 (free plugin adoption) and kpi-6 (premium purchases). Engage carries no dedicated KPI this cycle — community is nascent and inventing an engage metric without a committed objective behind it would be dishonest; the social engagement time lives inside kpi-2's activity rather than as a separate tracked number. The three reach and one act metrics are classified engagement (signals along the way); the two convert metrics are business-impact.

**Type classification — the one real judgment call.** kpi-5 (free downloads) was the debatable one: leading indicator (engagement) or genuine business result (business-impact)? The subject settled it clearly — the cycle's whole thesis is that free adoption drives premium later, so free adoption *is* the business result this cycle, not merely a signal toward one. Classified business-impact. kpi-6 (premium purchases) is business-impact by definition (revenue).

**The infrastructure objective deliberately has no KPI.** "Ship the website, .org submission, Freemius, and both starter kits" is milestone-shaped — a one-time launch-readiness gate, not a number read every month. Forcing it into `kpis.yaml` as a monthly-tracked metric would be a category error, so it is left off the register and belongs to the launch campaign's checklist instead. The subject agreed.

**Cycle-one epistemic framing preserved.** Every baseline is `none` except kpi-3, which carries the honest cold-start baseline (~15-20 relevant followers on LinkedIn, zero on Bluesky and Mastodon). Targets split exactly as objective-setting demanded: input-based for what the subject controls (kpi-1 at 2-3 pieces/month, kpi-2 at one post per week per platform), and tracked-not-staked for the outcome signals (kpi-3 follower growth, kpi-4 website visits, kpi-5 downloads at a hoped 10-15, kpi-6 premium at a hoped 1-2). The two convert targets are explicitly framed as tracked hopes with no evidence base this cycle, kpi-6 the lowest-evidence of all given the nurture-at-scale premium model.

**A capacity reconciliation surfaced during KPI framing.** Clarifying kpi-2 exposed an ambiguity in the earlier capacity costing: "3 posts per week" was costed in `capacity-envelope` as roughly-independent posts, but the subject clarified it means one post per week per platform — a single cross-posted content unit per week, not three separate creations. That is materially lighter on the creation side than budgeted, so actual social load runs under the 7h/week envelope. The ceiling is unchanged (7h/week remains a safe sustainable ceiling), but the practical effect is that the "full at the ceiling, no slack" condition from capacity-envelope is modestly relieved — the launch burst now has a little more room to displace into. Recorded here rather than by re-editing the sealed capacity artefact; a future capacity revisit would land slightly lower.

**Source-of-truth discipline.** Every KPI names a concrete, unambiguous source so the monthly-review pre-fill mechanism will not break: the marketing site (manual count) for kpi-1, platform-native analytics for kpi-2 and kpi-3, PostHog for kpi-4, WordPress.org plugin stats for kpi-5, and the Freemius dashboard for kpi-6. No KPI was left vague "for now."

**Stability commitment.** The subject confirmed comfort measuring exactly these six, under these ids, for the whole cycle. The ids are now a downstream contract: `measurement-setup` and every monthly and quarterly review reference kpi-1 through kpi-6 and never redefine them. A genuinely new measurement need next cycle is a fresh kpi-definition session, not a mid-cycle edit.

**Forward routing.** `kpis.yaml` is now the register `measurement-setup` (Category 6) reads to build the measurement infrastructure and reporting rhythm, and the register both review routes pre-fill facts against. This closes Situation & Objectives (5 of 5); the Strategy category (positioning, conversion-hub, race-structuring, tactical-mandate) opens next, and `category-retrospective` for situation-objectives is now available.

## Coverage

All five coverage-map lenses were reached: objective-to-kpi-mapping, race-stage-tagging, kpi-type-classification, baseline-and-target, and source-of-truth. The kpi-type judgment call (free adoption as business-impact) and the kpi-2 cadence clarification (with its capacity reconciliation) were the session's most consequential moves. No lens was left thin, and the subject approved the register.

## Assumptions

The KPI register carries no new assumptions of its own beyond those already tagged in objective-setting (the traction-signal hopes) and capacity-envelope (sustainability and blog-time), which this session formalises rather than re-opens. The one framing decision worth noting is that kpi-5 and kpi-6 targets are recorded as tracked hopes, not evidence-based targets, consistent with the cycle-one input-based discipline; their epistemic status is the objective-setting assumption tags, not a new tag here.

---

```yaml
questions-deployed:
  - id: one-kpi-per-objective
    lens: objective-to-kpi-mapping
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Six KPIs, one per measurable objective; the infrastructure objective is milestone-shaped and deliberately gets no KPI (launch-checklist gate, not a monthly metric)"
  - id: kpi-race-stage-fit
    lens: race-stage-tagging
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Three reach (pieces, social cadence, followers), one act (visits), two convert (free adoption, premium); no dedicated engage KPI this cycle since community is nascent"
  - id: business-impact-or-engagement
    lens: kpi-type-classification
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Free adoption (kpi-5) classified business-impact not engagement: the cycle's thesis is that free adoption drives premium, so adoption is the business result this cycle; convert metrics business-impact, reach/act metrics engagement"
  - id: realistic-baseline-and-target
    lens: baseline-and-target
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Baselines all none except kpi-3 (honest cold-start ~15-20 LinkedIn / 0 / 0); targets input-based for controllables (2-3 pieces/mo, 1 post/wk/platform), tracked-not-staked for outcome signals; kpi-2 clarified as 1/week/platform, lighter than capacity assumed"
  - id: exact-source-of-truth
    lens: source-of-truth
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Every source concrete (site manual count, platform-native, PostHog, .org plugin stats, Freemius) so the monthly-review pre-fill will not break"
  - id: kpi-stability-commitment
    lens: objective-to-kpi-mapping
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Subject committed to measuring exactly these six under stable ids all cycle; kpi-1..kpi-6 are now a downstream contract, changeable only via a next-cycle kpi-definition session"
lenses-touched:
  - objective-to-kpi-mapping
  - race-stage-tagging
  - kpi-type-classification
  - baseline-and-target
  - source-of-truth
assumption-tags: []
provenance-citations:
  - foundation-section: "Audience"
session-retrospective-notes: "A mostly-mechanical category-closer that formalised six stable KPIs from the already-settled objectives. Two moves carried weight: classifying free adoption as business-impact (adoption is this cycle's business result, since the thesis is free-drives-premium), and clarifying kpi-2 as one post per week per platform, which reconciled an ambiguity in the capacity costing and modestly relieved the 'no slack' condition (social load runs under the 7h/week ceiling). This framework wrote both the session artefact and the kpis.yaml register (its defined dual-write). No new assumption tags: the traction-signal hopes are already tagged in objective-setting. Closes Situation & Objectives 5/5; Strategy opens next."
re-entry-markers: null
```
