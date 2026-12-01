# Generator Result 1: ms-final (marketing-site spec closure)

## What was implemented

I retired the `marketing-site` spec from the active index and recorded it in the completed index, with no other changes. The completion date came from `date +%F` at run time and read 2026-10-02. Before editing, I read `spec.md` (Acceptance Criteria and AVL), `reviews/full-spec-review.md` (executive summary, AC closure matrix, gate table in Appendix G, deviation-budget analysis), `follow-up.md`, `tasks/index.yaml` (`meta.deviation_tracking`), and the ms-review-full `human-decision-result-1.md`, `review-fix-result-1.md` and `documentation-result-1.md` handoffs. Every figure in the summary comes from those artefacts. The review's verdict was REQUEST_CHANGES, the human chose fix all, and review-fix remediated every finding. The summary therefore states that sequence and not a bare APPROVE. A5 resolved as closed-with-deferral, which is how `spec.md` reads at HEAD, and `follow-up.md` exists, so the summary names it. Closure registered the impressum placeholder as launch-gating, and the summary says so. The spec folder was not moved.

## Files changed

- `/data/projects/wp-component-editor/.context/praxis/specs/active.yaml`: removed the whole `marketing-site` entry and its trailing blank line. The header comment is intact, and `specs:` is followed directly by `plugin-directory-submission`. `git diff --numstat` reads 0 insertions and 15 deletions, so the diff is a pure deletion and the surviving entry is byte-identical. A `yaml.safe_load` parse yields `['plugin-directory-submission']`.
- `/data/projects/wp-component-editor/.context/praxis/specs/completed.yaml`: appended the `marketing-site` entry after `rest-security-hardening`, separated by one blank line (83 insertions, 0 deletions). A `yaml.safe_load` parse shows the keys in order `name`, `path`, `status`, `completed`, `summary`. The new lines contain no em dash.

No other file was edited. The nested `docs-site/` and `marketing-site/` repos, source, tests and the spec's `tasks/index.yaml` were not touched. I ran no git command that changes state. `git status --short` in the monorepo shows only the two files above.

## Completed-index entry appended (quoted in full)

