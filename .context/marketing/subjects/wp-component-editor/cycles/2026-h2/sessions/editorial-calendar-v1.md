# Session: editorial-calendar — wp-component-editor — 2026-h2 — v1

## Narrative

This workshop closed the Content System category by settling the conventions the calendar runs on for the cycle — which pillars and channels have a standing place, at what rhythm each, and how the launch burst and repurposed derivatives slot into the schedule — rather than scheduling any individual piece. It ran fresh as v1, with the `calendar/pieces/` directory empty as expected, since pieces get scheduled later as production actually produces them. The single Consumes entry — `brand-artefact: messaging-hierarchy-v1.md` (soft gate) — was present, so the pillar-and-channel mix stayed legible against the key-message structure with no degradation, and the universal foundation gate was satisfied.

The `pillar-and-channel-mix` lens settled the calendar's standing lanes. Because the cycle runs a single pillar (config-version-control + concern-unification), the pillar column is constant, so the calendar is organised by channel lane rather than by pillar: four lanes — blog/website (1–2 anchor articles per month), Bluesky (1/week, dev facet), Mastodon (1/week, self-host facet), and LinkedIn (1/week, agency altitude, Reach-primary). The subject confirmed that docs, in-product admin, and the email nurture surface are off-calendar: that content is static to the plugin or event-triggered, not rhythm'd publishing, so it does not belong on the editorial calendar at all. This keeps the calendar scoped to genuinely-scheduled work.

The `frontmatter-discipline` lens protected the required-field minimalism that keeps piece entry conversational. Against the canonical schema (required `title`, `status`, `publish`, `channel`, `race-stage`, `pillar`; optional `campaign`, `derivative-of`), three calibrations landed for this subject's reality. The `pillar` field is auto-defaulted this cycle — with only one pillar it is a constant on every piece, so it stays in the schema for when pillars multiply but is never hand-typed now. The `race-stage` field is kept but set only when obvious, never a blocker to scheduling. And the three post classes from production-workflow (drive-to-article, native-value, probe), which have no field in the schema, are inferred rather than added: a drive-to-article carries `derivative-of` pointing at its anchor, while native-value and probe posts carry the idea with no live anchor link, so the class reads off `derivative-of` plus `race-stage` without a new mandatory field. The practical minimum to schedule a piece is therefore `title` + `publish` + `channel` + `status`, a genuine twenty-second entry.

The `generated-views-only` lens confirmed a single source of truth with the view downstream of it. The subject wants an Obsidian vault rooted at `.context/marketing/subjects/wp-component-editor` with a Dataview query over the `calendar/pieces/` frontmatter as the generated calendar view — this month's pieces by channel, publish date, and status — regenerated live from the files with nothing hand-maintained. The `.md` piece files are the single source of truth and the Dataview grid is a pure visual layer on top, so there is no second hand-kept calendar that could drift out of sync.

The `campaign-and-derivative-slotting` lens worked the two halves that behave oppositely. On derivative slotting, the subject accepted the overlapping template that falls out of the probe insight: probe posts lead in the weeks before an anchor publishes (gauging interest, gathering angle data for the next article), the anchor lands, and drive-to-article plus native-value posts trail it for two to three weeks — so at any moment the schedule runs drive-out posts for article N while probing for article N+1, a continuous overlapping motion rather than start-stop. On the launch burst, the subject applied the same cold-start / empty-surface-has-negative-value logic tactical-mandate used for social proof, now to the blog itself: the blog section is built during the runway but kept toggled off (a turn-on, not a later build), and does not go live until at least two articles plus the overview exist, so it never launches looking empty and the overview carries the "more coming" hook in the meantime. That gives the calendar a phased start rather than a uniform day-one rhythm.

The `publishing-rhythm-check` lens verified the rhythm against the channel commitments and the envelope, and the subject dated the phased start concretely relative to launch: week one is bedding-in (following and engaging on the channels to warm the new accounts, no posting yet); week two launches the site with posts about it; week three continues launch-focused social; and roughly three weeks after launch (around week five) the blogs begin and the steady cycle starts. The committed cadences (LinkedIn/Bluesky/Mastodon 1/week, blog 1–2/month) are therefore a steady-state rhythm the calendar only reaches after launch, ramping from ~0 through the runway rather than a rhythm expected from day one. A typical post-launch week — three social posts with their engagement plus a third-to-half of a blog article — lands at the ~7h/week the capacity workshop already validated, so the rhythm is fit by construction. Two failure points were confirmed absorbable: the calendar visibly trims over the Dec/Jan dip (engagement drops, so no blog and no socials are pushed rather than pretending the rhythm holds), and in the peak week that carries an anchor article and its three social posts, the social differentiation flexes first so the article stays protected — the articles-protected / differentiation-flexes ordering from repurposing-engine and production-workflow, applied at the calendar level.

