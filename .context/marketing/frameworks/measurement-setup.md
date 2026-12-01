# Measurement Setup

## Purpose

Measurement Setup wires reporting infrastructure onto the KPI ids `kpi-definition` already wrote — it reads `kpis.yaml`, never redefines a KPI id, and its job is to connect each existing id to a real data source, confirm or refine its baseline, and confirm or refine its target for the cycle. Where kpi-definition names what will be measured, this workshop settles exactly how each number actually gets read.

The framework belongs to Measurement, running first in the category's default ordering because it has to exist before any review has infrastructure to read against. It may surface a genuinely new measurement need mid-workshop — a candidate KPI kpi-definition did not anticipate — but this workshop has no authority to mint a new id itself; a new candidate is routed back through kpi-definition's own session, in this cycle if it is still open or the next cycle's kpi-definition session otherwise.

## Coverage map

- `source-wiring` — connecting each existing KPI id to the specific platform export, dashboard, or count it will actually be read from
- `baseline-confirmation` — confirming or refining the baseline kpi-definition recorded
- `target-confirmation` — confirming or refining the cycle's target for each KPI
- `kpi-type-split` — checking each KPI's business-impact-versus-engagement classification against how the number will actually be used
- `candidate-kpi-routing` — routing any newly-surfaced measurement need back to kpi-definition rather than minting an id here

## Facilitator notes

This workshop's core discipline is reference, never redefinition: every KPI id it touches was already assigned by kpi-definition, and this workshop's job is to make each id's number actually observable, not to change what the id measures or its RACE-stage tag. If a session surfaces a genuinely new measurement need, the facilitator names it as a candidate and routes it to kpi-definition's authority explicitly — this workshop does not mint an id under its own authority even when the need is obvious and the fix would be easy.

KPI types split strictly into business-impact and engagement, matching the classification `kpi-definition` already assigned; this workshop's job in the `kpi-type-split` lens is to sanity-check that classification against the actual source now being wired, not to re-decide it. RACE tagging throughout stays strictly four-stage (reach, act, convert, engage) — this workshop references the vocabulary `race-structuring.md` fixes, it never re-fixes or extends it.

## Consumes

- `foundation-section: Audience` — the tiered audience each KPI's source data represents, useful context when a business-impact number needs a segment interpretation — hard gate

## Primary sources

- Dave Chaffey and PR Smith — "Digital Marketing Excellence: Planning, Optimizing and Integrating Online Marketing." The reference-never-redefine discipline this workshop applies to stage-tagged KPI ids is a direct continuation of the same RACE-based measurement framework kpi-definition draws its stage-tagging from.