```yaml
- name: marketing-site
  path: .context/praxis/specs/marketing-site
  status: completed
  completed: 2026-10-02
  summary: >-
    Eight-phase (plus a 999 closure phase) translation, not a port, of the playground's
    deliberately constrained static-subset website design into a standalone, deploy-ready
    Astro 7 brochureware site at ./marketing-site, mirroring docs-site's project shape
    (own package.json, strict tsconfig, Vitest node env, own nested git repo). The
    playground was treated as a disposable source pulled from once and left untouched.
    The site captures no emails, has no forms and needs no server runtime; its one
    conversion is the first-party starter-kit ZIP, and it links out for everything else.

    Phase 1 built the self-contained skeleton: the design tokens internalized as a copied
    tokens.generated.css, a Tailwind v4 global layer, Bitter and Manrope self-hosted
    through the Astro Fonts API (zero Google requests in the built output), a BaseLayout
    owning the SEO head with canonical and OG URLs derived from Astro.site, the urls.ts
    single external-URL surface, and the inherited smoke and em-dash gate widened to the
    full brand banned-word list with an allowlist. Phase 2 lifted and hardened the
    components: one shared native dialog lightbox replacing both checkbox hacks, a mobile
    nav with server-rendered aria-current active-route state, astro:assets screenshots, an
    external icon sprite, and per-component reduced-motion in place of the playground's
    determinism.css. Phase 3 assembled four live routes (Home, Starter kit, How it works,
    Compare) plus the Article route, with every article-referencing surface built but
    hidden behind the single SHOW_ARTICLES flag. Phase 4 was the brand editorial pass
    (concern-unification lead, parallel-doors CTAs, sentence case, no manufactured social
    proof). Phase 5 added the Privacy Notice and Terms/Legal notice pages and the footer
    identity line, with the kit licensed MIT and the GPL plugin distinction stated.
    Phase 6 shipped the lean two-theme starter-kit ZIP: a git-ls-files-driven,
    byte-deterministic packaging script with Sage pre-built, a kit README carrying the
    manual wp.org plugin prerequisite, and both themes activated and verified in the
    docker WP install. Phase 7 added inert cookieless PostHog hooks that no-op without a
    key, hand-made OG images, a sitemap, a robots endpoint and netlify.toml. Phase 8
    internalized docs-site's token and field-reference schema reads, then extracted
    docs-site and marketing-site into independent nested git repos gitignored by the
    monorepo, each proven to install and build from a fresh clone.

    The spec's explicit deferrals are recorded as deferrals, not failures. Live PostHog,
    Cloudflare, Netlify, DNS and domain wiring, plus remotes for the two nested repos, are
    owed to a live-wiring follow-up spec, because account provisioning is a human
    decision and the site was built so that follow-up is plumbing. The starter kit is
    knowingly non-functional until the SEK plugin is listed on wp.org, which is the
    plugin-directory-submission spec (AVL A6, accepted at authoring), and the kit
    README's placeholder wp.org URL swap is carried there. The launch article is deferred
    to a later content spec behind SHOW_ARTICLES. The full deferral record is
    follow-up.md in the spec folder. It registers the impressum identity (a placeholder
    contact, with no registered legal name or postal address yet) as launch-gating, and
    the Privacy Notice's dashboard-only claims (EU region, IP capture off, retention) as
    to be confirmed against live processor settings.

    The Assumption Validation Log closed with A1 through A4 and A6 Confirmed and A5
    closed-with-deferral. A1 (pre-built Sage renders on activation) and A2 (Fonts API
    self-hosts cleanly) were confirmed in Phases 6 and 1, A3 (the widened banned-word
    gate does not over-trigger) in Phase 3, and A4 (copy-by-copy token internalization)
    at the Phase 8 review with silent copy drift accepted as a known limitation and the
    refresh procedure documented. A5 (cookieless PostHog stores nothing on-device) reads
    Confirmed on the code side, with the live-key re-verification closed-with-deferral
    to follow-up.md. meta.deviation_tracking records 19 budget-counted deviations across
    nine tasks against the plan's expectation of 6 to 8 over 21 implementation tasks;
    the full-spec review reconciled that overrun as a counting-rule artefact (11
    pre-approved, 5 mechanical voice-gate fixes, 3 genuine discoveries, or 5 genuine
    once two uncounted ones are added, inside the band), and calibrated the deviation
    template so pre-approved items no longer count.

    The full-spec review (ms-review-full) returned REQUEST_CHANGES, and the human chose
    to fix all findings. Its one High finding was an unmet acceptance criterion: three
    shared elements (Card, ArrowLink, ContentCard) kept a 250ms hover translation under
    prefers-reduced-motion, which phase 2's source-parity check had missed. Review-fix
    gated them, extended the same gating to the ProductShowcase and home-hero shadow
    cross-fades, and re-probed the rendered result as zero-duration under reduced motion.
    It also made the SHOW_ARTICLES flag govern the sitemap filter, collapsed the maker
    contact literal into one identity.ts export consumed by Footer, Terms and Privacy,
    flipped A5 to its terminal state, wrote follow-up.md, flipped superseded
    coordination notes, and fixed several stale comments. Closure gates were green at
    HEAD: both nested repos built, type-checked and tested from fresh clones
    (marketing-site 7 pages and 53 of 53 tests; docs-site 32 pages and 99 of 99 tests
    with field-reference 43 of 43), the three internalized copies were diff-empty
    against their sources, the ZIP contract held (163 entries, lean, byte-identical
    across the committed, built and HEAD copies), the site/ tree was untouched across the
    spec, and the root type-check, lint, test (2123 of 2123) and build all passed. Spec
    folder retained at .context/praxis/specs/marketing-site (in-place, per the current
    completed-spec convention; no archive move performed).
```

## Confirmations

`marketing-site` is gone from `active.yaml`. `plugin-directory-submission` survives unchanged, which the pure-deletion diff proves. The spec folder `.context/praxis/specs/marketing-site/` was left in place, and the entry's `path` is the in-place value with no trailing slash and no `archive/` segment. The key order, two-space indentation and `>-` block scalar match the sibling entries.

## Figures described qualitatively

The summary uses no unsourced figures. Three items were deliberately qualitative or reconciled:

- **Number of progress sessions and tests per phase.** I did not state them. The artefacts give totals only for closure gates, which the summary cites as the review recorded them.
- **Deviation count.** I took 19 budget-counted deviations from `meta.deviation_tracking.current_count`. The plan's "6 to 8" and the review's reconciled reading (11 pre-approved, 5 mechanical, 3 genuine, 5 genuine once two uncounted ones are added) are from `full-spec-review.md` Section 3. I did not recompute them.
- **Page and test counts at HEAD.** Marketing-site 7 pages and 53/53 tests, docs-site 32 pages and 99/99 with field-reference 43/43, ZIP 163 entries and root test 2123/2123 are all quoted from the review's Appendix G gate table.

## Deviations

None.

## Lessons applied

`handoff-runtime-read`: I read the ms-review-full handoffs at run time, and they were authoritative over the prompt. They confirmed that `follow-up.md` exists, that A5 closed with a deferral, and that the human chose fix all. `test-failures-never-out-of-scope`: no code gate applies to a YAML-only task, so I verified with YAML parses and the diff shape. `agent-git-discipline`: no commit, add or move was run.
