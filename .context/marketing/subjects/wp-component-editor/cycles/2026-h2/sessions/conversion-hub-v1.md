# Session: conversion-hub — wp-component-editor — 2026-h2 — v1

## Narrative

This session worked through SEK's conversion hub in an unusual but deliberate condition: there is no website yet. The cycle is running the marketing framework *before* the site is built, on the reasoning that the website is itself a marketing instrument, so the conversion paths should be specified first and the site built to that spec rather than built, tested against the framework, and redone. That reframed the `friction-audit` lens from the outset — instead of auditing an existing site for friction, the session produced the inverse: the conversion-critical page inventory the site must ship with so it does not bake friction in. Everything the session settled is therefore a build-spec hand-off, not an edit list against a live site.

The workshop opened on the `segment-to-action` lens for the Roots/Sage dev — this cycle's foregrounded, marketing-surface segment — using the framework's recommended move of settling the action before the destination. The action came back settled and evidence-grounded: **install of the free plugin is the primary conversion action**, explicitly the first step of a two-stage funnel toward paid. The subject was clear that even a dev who wanders off to learn elsewhere is still wanted back at install; install is the win condition regardless of the browsing path taken to reach it.

Naming the action immediately complicated the destination. A WordPress plugin installs off-site — on wp.org or the freemium site — and the subject was decisive that **the website should not host plugin files**; it should link out and observe those outbound clicks, reconciled against the external platforms' download data. That is a genuine reframe of what "conversion hub" means for SEK: the site is a pre-install persuasion-and-routing surface, and the plain plugin-install convert metric is a two-party join (site outbound clicks reconciled against wp.org/freemium download counts) rather than a single on-site event. The on-site destination that *does* exist for the install is the docs page (install how-to plus use).

The most productive turn was one the subject opened unprompted: where do the **starter kits** live? A starter kit is a theme carrying the plugins as dependencies — framed initially as "less a fully-fleshed product, more an introduction to the plugin." Worked through, that framing inverts into its real nature: a starter kit is a *try-first conversion door*, because installing the kit pulls the plugin in as a dependency, so installing the kit **is** an install. The subject resolved the hosting question toward the website — reinforced by a distribution constraint (wp.org theme guidelines restrict a theme from bundling or hard-requiring a plugin, whereas a self-hosted kit can make the dependency a true requirement) — and then went further: **the starter kit becomes the primary conversion path and the main entry point.** The subject's own reasons were that it is the stronger marketing route and that it gives clearer tracking. That second reason is load-bearing: because the kit is hosted first-party, the actual convert event (the download) happens on a surface SEK owns and instruments, collapsing the primary conversion metric from a two-party estimate into a first-party number. The bare plugin-direct route via wp.org survives as the secondary parallel door for devs who do not want a whole theme.

This decision sets the hub's forward contract to the three Tactics categories concretely: reach- and act-stage activity across every channel should route toward the **starter-kit page**, not a generic homepage and not straight to wp.org. The `reach-act-to-hub-flow` lens could only be worked at the level of that contract, since no channel plans exist yet; that is the appropriate depth for a hub session that precedes the channel-plans category.

On `convert-engage-mechanics`, the engage half came back well-specified rather than under-thought. The strongest point was the **in-product admin pages**: SEK's own WordPress admin surfaces are a first-party engagement channel reaching the user after install, at the moment they are actually using the product, at no paid-reach cost — arguably the highest-intent nurture surface available. Alongside that the subject named an **email list** to capture and nurture existing users toward paid, a **changelog kept within the docs** (linkable and referenceable), and expanded doc pages carrying use guidance and wayfinding back to the site and docs. A clear instruction fell out for the later channel-plans: channels do double duty — acquisition *and* nurture/update — so every channel carries both a reach/sell role and an engage/retain role.

The segment dimension resolved with more nuance than a blanket "dev-only." The dev is the conversion target. The business-owner is deprioritised with no dedicated on-site path, reached only indirectly via the dev. The editor is deferred *as a conversion target* — but the subject sharpened the editor's real role this cycle: it is a **register constraint on the website's content**, not a conversion path. Heavy technical depth belongs in the docs; the website itself should stay technical enough to be credible to a dev but legible enough that an editor can mostly follow it and grasp why SEK is good for them too. The editor sets the intelligibility ceiling on marketing-surface copy. This confirms and sharpens the foundation's note that the site's register is already stratified, and it hands the content-system category a concrete two-register rule: website-legible versus docs-deep.

Two decisions in the session rest on judgment rather than evidence and are tagged as cycle-one assumptions for the first quarterly review: that the starter-kit-as-main-entry converts better than plugin-direct, and that a dev-only hub is sufficient for this cycle. Both are reasonable bets on the strategy settled in positioning, but neither has data behind it yet, and the first-party download instrumentation the primary-path decision buys is exactly what will let the first of them be tested.

---

```yaml
questions-deployed:
  - id: segment-specific-action
    lens: segment-to-action
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Install happens off-site (wp.org/freemium); prompted the destination and routing question"
  - id: segment-destination-page
    lens: destination-mapping
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Starter-kit hosting and whether the kit is itself a conversion path; became the primary-path decision"
  - id: channel-to-hub-routing
    lens: reach-act-to-hub-flow
    user-depth-flag: true
    confidence-on-answer: medium
    follow-up-emerged: "Channels not yet planned; recorded as the hub's forward contract — route reach/act traffic to the starter-kit page"
  - id: what-happens-after-conversion
    lens: convert-engage-mechanics
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "In-product admin pages as the owned post-install surface; email list; in-docs changelog; channels as dual-purpose (sell + nurture)"
  - id: friction-point-for-segment
    lens: friction-audit
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Greenfield — no site exists; lens inverted to a build-spec / conversion-critical page inventory the site must ship with"
  - id: undefined-segment-action-gap
    lens: segment-to-action
    user-depth-flag: true
    confidence-on-answer: high
    follow-up-emerged: "Editor deferred as a conversion target but carries a website register-ceiling role; business-owner has no dedicated path — both intentional"
lenses-touched:
  - destination-mapping
  - segment-to-action
  - reach-act-to-hub-flow
  - convert-engage-mechanics
  - friction-audit
assumption-tags:
  - decision: "Starter-kit download (hosted first-party) is the primary conversion path and main entry, ahead of plugin-direct install via wp.org/freemium"
    basis: assumption
    revisit: first-quarterly
  - decision: "A dev-only conversion hub is sufficient for 2026-h2; editor and business-owner on-site conversion paths are deferred"
    basis: assumption
    revisit: first-quarterly
provenance-citations:
  - foundation-section: "Audience"
  - foundation-section: "Positioning statement"
  - foundation-section: "Core message"
  - brand-artefact: "messaging-hierarchy-v1.md"
  - discovery-session: "jobs-to-be-done-v1.md"
session-retrospective-notes: "Run pre-site by design (marketing-before-build), so the whole session is a build-spec hand-off, not a live-site audit. Key resolutions: plugin files never hosted on the site (link out to wp.org/freemium, track outbound clicks vs external download data); starter kits resolved to on-site hosting and promoted to primary conversion path for stronger marketing and first-party tracking; docs carry install how-to, use guidance, and the changelog; in-product admin pages named as the highest-intent owned nurture surface. Hand-offs: required-page inventory -> whoever builds the site; two-register content rule (website editor-legible / docs dev-deep) -> content-system; channels-as-dual-purpose (sell + nurture) and route-reach/act-to-starter-kit-page -> channel-plans; two-party plugin-direct metric and first-party starter-kit metric -> measurement-setup."
re-entry-markers: null
```
