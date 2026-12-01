# Session: capacity-envelope — wp-component-editor — 2026-h2 — v1

## Narrative

This workshop named the cycle's sustainable ceiling as the one number the rest of the cycle's arithmetic must respect, and it carried the capacity-adversary posture in full (project config: `strict`). It took the raised eyebrow handed forward by `objective-setting` — can a solo maker who dislikes posting hold the objective set alongside heavy front-loaded build work — and answered it with arithmetic rather than reassurance. The headline result: the plan fits, but at the ceiling with no slack, which converts the objective-setting capacity assumption from "unvalidated" to "validated but tight" and produces a hard displacement rule for every downstream framework.

**Time inventory.** The subject proposed a realistic active-months marketing mix: ~5–6h/month up-front content ideation, 2–3 blog pieces per month, and 3 social posts per week with 30–60 minutes of comment engagement per post, AI-assisted throughout. Critically, the subject plans near-zero marketing during the build runway — "get as much in place as I can before marketing" — so the envelope is explicitly an *active-months* figure that ramps from roughly zero during the ~1-month build phase and only reaches full rate once the site, starter kits, AI skills, and submissions are in place. The subject's build pace is efficient (AI-harness, human-in-loop: ~4–5h active engagement per task plus light check-ins), which is why the build competes with but does not indefinitely block the marketing ramp.

**Activity costing.** Summed at the subject's own estimates, the mix lands around 23.5–30 hours/month, or ~5.5–7 hours per week — inside the 3–8h sustainable solo band. The subject deserves credit for costing social *engagement* explicitly, which is the line that usually sinks these plans and which most people omit. The strict posture then applied one important upward correction: the 2h blog estimate came from agency copy-paste work and undercounts these specific pieces. The Caregiver reasoning articles are the brand's differentiator, written for an explicitly AI-skeptical Roots/Sage audience whose voice guide bans em-dashes as an AI-writing tell — so an AI-assisted draft must go through a de-AI-ing / precision editing pass, or it loses the very trust it is meant to build. The subject agreed and reset blog pieces to 3–4h each (the drafts "normally had to be slightly rewritten" even at the agency). Recosting at ~3.5h/blog brings the total to ~30.5h/month, ~7h/week. A second correction concerned cross-posting: the subject wants a tool to cross-post the same content across the three channels, which reads as low-effort on Mastodon and Bluesky; the mitigating factor is the personal-persona decision from `objective-setting` (a person cross-posting is more forgivable than a brand bot), so cross-posting is accepted with light per-platform adaptation, and per-platform nativeness is left to `channel-plans`. The 2–3 blogs producing ~12 social posts/month is a sane 1-to-4/6 repurposing ratio, within the sober 3–6 multiplier this framework enforces.

**Budget ceiling.** The budget is effectively zero and time is the binding constraint, not money. The only committed spend is a domain (~$18/yr, e.g. section-editor-kit.com, ≈$1.50/month); PostHog, Netlify, and Google Maps all have free tiers the subject will use, and there is no ad budget. Recorded as budget-per-month ≈ $2 (domain amortised). This is a sweat-equity cycle: every downstream allocation is gated by hours, not cash.

**Seasonal variance.** The cycle straddles December and January, and the subject confirmed their available time dips over the holidays. The plan should expect and pre-absorb that dip (trim cadence over the holidays) rather than be surprised by it.

**Sustainable floor.** Nothing proposed sits below the viability floor: a monthly-ish blog cadence and 3-posts-per-week both build a habit rather than producing none-of-the-value at a too-infrequent rate. No "do it properly or not at all" cut was required. (The one below-floor risk in the wider plan, a sub-fortnightly newsletter, is already deferred out of this cycle.)

**Envelope-arithmetic pushback.** The signature move landed as a constraint rather than a forced concession, because the baseline mix fits inside the envelope — but only just. The settled envelope is ~7h/week, at the upper edge of the sustainable band, full with no slack. The load-bearing consequence for the rest of the cycle: the launch moment and any campaign burst must *displace* baseline activity in their months, not stack on top of it, because there is no spare hour to stack into. In launch month the blog/social cadence drops to make room for launch work, or the launch is scoped small. This validates the objective-setting capacity assumption (the objective set is sustainable) while pinning its limit (it is sustainable *because* nothing more is added). The ~7h/week is recorded as the hard ceiling that `channel-plans`, `content-system`, and `campaigns` must *collectively* fit under — they allocate within it, they never add to it.

**The cycle.yaml write.** Per this framework's definition (and the empty capacity block `new-cycle` deliberately left for it), this session wrote the settled envelope into the active cycle's `cycle.yaml` `capacity:` block — hours-per-week 7, budget-per-month 2, and a notes string carrying the active-months ramp, the no-slack displacement rule, the Dec/Jan dip, the 3–4h de-AI blog budget, the personal-persona cross-posting note, and the sweat-equity framing. This is a deliberate second write target beyond the session artefact, unique to this framework; the Phase 3 commit stages both files together as one atomic capacity-workshop output.

