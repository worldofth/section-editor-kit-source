# KPI Definition

## Purpose

KPI Definition closes the Situation & Objectives category by writing `kpis.yaml` — one stable, stage-tagged identifier per objective set in objective-setting, defined once here and referenced but never redefined by anything downstream. Its job is narrow and precise: for every objective the cycle has committed to, this workshop names how that objective's progress will actually be observed, which RACE stage it belongs to, whether it is a business-impact or engagement metric, where the number is read from, and what target and baseline apply for this cycle. It closes the loop this category opens — market-landscape-scan and audience-positioning-inputs supply the situation, objective-setting names the ambition, and this workshop makes the ambition measurable.

The framework's downstream discipline is what makes it structurally important beyond its own session: measurement-setup and the review routes read `kpis.yaml` directly and never re-declare a KPI id, so a KPI's identifier, once assigned, is a contract the rest of the cycle depends on staying stable. This is the same discipline that governs why the framework does not appear a second time anywhere in the registry with authority to redefine what it wrote — if a KPI needs to change mid-cycle, that is a new-cycle decision, not a mid-cycle edit.

## Coverage map

- `objective-to-kpi-mapping` — assigning exactly one stable KPI id per objective from objective-setting
- `race-stage-tagging` — tagging each KPI to the single RACE stage (reach, act, convert, or engage) it primarily measures
- `kpi-type-classification` — classifying each KPI as business-impact or engagement
- `baseline-and-target` — setting a realistic baseline (or `none` for a subject's first cycle) and a target for the cycle
- `source-of-truth` — naming exactly where each number will be read from (a specific platform export, a specific dashboard, a specific count) so measurement-setup has no ambiguity to resolve later

## Facilitator notes

This workshop writes `kpis.yaml` once per cycle: one entry per objective, each carrying a stable id that measurement-setup and every review route reference but never redefine. The facilitator's discipline is to resist the temptation to leave a KPI vague "for now" — a KPI with an unclear source-of-truth is a KPI the monthly review will not be able to pre-fill facts for, which breaks the review routes' agent-pre-fill mechanism at the point it is needed most. The `kpis.yaml` schema itself — its exact key names and enum values — is canonical in the init route's scaffold template; this workshop's facilitator notes reference that destination rather than restating the schema, and quote key names only where doing so clarifies a facilitation point, always byte-matched to the canonical schema when quoted.

Because a stable id is a downstream contract, changing a KPI's identifier mid-cycle is out of scope for this workshop once the cycle is underway — a genuinely new measurement need is either folded into the existing KPI's definition (if it is the same objective measured more precisely) or deferred to the next cycle's KPI-definition session (if it reflects a new objective). The facilitator should name this constraint plainly if a subject proposes a mid-cycle KPI change.

## Consumes

- `foundation-section: Audience` — the tiered audience each objective serves, without which a target or baseline number is not meaningfully interpretable — hard gate

## Primary sources

- Dave Chaffey and PR Smith — "Digital Marketing Excellence: Planning, Optimizing and Integrating Online Marketing." The stage-tagged KPI discipline — measuring reach, act, convert, and engage activity with distinct metrics per stage rather than one undifferentiated set of numbers — draws directly from Chaffey and Smith's RACE-based measurement framework.
