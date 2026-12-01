# Session: measurement-setup — wp-component-editor — 2026-h2 — v1

## Narrative

This workshop opened the Measurement category by wiring reporting infrastructure onto the six KPI ids `kpi-definition` already wrote, holding the workshop's core discipline throughout — reference, never redefinition. It ran fresh as v1. The single Consumes entry, `foundation-section: Audience` (hard gate), was satisfied and grounded the segment interpretation each KPI's source data represents. Because the cycle runs build-to-spec, this session's output is deliberately a build instrumentation spec rather than a live dashboard: of the six KPIs, only kpi-3's LinkedIn follower figure is readable today, and everything else is gated on the site, the analytics stack, and the Bluesky/Mastodon accounts coming online.

The `source-wiring` lens produced the session's load-bearing finding as soon as the conversion funnel was examined. The register was written before conversion-hub settled the starter-kit page as the primary conversion door, so kpi-5's source — WordPress.org plugin stats — measures only the secondary, plugin-direct path, while the primary conversion action (the first-party, self-hosted starter-kit download) had no KPI wiring at all. The subject's stance was to measure as much as is useful and leave nothing unmeasured, which resolved cleanly once split into two layers: broad instrumentation (capture every useful event — starter-kit-page visits, the download, outbound wp.org clicks, funnel steps — in PostHog and first-party analytics) versus the tightly-curated KPI register (the small set of objective-tied numbers the reviews actually read). Under that split, the starter-kit download is not merely another event to capture but the primary conversion action of the whole cycle with no KPI, so it is the one measurement need promoted to a first-class KPI. The honest can-you-pull-it-now check confirmed the pre-build reality: only kpi-3's LinkedIn baseline is live now; kpi-1 (site manual count), kpi-2 (platform-native plus manual), kpi-4 (PostHog), and kpi-6 (Freemius) all come online with the build, and kpi-5 comes online with wp.org approval.

The `candidate-kpi-routing` lens routed that finding to `kpi-definition`'s authority rather than minting an id here. One candidate KPI — free adoption via the first-party starter-kit download (primary path, convert stage, business-impact type) — is routed to a `kpi-definition` v2 session to be run this cycle, before the build, so the starter-kit download is instrumented as a first-class KPI from day one rather than retrofitted. The routing carries two recommendations for that v2 session: that the new KPI carry the 10–15 adoption hope currently attached to kpi-5, and that kpi-5's scope be clarified as the wp.org-direct secondary path so the two convert KPIs do not overlap or double-count. The outbound wp.org click was deliberately kept a captured event used to reconcile kpi-5, not promoted to a KPI, at the subject's agreement.

The `baseline-confirmation` and `target-confirmation` lenses moved quickly. The only live baseline, kpi-3's LinkedIn ~15–20 relevant with Bluesky and Mastodon at 0, was confirmed to hold; every other baseline is honestly `none` until its source comes online and is recorded as established-at-first-read. Two target refinements landed within this workshop's authority (refining a target does not redefine the id): kpi-1's target was refined from 2–3 pieces per month to 1–2 per month to match the honest cadence production-workflow settled, so the first review does not read the subject as under-target against a superseded number; and kpi-5's target was refined down to a modest tracked-signal expectation, with the 10–15 adoption hope moved to the new starter-kit KPI (its actual target-setting routed to kpi-definition v2).

The `kpi-type-split` lens sanity-checked the business-impact-versus-engagement classification against the sources now wired, without re-deciding it. All six types hold: kpi-1 through kpi-4 are engagement, kpi-5 and kpi-6 are business-impact. The subtle point confirmed is that the business-impact pair, though correctly typed, is being read this cycle as early signal rather than staked impact — per objective-setting, kpi-6 especially ("1–2 purchases, lowest-evidence, unlikely this cycle by design") — so a review should read kpi-5 and kpi-6 this cycle as "is the funnel alive / is the number non-zero yet," and a low or zero kpi-6 is on-plan, not a failure. The new starter-kit KPI will be the business-impact metric that actually matters this cycle, as the primary conversion door.