**Forward routing.** The envelope is the hard constraint `channel-plans`, `content-system`, and `campaigns` read and allocate within. `kpi-definition` (the next and final situation-objectives framework) turns the RACE-mapped objectives plus PostHog into the stable `kpis.yaml`. The displacement rule is the specific instruction `campaigns` inherits for the launch burst.

## Coverage

All five coverage-map lenses were reached: time-inventory, activity-costing, sustainable-floor, budget-ceiling, and envelope-arithmetic-pushback. The activity-costing correction (blog time up for the de-AI pass) and the envelope-arithmetic displacement rule were the session's most consequential moves. No lens was left thin, and the subject approved the settled envelope.

## Assumptions

Two assumptions underpin the settled envelope, tagged for the first quarterly review. First, ~7h/week of marketing is assumed sustainable for a maker who dislikes performative posting — the bet is that the substance-driven content mode (posting only what carries a reason) makes the hours tolerable where volume-for-its-own-sake would not. Second, the 3–4h blog budget is assumed sufficient to take an AI-assisted draft through the de-AI-ing / precision pass to the brand's quality bar for an AI-skeptical audience; if that pass runs longer in practice, the blog cadence is the first thing that must give. Both convert to evidence or get adjusted once the review cadence produces real time-tracking signal.

---

```yaml
questions-deployed:
  - id: realistic-weekly-hours
    lens: time-inventory
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "~7h/week active-months envelope, ramping from ~0 during the build runway; build competes but the subject does build-first-then-market, so it is cleanly an active-months figure"
  - id: seasonal-variance-honesty
    lens: time-inventory
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Available time dips over December/January; the plan should pre-absorb the holiday dip by trimming cadence rather than being surprised"
  - id: per-activity-true-cost
    lens: activity-costing
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Blog estimate corrected 2h->3-4h to cover the de-AI/precision pass the AI-skeptical audience requires; engagement costed honestly by the subject; cross-posting accepted with light adaptation given the personal persona"
  - id: minimum-viable-cadence
    lens: sustainable-floor
    user-depth-flag: false
    confidence-on-answer: high
    follow-up-emerged: "Nothing proposed is below the viability floor (monthly-ish blogs, 3 posts/week both build habit); the sub-fortnightly newsletter risk is already deferred out of the cycle"
  - id: monthly-budget-ceiling
    lens: budget-ceiling
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Effectively zero cash; only committed spend is a ~$18/yr domain (~$2/month amortised); PostHog/Netlify/Maps free tiers, no ad budget; time is the binding constraint not money"
  - id: summed-commitment-vs-envelope
    lens: envelope-arithmetic-pushback
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Recosted mix ~30.5h/month = ~7h/week, at the upper edge of the sustainable band, full with no slack; validates but pins the objective-setting capacity assumption"
  - id: what-comes-off-the-table
    lens: envelope-arithmetic-pushback
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "No baseline cut forced (mix fits), but the binding rule for downstream is that launch/campaign bursts must displace baseline activity, not stack on it; ~7h/week is the hard ceiling channel-plans/content-system/campaigns collectively fit under"
lenses-touched:
  - time-inventory
  - activity-costing
  - sustainable-floor
  - budget-ceiling
  - envelope-arithmetic-pushback
assumption-tags:
  - decision: "~7h/week of marketing is sustainable for a maker who dislikes performative posting, on the bet that the substance-driven content mode (posting only what carries a reason) makes the hours tolerable."
    basis: assumption
    revisit: first-quarterly
  - decision: "The 3-4h blog budget is sufficient to take an AI-assisted draft through the de-AI-ing / precision pass to the brand's quality bar for an AI-skeptical audience; if it runs longer, the blog cadence gives first."
    basis: assumption
    revisit: first-quarterly
provenance-citations:
  - foundation-section: "Brand purpose"
session-retrospective-notes: "The strict-posture arithmetic validated the objective-setting capacity assumption while pinning its limit: the plan fits at ~7h/week but at the ceiling with no slack, which produces the cycle's most load-bearing downstream rule - launch/campaign bursts must displace baseline activity, not stack on it. The key uncounted cost surfaced was the de-AI-ing / precision editing pass on AI-assisted blog drafts, which is load-bearing specifically because the Roots/Sage audience is AI-skeptical and the brand voice treats AI-tells as trust-killers. This is a sweat-equity, time-bound cycle: budget is near-zero, hours are the constraint. This framework wrote both the session artefact and the cycle.yaml capacity block (its defined dual-write); built primarily on objective-setting-v1, which does not map to the provenance prefixes."
re-entry-markers: null
```
