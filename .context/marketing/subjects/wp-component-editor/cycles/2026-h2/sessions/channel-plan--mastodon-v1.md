# Session: channel-plan--mastodon — wp-component-editor — 2026-h2 — v1

## Narrative

This was the third channel-plan instance of the cycle, settling the always-on plan for Mastodon as `channel-plan --mastodon`. All three Consumes gates were satisfied and the per-instance re-entry probe confirmed a fresh v1 scoped to mastodon. Mastodon is Bluesky's parallel-probe partner, so the session was deliberately short: it carried over the settled Bluesky plan (1/week cheap cross-post, bedding-in during the build runway, Engage-primary / Reach-secondary, month-plus before traction is readable, first-quarterly fit check) and spent its real attention on the one lens that differs — channel-fit.

The `channel-fit` lens worked the fit differential between Mastodon and Bluesky. Both rest on the same AI research rather than personal observation, so both are unvalidated — but the subject agreed that Mastodon carries a stronger fit hypothesis than Bluesky, because the Roots/Sage/Bedrock identity is culturally fediverse-shaped: composer-based, open-source-first, CLI-comfortable, "WordPress as a real development platform," with a live WordPress-on-the-fediverse thread (ActivityPub). That open-source/self-hoster ethos is native to Mastodon in a way it is not to Bluesky's broader tech-Twitter diaspora, which plausibly puts the exact audience closer here even if the community is smaller and lower-velocity. The counter-consideration noted is that Mastodon's per-instance fragmentation and lower discovery velocity make reach harder than Bluesky's repost-driven feeds. Net: Mastodon enters the parallel Bluesky/Mastodon test with a higher (but still unvalidated) fit confidence, a real input for the first-quarterly keep/concentrate decision.

Two concrete items fell out of the fit discussion. First, instance choice: the subject does not yet know which Mastodon instance to be on, and because on Mastodon the instance affects who sees you, finding the right WordPress/dev/fediverse instance becomes a bedding-in research task during the runway rather than a decision forced now. Second, and more consequential, the composer-native character of this audience surfaced a distribution finding that is bigger than this channel: if the Mastodon/fediverse audience installs via `composer require` rather than the wp-admin installer, SEK needs a Composer install path, not just a wp.org one. This is a conversion-hub / distribution concern, not a Mastodon-channel decision, so it is recorded here and routed forward rather than resolved. The actionable substance: wpackagist auto-mirrors wp.org, so the free plugin becomes Composer-installable as `wpackagist-plugin/{slug}` for free the moment it is on wp.org (largely covering the free tier via the existing wp.org decision); the gap is the paid tier and the Bedrock-style starter-kit themes, which cannot go on wp.org/wpackagist and would need Packagist (open) or a private Composer repo / Satis with auth (paid). This means the primary dev audience's install path partly runs through Composer, which the conversion-hub page/distribution inventory should carry.

The remaining lenses were confirmations of the inherited Bluesky plan. The `cadence-and-format` lens holds one post per week cross-posted from the reasoning/blog cluster with light per-platform adaptation — a cheap cross-post channel with no bespoke-hours fight. The `capacity-cost-check` fits inside the costed social envelope, with bedding-in interactions folding into the engagement budget and the free build runway. The `race-stage-tagging` lens holds Engage-primary / Reach-secondary, unchanged for the same reason as Bluesky: the tag reflects post-structure intent, not account maturity. The `time-to-results-expectation` lens holds the honest month-plus window before traction is readable, judged over the quarter, with the parallel Bluesky/Mastodon fit test resolving at the first quarterly.

---

```yaml
questions-deployed:
  - id: audience-already-there
    lens: channel-fit
    user-depth-flag: true
    confidence-on-answer: medium
    follow-up-emerged: "Fit is AI-research-based like Bluesky but carries higher confidence (fediverse culture closer to Roots/Sage/Bedrock); surfaced a Composer/wpackagist distribution finding routed to conversion-hub"
  - id: channel-fit-disconfirmation
    lens: channel-fit
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Inherited from Bluesky: post a month+ regardless, bedding-in first; instance-selection is a bedding-in research task; real check at first quarterly"
  - id: primary-and-secondary-race-stage
    lens: race-stage-tagging
    user-depth-flag: false
    confidence-on-answer: high
    follow-up-emerged: "Engage-primary/Reach-secondary held, unchanged from Bluesky and the generic social tag"
  - id: cadence-and-format-commitment
    lens: cadence-and-format
    user-depth-flag: false
    confidence-on-answer: high
    follow-up-emerged: "1/week cross-post after bedding-in; light per-platform adaptation; cheap cross-post channel — inherited from Bluesky"
  - id: cadence-against-envelope
    lens: capacity-cost-check
    user-depth-flag: false
    confidence-on-answer: high
    follow-up-emerged: "Fits the costed social envelope; bedding-in folds into engagement budget and free runway — inherited from Bluesky"
  - id: honest-time-to-results
    lens: time-to-results-expectation
    user-depth-flag: false
    confidence-on-answer: high
    follow-up-emerged: "Month+ before traction readable; judged over the quarter; parallel Bluesky/Mastodon fit test resolves at first quarterly"
lenses-touched:
  - channel-fit
  - cadence-and-format
  - race-stage-tagging
  - capacity-cost-check
  - time-to-results-expectation
assumption-tags:
  - decision: "Mastodon channel-fit rests on AI research but carries higher confidence than Bluesky because the fediverse's composer/open-source/self-hoster culture is closer to the Roots/Sage/Bedrock identity; still unvalidated, run as the parallel-probe partner to Bluesky, keep/concentrate/drop decided at the first quarterly"
    basis: assumption
    revisit: first-quarterly
provenance-citations:
  - foundation-section: "Audience"
  - discovery-session: "cx-journey-v1.md"
  - brand-artefact: "voice.yaml"
session-retrospective-notes: "Mastodon plan for 2026-h2 mirrors Bluesky (1/week cheap cross-post, bedding-in during the build runway, Engage-primary/Reach-secondary, month+ before readable, first-quarterly check) — it is Bluesky's parallel-probe partner. The one differentiator: Mastodon carries a HIGHER fit confidence than Bluesky because the fediverse is culturally native to Roots/Sage/Bedrock (composer, open-source, self-hoster, WP-as-real-platform, ActivityPub), though smaller and lower-velocity with harder per-instance discovery. Instance choice is undecided -> a bedding-in research task (find the right WP/dev/fediverse instance). CARRIED-FORWARD FINDING routed to conversion-hub (not resolved here): the composer-native audience means SEK needs a Composer install path — wpackagist auto-mirrors wp.org so the free plugin is Composer-installable for free once on wp.org, but the paid tier and the Bedrock-style starter-kit themes need Packagist (open) or a private Composer repo/Satis with auth; the primary dev audience's install path partly runs through Composer and the conversion-hub distribution inventory should carry this. Channel-plans instances now done: linkedin, bluesky, mastodon. Remaining candidate: --roots-sage (community presence). Hand-offs: Composer distribution -> conversion-hub; cross-post repurposing -> content-system; parallel Bluesky/Mastodon fit test -> first quarterly review."
re-entry-markers: null
```