Two decisions rest on judgment rather than evidence and are tagged as cycle-one assumptions for the first quarterly review: that gating the blog section's live status on at least two articles plus the overview is the right threshold to avoid the empty-section negative-value problem, and that a one-week bedding-in is enough to warm the new social accounts so launch posts land rather than broadcasting into a void. With this session Content System is complete (4 of 4), and the calendar's launch-displacement window and phased rhythm are the concrete inputs the campaigns category (the launch campaign-plan) and the measurement category (reporting-rhythm consuming the calendar and logs) read next.

---

```yaml
questions-deployed:
  - id: standing-pillar-channel-mix
    lens: pillar-and-channel-mix
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Four channel lanes (blog + Bluesky + Mastodon + LinkedIn), single pillar constant so the calendar is organised by channel not pillar; docs, in-product, and email are off-calendar (static/event-triggered, not rhythm'd)."
  - id: minimum-to-schedule-a-piece
    lens: frontmatter-discipline
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Practical minimum = title/publish/channel/status; pillar auto-defaulted (single pillar), race-stage set only when obvious, post-class inferred from derivative-of + race-stage rather than a new field. absent-pillar-or-channel not deployed — fresh cycle-one calendar has no drift history to probe."
  - id: generated-view-trust-check
    lens: generated-views-only
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Obsidian vault rooted at .context/marketing/subjects/wp-component-editor, Dataview over calendar/pieces/ frontmatter as the generated view; .md files are the single source of truth, grid is a pure visual layer, no second hand-kept copy."
  - id: burst-and-derivative-slotting
    lens: campaign-and-derivative-slotting
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Overlapping probe->article->derivative template accepted (probe for N+1 while driving out N). Blog section built-but-toggled-off, gated live on >=2 articles + overview so it never launches empty; launch displaces baseline via a phased start."
  - id: rhythm-matches-channel-commitments
    lens: publishing-rhythm-check
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Committed cadences are a steady-state rhythm reached ~3 weeks post-launch, not day-one. Phased timeline: wk1 bedding-in (no posts), wk2 launch+posts, wk3 more launch posts, ~wk5 blogs begin and steady cycle starts."
  - id: weekly-total-against-envelope
    lens: publishing-rhythm-check
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "A typical steady week (3 social + engagement + ~third-to-half a blog) fits the ~7h/week envelope by construction. Dec/Jan dip trims blog+social; peak week (anchor + 3 socials) flexes differentiation first, article protected."
lenses-touched:
  - pillar-and-channel-mix
  - frontmatter-discipline
  - generated-views-only
  - campaign-and-derivative-slotting
  - publishing-rhythm-check
assumption-tags:
  - decision: "Gating the blog section's live status on at least two articles plus the overview (rather than launching it with the first article or empty) is the right threshold to avoid the empty-section negative-value problem."
    basis: assumption
    revisit: first-quarterly
  - decision: "A one-week bedding-in (following and engaging, no posting) is enough to warm the new social accounts so launch posts land rather than broadcasting into a void."
    basis: assumption
    revisit: first-quarterly
provenance-citations:
  - brand-artefact: "messaging-hierarchy-v1.md"
session-retrospective-notes: "Closes Content System (4 of 4). Calendar is four channel lanes with a single constant pillar; docs/in-product/email are off-calendar. Frontmatter kept minimal (title/publish/channel/status), post-class inferred not fielded. Generated view = Obsidian Dataview over calendar/pieces/ with the vault rooted at the subject dir; .md files are the single source of truth. Blog section is built-but-toggled-off and gated live on >=2 articles + overview (empty-surface-negative-value logic from tactical-mandate applied to the blog). Phased launch: wk1 bedding-in, wk2 launch, wk3 launch posts, ~wk5 blogs + steady cycle. Dec/Jan trims; peak-week differentiation flexes, article protected. Forward: the campaigns category (launch campaign-plan) reads the displacement window; measurement (reporting-rhythm) consumes the calendar + logs. The mixed-post-class model from production-workflow is now slotted into the calendar's probe->article->derivative overlap template."
re-entry-markers: null
```
