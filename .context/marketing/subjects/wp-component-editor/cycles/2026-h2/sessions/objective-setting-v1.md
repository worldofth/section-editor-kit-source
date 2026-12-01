# Session: objective-setting — wp-component-editor — 2026-h2 — v1

## Narrative

This session was the cycle's pivot from analysis to commitment: with the situation established by `audience-positioning-inputs` and `market-landscape-scan`, it fixed what the 2026-h2 cycle is trying to achieve. Its governing discipline is epistemic — a first cycle rarely carries enough history to defend an outcome-based target, so cycle-one objectives default to input-based framing, and anything set without an evidentiary basis carries an assumption tag revisited at the first quarterly review.

**Current baseline — an honest cold start, plus a disposition constraint that shaped everything.** The measurable starting line is near-zero: of 123 LinkedIn connections only ~15-20 are the relevant audience (Roots/Sage devs, agency folk), the rest past colleagues and recruiters; Bluesky, Mastodon, the website, the email list, and .org installs are all zero. The subject named this plainly, which is exactly right — cycle-one is about building the baseline the next cycle measures against, not moving an existing number. More load-bearing than the number: the subject stays away from social media and dislikes "posting for little reason." Rather than treat that as a problem to push against, the session converted it into a design principle. The subject's sustainable content mode is first-person and substantive — "talking about what I created and why, the opinions behind why I built it and the tools I used" — which is precisely *posting for a reason*, and it aligns with the brand's own idea-led, Caregiver content strategy (give away the reasoning that built the tool). So the reach objectives are framed around producing substantive pieces that seed the channels, never around posting volume for its own sake. This is the only version sustainable for this maker, and it is on-brand.

**Input-vs-outcome reframe.** The subject's success picture was outcome-shaped: follower growth, traceable website visits, 10-15 free downloads, and 1-2 premium purchases — "some initial numbers we can track and grow over next cycle." That last phrase was the tell: the real goal is not to hit a specific number (there is no evidence to defend "10-15" or "1-2" from a cold start) but to get on the board with trackable baselines and generate first signal. The set therefore split cleanly into four committed input objectives (activity the subject controls) and four tracked signals (measured to establish baselines, not staked as targets). The committed objectives: (1) establish the three channel presences and post substantive reason-driven content at a sustainable cadence; (2) publish the Caregiver reasoning pieces at a cadence that fits the maker's grain; (3) ship the conversion infrastructure — website live with analytics in place so visits are traceable, free plugin submitted to .org, premium available via Freemius, both starter kits; (4) run the launch moment. The tracked signals: follower trajectory per channel, traceable website visits, free downloads (hope 10-15), premium purchases (hope 1-2). The distinction is load-bearing: committing to shipping-and-posting while tracking downloads means a low number is data to grow from; committing to "10-15 downloads" and getting six would read as failure when it was a fine first signal.

**Channel structure — personal-led, brand-on-the-hub.** The subject asked whether to run personal channels, SEK-branded channels, or both on Bluesky/Mastodon. The session recommended founder/personal channels for active posting, with the SEK brand handles registered-but-parked. The reasoning converges from several directions: the subject's authentic content mode is first-person, so it belongs in a personal voice; dev communities on these platforms follow people not logos at cold-start; the brand persona is literally "Creator first" (the maker visible), which is founder-voice; and decisively for this subject, running both personal and brand accounts would double the posting burden the disposition and capacity cannot afford. The SEK brand presence lives on the website and the .org/Freemius listings. Grabbing the SEK handles now is defensive (consistent handles also serve the acquisition-readiness thread from the landscape scan) so they are ready when a brand account earns its place in a later cycle. The execution detail routes to `channel-plans`; the principle is settled here.

**Measurement tool.** The subject chose PostHog over Google Analytics, consistent with an anti-Google stance and the brand's considered/grounded ethos. It suits the cold-start well: privacy-friendlier and self-hostable, and product-analytics-shaped so it can track the whole reach→act→convert path rather than just pageviews. It satisfies the traceable-visits input objective and feeds `measurement-setup`/`kpi-definition`. One flag logged for later: in-plugin analytics from the free .org build would trip the same WordPress.org disclosure/opt-in guideline surfaced in the landscape scan, so PostHog should stay on the website + premium/Freemius side, or any free-plugin telemetry must be explicitly opt-in and disclosed.

**Assumption surfacing.** The traction signals are the session's assumptions. Free downloads (10-15) rests on no conversion evidence; premium purchases (1-2) is the lowest-evidence signal of the set, and the subject holds low expectations of achieving it deliberately — it runs against the premium model established in the landscape scan (nurture-to-existing-free-users-at-scale over months), and this cycle's one-month build runway plus silent-launch bed-in makes genuine premium conversion unlikely by design. Both are held as tracked hopes, not targets. A second assumption sits under the committed objectives themselves: that the full set fits a solo maker's sustainable capacity across the ~5 active months given the heavy front-loaded build work — unvalidated until `capacity-envelope` runs the arithmetic.

