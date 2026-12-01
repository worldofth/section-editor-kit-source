# Session: campaign-plan--launch — wp-component-editor — 2026-h2 — v1

## Narrative

This workshop planned the launch as the cycle's one campaign burst — the only campaign tactical-mandate scoped for 2026-h2 — running as `campaign-plan --launch`, fresh v1 for the instance. Both Consumes gates were satisfied: the foundation's Positioning statement (hard gate) held the launch's messaging to the section-editor-for-WordPress category framing and the differentiation trio rather than letting a launch overpromise, and the brand messaging-hierarchy (soft gate) was present so the announcement content stays legible against the earned key messages. The session held the workshop's central discipline throughout — a campaign borrows, it does not build a parallel apparatus.

The `campaign-objective` lens settled the launch's true job. Against the temptation to stake it on installs, the subject placed it mostly in Reach with a first-proof flavour: the launch exists to get SEK known to exist and to establish a usable data baseline that guides the next stages, not to hit a download number it has no cold-start basis to forecast. This is consistent with objective-setting's decision to make downloads a tracked signal (hope 10–15) rather than a staked target. The RACE tag is therefore Reach-primary, Convert-as-signal secondary, and success is defined as "it landed and we are now on the board with trackable signal," even if downloads are low.

The `timeframe-and-window` lens worked both boundaries against realities the subject had already surfaced. The start boundary is not fully in the subject's control: the launch cannot fire until the go-live bundle exists and — critically — the wp.org plugin review has cleared, a queue of days to weeks that the subject does not control and that is also what makes the plugin Composer-installable via wpackagist for the fediverse install path. The plan therefore treats "wp.org approved + site live + kits ready" as the trigger, with the calendar dates relative to that rather than fixed. On duration, the subject reframed the cold-start concern productively: he does not mind posting into still-cold accounts during the ~2-week intensified announce, because having content already posted for a new visitor to find helps the accounts bed in — so the launch burst does double duty, planting the flag and seeding the accounts, and by the time blogs start (~wk5) the accounts read as more established. The window resolved as a ~2-week intensified announce, flexed to the wp.org trigger, tapering to baseline by ~wk5.

The `borrowed-infrastructure-mapping` lens produced the session's most consequential decision through its strip test. The launch rides the three social lanes already planned (intensified for the window), drives to the starter-kit page conversion-hub already specified, and leans on the 2 articles plus overview content-system has ready; even the launch announcement content, though launch-specific, is made through the borrowed content-system motion rather than a fresh production line. That leaves almost nothing to build fresh — the launch is nearly pure intensification. The judgment call was how far reach extends beyond the borrowed lanes, and the subject chose a disciplined soft launch: reach-beyond into the wider dev community (Roots/Sage Discord, r/WordPress, Hacker News, the WordPress-on-fediverse thread) is deferred, not part of this launch. The reasoning applies the same don't-expose-a-fragile-or-empty-surface logic used throughout: he wants a few blogs established, some feedback, fewer product issues, and a shared future-dev plan on the website before opening the floodgates, because a first impression with the AI-skeptical Roots/Sage community is spent only once and should not be spent before there is something worth finding and the product is stable. Keeping the launch small and manageable to begin with is the deliberate posture. That defers the wider-community amplification as its own future burst — potentially a second `campaign-plan` instance later this cycle if the blogs, feedback, and stability mature fast enough, or a next-cycle campaign; since tactical-mandate scoped only the launch this cycle, it is recorded as a gated future move for the first quarterly to reconsider rather than assumed into this plan.

The `capacity-cost-check` lens confirmed the burst fits, on an elegant structural property: the launch fires after build-done (~wk2) and blogs do not start until ~wk5, so the launch sits in the pre-blog ramp window and has no blog cadence to displace — it simply is the marketing activity of its weeks, using ramp capacity the steady state has not yet claimed. Because the build is complete by the launch trigger, the subject's full marketing time is available with nothing competing, so the intensified announce fits ~7h/week comfortably. The real cost risk named was the engagement spike: replies, questions, and first-user feedback spike above the channel plans' 30–60-minute-per-post engagement budget exactly at launch, and for someone new to these communities, responding well is where the time goes. The subject accepted the mitigating discipline of letting announce volume flex down so engagement stays high-quality — engagement protected, announce volume flexes, the mirror of the articles-protected/differentiation-flexes ordering from the content-system workshops.