One source-accuracy caveat was recorded on kpi-5, and one assumption tagged for it. The Composer/wpackagist install path is a measurement blind spot: wpackagist is a thin mirror that does not expose dependable per-package download stats, and wp.org active-install estimates come from update-check pings that Composer/Bedrock-managed sites frequently do not send, so Composer installs are structurally under-represented. The caveat is scoped narrowly, because the other paths are instrumented — free-via-starter-kit is captured first-party (the new KPI), and the paid tier plus starter-kit themes go through Packagist or a private Composer repo the subject controls — so the genuinely-invisible slice is only the free plugin installed directly via wpackagist/Composer. The underlying claim (that wp.org active-install stats materially under-count the Composer path) rests on best-knowledge and is tagged as an assumption to verify, since how kpi-5 is read depends on it. The build instrumentation checklist this session produces: PostHog on the site (kpi-4 plus all captured events), a first-party starter-kit download counter (the new KPI), Freemius (kpi-6), manual counts for kpi-1/2/3, and captured events for outbound wp.org clicks and funnel steps. The immediate next measurement step is the kpi-definition v2 re-run, which should precede the build.

---

```yaml
questions-deployed:
  - id: exact-read-location
    lens: source-wiring
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Primary conversion action (first-party starter-kit download) had no KPI — kpi-5's wp.org source measures only the secondary plugin-direct path. Resolved via an instrumentation-vs-KPI-register split: capture broadly, curate KPIs tightly."
  - id: can-you-pull-it-now
    lens: source-wiring
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Only kpi-3's LinkedIn figure is readable today; kpi-1/2/4/5/6 are gated on build, accounts, and wp.org approval. Session output = build instrumentation spec, not a live dashboard."
  - id: unassigned-measurement-need
    lens: candidate-kpi-routing
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Starter-kit download promoted to a candidate KPI (primary conversion action, currently unmeasured); outbound wp.org click kept a captured event, not a KPI."
  - id: new-kpi-or-existing-refined
    lens: candidate-kpi-routing
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "It is a NEW KPI (different source = first-party analytics, different funnel path = primary vs secondary), not kpi-5 refined. Routed to kpi-definition v2 this cycle, before build, with a rec to carry the 10-15 hope and to clarify kpi-5's scope as the wp.org-direct secondary path."
  - id: baseline-still-holds
    lens: baseline-confirmation
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "kpi-3 LinkedIn ~15-20 / Bluesky 0 / Mastodon 0 holds; all other baselines are none until source comes online (established-at-first-read)."
  - id: target-still-realistic
    lens: target-confirmation
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "kpi-1 refined 2-3 -> 1-2/month to match production-workflow's honest cadence; kpi-5 refined to a modest tracked-signal; the 10-15 hope moved to the new starter-kit KPI (target-setting routed to kpi-definition v2)."
  - id: impact-or-signal
    lens: kpi-type-split
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "All six types hold. Business-impact pair (kpi-5, kpi-6) correctly typed but read this cycle as signal-not-staked; low/zero kpi-6 is on-plan. The new starter-kit KPI is the business-impact metric that matters this cycle."
lenses-touched:
  - source-wiring
  - baseline-confirmation
  - target-confirmation
  - kpi-type-split
  - candidate-kpi-routing
assumption-tags:
  - decision: "wp.org active-install stats materially under-count the Composer/wpackagist install path (Composer/Bedrock sites often do not send the update-check pings wp.org's estimates rely on, and wpackagist exposes no dependable per-package stats), so kpi-5's wp.org number is read knowing it under-counts the free-plugin-direct-via-Composer slice. Best-knowledge, needs verifying against current platform behaviour."
    basis: assumption
    revisit: first-quarterly
provenance-citations:
  - foundation-section: "Audience"
session-retrospective-notes: "Load-bearing finding: the KPI register (written by kpi-definition before conversion-hub's starter-kit-as-primary-door decision) had no KPI on the primary conversion action. New candidate KPI (first-party starter-kit download, convert/business-impact) routed to a kpi-definition v2 to be run THIS cycle, before the build, so it is instrumented as a first-class KPI; the v2 should also carry the 10-15 adoption hope and clarify kpi-5's scope as the wp.org-direct secondary path. Instrumentation-vs-KPI split adopted: capture broadly (starter-kit-page visits, download, outbound clicks, funnel steps), curate KPIs tightly. Target refinements done here: kpi-1 2-3 -> 1-2/month, kpi-5 -> modest tracked-signal. kpi-5 carries a scoped Composer/wpackagist blind-spot caveat (VERIFY wp.org active-install reporting for Composer-managed sites). Business-impact pair read as signal-not-staked; low/zero kpi-6 is on-plan. Build instrumentation checklist: PostHog + events, first-party download counter, Freemius, manual counts, outbound-click + funnel events. Next measurement step: run kpi-definition v2 before build; then reporting-rhythm defines how reviews consume all this. Measurement category still needs reporting-rhythm to close (2 of 2)."
re-entry-markers: null
```