**RACE mapping.** The objectives map deliberately Reach- and Act-heavy with Convert as first-signal: channel presences, substantive content, and follower trajectory are Reach (shading to Engage as community forms); the Caregiver pieces are Reach plus Engage; the website with PostHog is Act (the hub where interest becomes exploration); free downloads are the primary Convert action this cycle and premium purchases the deeper, low-expectation Convert; the launch moment spans Reach→Act. This mapping feeds `kpi-definition` directly.

**Capacity sanity-check (raised eyebrow only).** For a solo maker who dislikes posting, in ~5 active months after a one-month build runway, the set also carries heavy front-loaded build work — website, both starter kits, AI skills, UX cleanup, .org and Freemius submission — that competes directly with the content/posting load. It is plausible only if the content cadence stays genuinely light-and-substantive and the personal-channels-only call holds (halving the posting surface). The real arithmetic — can a normal week hold this — is explicitly handed to `capacity-envelope`, and some objectives may need trimming once the hours are counted.

**Forward routing.** The RACE-mapped objectives feed `kpi-definition` (stable stage-tagged identifiers). The capacity eyebrow hands directly to `capacity-envelope`. The personal-led channel principle and content mode route to `channel-plans` and `content-system`. PostHog and the tracked signals route to `measurement-setup`. The website-as-hub objective routes to `conversion-hub`.

## Coverage

All five coverage-map lenses were reached with strong depth: current-baseline, input-vs-outcome-framing, assumption-surfacing, objective-to-race-mapping, and capacity-sanity-check (kept deliberately light). The input-vs-outcome reframe and the disposition-driven content principle were the session's most consequential moves. No lens was left thin, and the subject approved close.

## Assumptions

Two decisions rest on assumption and are tagged for the first quarterly review. First, the traction signals (free downloads 10-15, premium 1-2) are hoped-for first-signal numbers rather than evidence-based targets, with premium the lowest-evidence of the set and held against a premium model that defers conversion to nurture-at-scale. Second, the committed input objectives are assumed to fit a solo maker's sustainable capacity across the cycle's active months despite the front-loaded build work — an assumption `capacity-envelope` tests directly with the real arithmetic, ahead of the quarterly review.

---

```yaml
questions-deployed:
  - id: current-baseline-known-vs-guessed
    lens: current-baseline
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Only ~15-20 of 123 LinkedIn connections are the relevant audience; everything else is zero; the maker dislikes performative posting, which becomes a design constraint on the reach objectives"
  - id: baseline-first-cycle-honesty
    lens: current-baseline
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Honest cold-start baseline accepted plainly; cycle-one is about building the baseline next cycle measures against, not moving an existing number"
  - id: input-or-outcome-honest-check
    lens: input-vs-outcome-framing
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Outcome-shaped success picture reframed into four committed input objectives plus four tracked signals; the real goal is trackable baselines, not hitting a guessed number"
  - id: evidence-behind-target
    lens: assumption-surfacing
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Downloads (10-15) and premium (1-2) have no conversion evidence; premium is lowest-evidence and runs against the nurture-at-scale premium model, so held as low-expectation hopes"
  - id: objective-race-stage-home
    lens: objective-to-race-mapping
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Cycle is Reach- and Act-heavy with Convert as first-signal; free downloads are the primary convert action, premium the deeper low-expectation one; feeds kpi-definition"
  - id: capacity-plausibility-raised-eyebrow
    lens: capacity-sanity-check
    user-depth-flag: true
    confidence-on-answer: medium
    follow-up-emerged: "Front-loaded build work (website, starter kits, AI skills, submissions) competes with the content load; plausible only if content stays light-and-substantive; real arithmetic handed to capacity-envelope"
lenses-touched:
  - current-baseline
  - input-vs-outcome-framing
  - assumption-surfacing
  - objective-to-race-mapping
  - capacity-sanity-check
assumption-tags:
  - decision: "The cycle's traction signals — ~10-15 free downloads and 1-2 premium purchases — are hoped-for first-signal baselines, not evidence-based targets; premium is the lowest-evidence signal and is held against a premium model (nurture-to-existing-free-users-at-scale over months) that makes conversion unlikely this cycle by design."
    basis: assumption
    revisit: first-quarterly
  - decision: "The committed input objectives (three channel presences + substantive content + conversion infrastructure + launch) fit a solo maker's sustainable capacity across the ~5 active months despite heavy front-loaded build work; unvalidated until capacity-envelope runs the arithmetic."
    basis: assumption
    revisit: first-quarterly
provenance-citations:
  - foundation-section: "Brand purpose"
  - foundation-section: "Core message"
session-retrospective-notes: "The pivotal move was reframing the subject's outcome-shaped success picture into committed input objectives plus tracked-but-unstaked signals — honouring the desire for trackable traction while refusing to stake the cycle on guessed numbers. The disposition finding (maker dislikes performative posting) drove two decisions: a substance-driven content principle (on-brand with the Caregiver strategy) and personal-led channels with brand handles parked, both of which also protect capacity. The capacity eyebrow is handed to capacity-envelope, the natural next framework. Built primarily on this cycle's two prior artefacts (audience-positioning-inputs-v1, market-landscape-scan-v1), which do not map to the discovery/brand provenance prefixes and so are referenced in the narrative rather than the appendix."
re-entry-markers: null
```