The `assumption-tagging` lens tagged three cycle-one bets, each with a first-quarterly disconfirmer. First, that a small, own-channels-only soft launch (wider-community amplification deferred) still establishes a usable data baseline to guide the next stages — disconfirmed if the launch produces essentially no signal (negligible reach, near-zero starter-kit-page visits, no feedback), leaving nothing to guide next stages. Second, that posting launch content into still-cold accounts seeds them beneficially rather than wasting effort — disconfirmed if the seeded content gets zero traction and the accounts are no more established when blogs start. Third, that deferring wider-community amplification until blogs, feedback, and stability exist is the right sequence rather than a bolder community launch now — disconfirmed if the soft launch stalls for lack of reach and a bolder community announce was what it needed. Beyond the tags, two items are recorded as prose: the wp.org approval timing is an external dependency the start boundary hangs on, and the starter-kit-as-primary-conversion-door bet is already tagged upstream in conversion-hub and is not re-tagged here. This completes Campaigns for the cycle (its single planned instance); the launch's baseline signals are the concrete inputs measurement-setup should instrument (starter-kit-page visits, outbound wp.org clicks, first installs) and reporting-rhythm's first review reads.

---

```yaml
questions-deployed:
  - id: objective-and-race-stage
    lens: campaign-objective
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Launch is Reach-primary, Convert-as-signal secondary; real job is establishing a usable data baseline to guide next stages, not a staked download number. Consistent with objective-setting's tracked-signal posture."
  - id: window-boundary-reasoning
    lens: timeframe-and-window
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Start gated/flexed on wp.org approval + site live + kits ready (approval queue is outside subject's control and enables the wpackagist/Composer path). ~2-week intensified announce that also seeds still-cold accounts (findable content aids bedding-in); taper to baseline ~wk5."
  - id: borrowed-versus-built-fresh
    lens: borrowed-infrastructure-mapping
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Borrows the 3 social lanes, the starter-kit page, and the 2 articles + overview; only fresh build is the announcement content, made via the borrowed content-system motion."
  - id: strip-the-borrowing
    lens: borrowed-infrastructure-mapping
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Wider-community reach (Roots Discord, r/WordPress, HN, fediverse thread) deferred, not part of this launch — soft launch into own channels + passive wp.org; amplification gated on blogs + feedback + stability + a shared future-dev plan. Possible second campaign this cycle or next; flagged for quarterly."
  - id: burst-cost-against-window-envelope
    lens: capacity-cost-check
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Launch sits in the pre-blog ramp window (~wk2, blogs start ~wk5) so it displaces nothing; build is done by the trigger so full marketing time is free. Real cost risk is the engagement spike; discipline is engagement protected, announce volume flexes."
  - id: evidence-or-guess
    lens: assumption-tagging
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Three cycle-one bets identified (small-launch-yields-baseline, cold-account-seeding, amplification-deferral); wp.org timing noted as an external dependency rather than an epistemic assumption; starter-kit-as-primary-door already tagged in conversion-hub."
  - id: what-would-prove-it-wrong
    lens: assumption-tagging
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Disconfirmers set for all three tags (no-signal baseline; zero-traction seeding; soft-launch-stalls-for-lack-of-reach), all checked at first quarterly."
lenses-touched:
  - campaign-objective
  - timeframe-and-window
  - borrowed-infrastructure-mapping
  - capacity-cost-check
  - assumption-tagging
assumption-tags:
  - decision: "A small, own-channels-only soft launch (wider-community amplification deferred) still establishes a usable data baseline to guide the next stages. Disconfirmer: the launch produces essentially no signal (negligible reach, near-zero starter-kit-page visits, no feedback)."
    basis: assumption
    revisit: first-quarterly
  - decision: "Posting launch content into still-cold accounts seeds them beneficially (findable content aids bedding-in) rather than wasting effort on empty accounts. Disconfirmer: the seeded content gets zero traction and the accounts are no more established when blogs start."
    basis: assumption
    revisit: first-quarterly
  - decision: "Deferring wider-community amplification until a few blogs, some feedback, and product stability exist is the right sequence rather than a bolder community launch now. Disconfirmer: the soft launch stalls for lack of reach and a bolder community announce was what it needed."
    basis: assumption
    revisit: first-quarterly
provenance-citations:
  - foundation-section: "Positioning statement"
  - brand-artefact: "messaging-hierarchy-v1.md"
session-retrospective-notes: "Launch is a soft, Reach-primary burst whose real deliverable is a data baseline, not a download count. Window is trigger-gated on wp.org approval + site live + kits ready (external dependency risk on the approval queue); ~2wk intensified announce doubles as account-seeding; taper to baseline ~wk5. Nearly pure intensification of borrowed lanes — only the announcement content is fresh. Wider-community amplification deliberately deferred as a gated future burst (possible second campaign-plan instance this cycle or next); tactical-mandate scoped only-launch, so flagged for the first quarterly to reconsider. Capacity fits by occupying the pre-blog ramp; engagement protected, announce volume flexes. Forward to measurement-setup: instrument the launch's baseline signals (starter-kit-page visits, outbound wp.org clicks, first installs, per-channel reach). Forward to reporting-rhythm: the first review reads the launch baseline. If the amplification burst is run this cycle, it is a new campaign-plan --{instance} session, not an edit to this one."
re-entry-markers: null
```
