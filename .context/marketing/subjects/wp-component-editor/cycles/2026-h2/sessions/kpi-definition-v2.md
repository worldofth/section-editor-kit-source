# Session: kpi-definition — wp-component-editor — 2026-h2 — v2

## Narrative

This is a fresh v2 of kpi-definition, run not to redefine the register but to apply two discipline-sanctioned refinements that measurement-setup surfaced, then re-write the `kpis.yaml` this framework owns. It did not replay v1's seven questions; it worked only the two lenses the refinements touch — `source-of-truth` and `baseline-and-target` — and left the stable-id contract v1 established fully intact. The Consumes hard gate (`foundation-section: Audience`) was satisfied as in v1.

The session opened by reconciling a framing error carried in from measurement-setup. That workshop, having found the primary conversion action (the first-party starter-kit download) unmeasured, routed it here as a candidate for a *new* KPI id. Read against this framework's own constitution — and against what v1 explicitly locked, that the six ids are a downstream contract "changeable only via a next-cycle kpi-definition session" — minting a new id mid-cycle is not a sanctioned move. This framework's discipline offers exactly two mid-cycle paths for a new measurement need: fold it into an existing KPI's definition if it is the same objective measured more precisely, or defer it to next cycle's kpi-definition session if it is a genuinely new objective. The starter-kit download is not a new objective; it is the objective kpi-5 already owns — "drive free plugin adoption" — read via its correct primary source. So the discipline-correct resolution is to fold, not to mint, and the subject approved that reclassification.

The `source-of-truth` lens therefore refined kpi-5 rather than creating a sibling. kpi-5's `source` was folded to name the first-party starter-kit download count as the primary read location (self-hosted, instrumented on a surface SEK owns — conversion-hub's first-party-instrumentation decision made measurable), with WordPress.org plugin stats retained as the secondary plugin-direct path, reconciled against site outbound-click events. The scoped Composer/wpackagist blind-spot caveat from measurement-setup was written into the source string so a review reads a soft wp.org number correctly rather than as low total adoption, and the verify-flag on wp.org active-install reporting for Composer/Bedrock-managed sites travels with it. kpi-5's id, objective, race-stage (convert), type (business-impact), and 10–15 target were all left unchanged, so the adoption hope stays naturally attached to the KPI that now correctly reads the primary path — simpler than moving the target onto a new id, and the two paths remain two sources for one objective rather than two competing KPIs. Both paths continue to be captured as instrumentation per the instrumentation-versus-KPI split, so no data is lost by keeping the register lean.

The `baseline-and-target` lens persisted one refinement measurement-setup had recommended but could not itself write, since measurement-setup's write-scope is its own session artefact and only kpi-definition writes `kpis.yaml`: kpi-1's target was moved from 2–3 pieces per month to 1–2 per month, matching the honest cadence production-workflow settled (the de-AI pass, the mixed-post model, the phased blog start), so the first review does not read the subject as under-target against a superseded number. kpi-1's id, objective, source, and type are unchanged. No other entry was touched — kpi-2, kpi-3, kpi-4, and kpi-6 stand exactly as v1 wrote them.

The register write is this framework's defined dual-write: the session edited `kpis.yaml` in place (kpi-5 source, kpi-1 target) alongside producing this artefact, and the Phase 3 commit stages both files together as one atomic output. With this refinement the primary conversion action is a first-class, instrumented KPI ahead of the build, which was the whole point of running measurement before building. The Composer blind-spot assumption is already tagged in measurement-setup-v1 and is now enshrined in kpi-5's source rather than re-tagged here. Measurement still needs reporting-rhythm to close the category (2 of 2), and reporting-rhythm now reads a register whose primary conversion KPI is correctly sourced.

---

```yaml
questions-deployed:
  - id: exact-source-of-truth
    lens: source-of-truth
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "kpi-5 source folded to PRIMARY first-party starter-kit download count + SECONDARY wp.org (reconciled against outbound-click events, scoped Composer/wpackagist blind-spot caveat). id/objective/stage/type/target unchanged — same objective measured more precisely, not a new id. Reclassified from measurement-setup's 'new KPI' framing to a fold, per this framework's no-mint-mid-cycle discipline."
  - id: realistic-baseline-and-target
    lens: baseline-and-target
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "kpi-1 target refined 2-3 -> 1-2 pieces/month to match production-workflow's honest cadence; persisted into kpis.yaml (measurement-setup could recommend but not write it). No other entry touched; stable-id contract intact."
lenses-touched:
  - source-of-truth
  - baseline-and-target
assumption-tags: []
provenance-citations:
  - foundation-section: "Audience"
session-retrospective-notes: "Fresh v2 run as a discipline-sanctioned FOLD, not a redefinition. Key correction: measurement-setup routed the starter-kit download here as a 'new KPI', but minting an id mid-cycle violates this framework's constitution and v1's stable-id contract; the starter-kit download is the SAME objective (kpi-5, free adoption) measured via its correct primary source, so it was folded into kpi-5's source-of-truth rather than minted. Two kpis.yaml edits (dual-write): kpi-5 source -> primary first-party starter-kit download + secondary wp.org (with scoped Composer/wpackagist blind-spot caveat and verify-flag); kpi-1 target -> 1-2/month. 10-15 adoption hope stays on kpi-5 (now correct). Composer blind-spot assumption already tagged in measurement-setup-v1, now enshrined in kpi-5 source. Both files committed atomically. Forward: reporting-rhythm closes Measurement (2/2) reading the corrected register; the register is now build-ready (primary conversion action is a first-class instrumented KPI)."
re-entry-markers:
  predecessor: "kpi-definition-v1.md"
  continuation-point: "targeted fold refinement — kpi-5 source-of-truth folded to the primary first-party path, kpi-1 target refined to 1-2/month; v1's six-id contract otherwise unchanged"
```
