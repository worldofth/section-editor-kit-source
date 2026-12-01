# Task Creation Result — ds-5-1

## Task Overview

ds-5-1 authors the **Getting Started** and **Core Concepts** documentation for the SEK
docs site (Phase 5, "the shared ground" that both the dev and editor tracks fork from
after Core Concepts), and validates the "your first section" walkthrough **live** against
the free showcase (`free.sek.dev.tom-hopkins.com` / `starterkit-classic`). Eight MDX pages
are authored over ds-2-1's stubs in place: `getting-started/{install,
your-first-section}.mdx` and six `core-concepts/*.mdx`. The walkthrough is reproduced via
agent-browser (author a throwaway section → confirm it appears in the add-section picker →
renders → hand-revert the fixture). It is the phase that reality-tests AVL row A4
(getting-started reproduces against `starterkit-classic` with no hidden prerequisites) and
carries acceptance criterion "the getting-started walkthrough has been reproduced live
against a showcase theme."

## Template Catalogue Patterns Referenced

- **Generator: `generator/general.md`, adapted** as a content-authoring-with-live-validation
  brief. Chosen over `generator/markdown-content-authoring.md` deliberately: that template
  premises "no build step, nothing to run" and carries a portability/anti-grep contract for
  framework trees shipped across projects — neither applies (this deliverable has a real
  `docs-build` gate AND a live agent-browser walkthrough, and docs-site content is
  project-specific, not portable). `general.md` already embeds the disciplines this task
  needs: the MDX-comment-inside-a-comment hazard (from ds-3-2), build-before-browser, and
  verify-framework-specifics-against-installed-source.
- **Evaluator: `evaluator/prompt.md` combined with `evaluator/prompt-markdown-with-browser-roadtest.md`.**
  The standard evaluator is the backbone for the genuine `docs-build` mechanical re-run
  (`cd docs-site && npm run build` — runnable in a dispatched subagent). The browser leg
  borrows that variant's "VERIFY, do not re-run" Phase Br discipline because the walkthrough
  is a generator-recorded road-test a dispatched evaluator cannot re-run (agent-browser
  auto-deny). The roadtest variant was not used as the base because its precondition is
  `validations == [browser]` only and it routes build-carrying tasks to the standard
  evaluator. Added an independent fixture-reversion phase (Phase FI) for the weight-5
  fixture-isolation lesson.
- **Documentation: `documentation/deviation.md`.** A first live walkthrough predictably
  surfaces environment friction and possible deferrals, and this phase closes AVL A4 — the
  deviation variant's deviation-recording + AVL-audit flow fits (mirrors ds-4-2's
  first-capture-pass reasoning).

Template approach: **combining** (general.md backbone + roadtest Phase Br) + **adapting**.

## Validations Rationale

`validations: [docs-build, browser]` (already set in the tasks index; confirmed correct).

- `docs-build` → `cd docs-site && npm run build` (confirmed present in `commands.json`).
  The new MDX pages must build; Starlight content-collection frontmatter validation runs
  in the build, so this gate catches malformed frontmatter and the MDX-comment hazard. The
  evaluator RE-RUNS it.
- `browser` — a `tasks/index.yaml` convention (not a `commands.json` token), realised as
  the generator-recorded agent-browser walkthrough the evaluator VERIFIES. It is the
  spec's Testing-Strategy requirement that the getting-started walkthrough reproduce live.
- `type-check`/`lint`/`test`/`build`/`php-test` are excluded (not applicable to an MDX
  content deliverable with no source surface); the evaluator marks them not-applicable
  with a rationale rather than silently dropping them.

## Prompt Design Choices

- **EXECUTION MODEL enforced structurally**: the generator step in `index.yaml` carries a
  `# MAIN-THREAD EXECUTION` comment block (ds-4-2 convention) so work-next runs it inline
  and drives agent-browser directly — a dispatched subagent auto-denies agent-browser and
  would void the walkthrough leg at the first navigate/screenshot call.
- **One static context file** (`generator/walkthrough-environment.md`) consolidates the
  free-showcase URLs + login flow, docker bring-up, the demo-seed admin button (no WP-CLI
  wrapper), the worked `hero.yaml`/`hero.php` exemplar, the exact `main.yaml`
  registration site (`page_tabs.content_tab.content`), the `.sek.yml` opt-in, the
  agent-browser capture discipline, and the hard fixture-revert procedure — genuine signal
  assembled from four scattered sources (commands.json, plan §Phase 5, the theme files,
  the agent-browser reference).
- **Author-in-place discipline**: the generator preserves ds-2-1's `title`(quoted)+`description`
  frontmatter convention, does not add sidebar/order/template keys, does not re-slug, and
  does not touch `astro.config.mjs` (it owns sidebar order) — a re-slug would orphan the
  sidebar entry.
- **Two lessons embedded as hard rules, not copied verbatim**:
  `fixture-isolation-for-round-trip-tests` (weight 5, browser-path clause) → the throwaway
  section is authored under a clearly-throwaway handle (`docs-demo`) and hand-reverted via
  Read+Edit with a `git status --porcelain` proof (git-checkout expected to be denied);
  `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4) → the
  walkthrough is an agent-browser job and NO Playwright spec is authored in the task.
- **Path-reference preflight**: all worked-source paths (`starterkit-classic/blocks/hero.{yaml,php}`,
  `config/post-types/main.yaml`, `.sek.yml`) were verified present via `git ls-files` at
  authoring time; the ds-2-1 stub slugs were verified on disk.

## Predecessor Alignment

ds-2-1 (the only dependency) passed on iteration 1 with zero deviations. Its getting-started
and core-concepts stubs exist at the expected slugs with the two-key frontmatter
convention and are untouched by later tasks (disk has drifted past ds-2-1 via
ds-2-2/ds-3-x, which added `premium-badge-demo.mdx` and `reference/field-types/`, but not
in Phase 5's surface). No predecessor deviations feed into ds-5-1's prompt.

## Concerns and Risks

- **First live-walkthrough friction**: the free stack bring-up + `make permalinks` + demo
  seeding is a first-time end-to-end exercise for Phase 5; environment friction is expected
  and is why the documentation step uses the deviation variant. The `capture-environment`
  lessons from ds-4-2 (absolute screenshot paths; `--full` not `--full-page`) are carried
  into the staged context to pre-empt the known silent-failure traps.
- **Fixture corruption is the load-bearing risk**: the walkthrough writes to the committed
  `starterkit-classic` fixture. The generator prompt makes the hand-revert a hard rule and
  the evaluator's Phase FI independently confirms `git status` is clean — a lingering edit
  is Critical. This is the single most important gate on the task.
- **Premium tier-label discipline** in `core-concepts/global-sections.mdx`: the spec
  forbids any build/flag/gating exposition; the evaluator's Phase 3 flags a leak as High.
- **Thin automated coverage**: the content itself has no unit tests — quality rests on the
  docs-build gate + the evaluator's qualitative accuracy review against README and the
  worked theme files + the live walkthrough. This is inherent to a content phase (spec
  §Testing Strategy: "content phases carry a lightweight editorial/consistency check").
