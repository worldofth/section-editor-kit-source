# Task Creation Result — ms-3-3

## Task overview

- **ID**: ms-3-3
- **Title**: Build Article route + hide article surfaces (single flag) + thread all external URLs through config
- **Phase**: 3 (page assembly + routing), last implementation task
- **What it accomplishes**: Three deliverables. (1) Builds the Article route (`src/pages/article.astro`) from `article/variant-c` under `BaseLayout`, hardened but unlinked and `noindex`ed while pre-launch. (2) Authors a single `SHOW_ARTICLES` constant in `src/config/` gating the Home `ArticlesTeaser` (and any genuine how-it-works article links) plus the article route's indexability — one toggle the later content spec flips. (3) Threads every external URL (nav, footer, CTAs, outbound doors) through `src/config/urls.ts` so zero external hosts are hardcoded outside `config/`.

## Template catalogue patterns referenced

- **Base**: `templates/base/standard-pipeline.yaml`.
- **Generator**: `templates/generator/general.md`, Mode-B self-contained-astro shape, PLUS the "Cross-cutting capability/constant changes" discipline (grep-first, decide-each-site, apply-in-one-pass) applied to the URL threading. Predecessor Output states that this task EDITS ms-3-1/ms-3-2's landed pages and elements, and directs runtime verification of the spec's "how-it-works article links" assumption against the live pages.
- **Evaluator**: `templates/evaluator/prompt.md`, Isolated Sub-Package profile (marketing-type-check + marketing-test + marketing-build) plus a must-be-zero hardcoded-host sweep over `src/` AND `dist/`, a single-flag audit, and a browser confirmation that article surfaces are absent + the article route is noindexed + threaded CTAs carry real destinations.
- **Documentation**: `templates/documentation/deviation.md`.

## Validations rationale

`[marketing-type-check, marketing-test, marketing-build, browser]`. All confirmed in `config/commands.json`. `marketing-type-check` carries extra weight here (new typed `features.ts` config module + additive `href` props on `Button`/`ContentCard` + rewired typed imports — `astro check` catches prop/import type errors `astro build` misses). `marketing-test` scans the new article page, the edited pages, and the edited elements. `marketing-build` validates compilation + that threading reaches `dist/`. `browser` confirms the article-surface absence, the article `noindex`, and live threaded destinations. Expands the create-tasks index default (`[marketing-build, browser]`), human-confirmed, to hold the voice gate green and catch the type surface this task introduces.

## Prompt design choices

- **Single-flag contract made auditable**: the prompt forbids more than one visibility flag or scattered hide-comments, ties the article route's `noindex` to `!SHOW_ARTICLES` so one flip both reveals the teaser and un-noindexes the article, and the evaluator reasons through the code that no second edit is required. This directly serves the plan gotcha ("the article-hide mechanism must be a single toggle the content spec flips, not scattered comments").
- **Assumption verification over plan-literalism**: the playground `how-it-works/variant-c` source contains no article references, contradicting the spec's "How-it-works article links" surface. The prompt directs the generator to verify against the landed pages and gate only what genuinely exists, recording the reality (spec-assumption-verification in spirit) rather than fabricating a surface to hide.
- **href surface made threadable idiomatically**: the threading is not a point-fix — `Button`/`ContentCard` hardcode `<a href="#">` with no prop (a dropped static-subset artefact), while `ArrowLink` is already prop-driven. The prompt has the generator add an optional `href` prop to Button/ContentCard mirroring ArrowLink (defaults preserved so existing callers stay byte-identical), then thread via the grep-first cross-cutting discipline with a recorded decision table the evaluator checks.
- **Must-be-zero over both trees**: the acceptance bar is zero hardcoded product hosts in `src/` outside `config/` AND confirmation the placeholder hosts in `dist/` trace to `urls.ts` — so threading is verified live in the built output, not just in source.

## Concerns and risks

- **Highest-adaptation task of the phase**: touches many files (new route, new config module, element prop additions, edits across four landed pages). The deviation variant + decision-table handoff keep the scope legible; the single-flag audit + must-be-zero sweep are the hard acceptance bars.
- **Spec/reality gap on how-it-works article links**: surfaced at authoring; the prompt routes it to runtime verification. If the generator finds links that ARE there (e.g. added by ms-3-2's page-owned parts), it gates them; if not, it records the absence. Either way the Phase-3 review's Appendix B (article-hide + URL threading) confirms it.
- **Element prop additions ripple**: adding `href` to `Button`/`ContentCard` touches shared elements every page composes; defaults must keep no-arg callers byte-identical. type-check + the browser CTA spot-check guard this.
- **`spec-assumption-verification` fit**: handled via the prescribed lessons below (this task now carries it in its `lessons` array).

## Lessons prescribed

`[spec-assumption-verification, handoff-runtime-read, enumerate-then-reconcile-for-completeness-contracts, test-failures-never-out-of-scope]` — added at the Phase-3 authoring review (the same four ms-2-5 carried). Each maps onto a discipline the prompt already embeds and now names: `spec-assumption-verification` (weight 3) for the how-it-works article-links reconciliation against the landed pages; `handoff-runtime-read` (weight 5) because this task edits ms-3-1/ms-3-2's landed pages and must re-locate edit sites by structural marker over the live files; `enumerate-then-reconcile-for-completeness-contracts` (weight 3) for the grep-first, decide-each-site, must-be-zero URL-threading sweep (a completeness contract, not a sample); `test-failures-never-out-of-scope` (weight 5) for the always-on voice gate. Supersedes the "lessons array empty / candidate for the review to promote" framing above.

## Authoring-review fixes applied (Phase-3 REQUEST_CHANGES)

- **Related-articles card `href` clarified** (generator Deliverable 1): the Article template's related-articles `ContentCard` row has no destination pre-launch, so its `href` stays at `ContentCard`'s `'#'` default (NOT threaded through `urls.ts` — it points at future in-site articles, not an external host), recorded in the handoff as the one deliberate remaining `#` and exempt from Deliverable 3's external-host must-be-zero bar. Removes a generator guess that collided with the "no un-threaded `#`" acceptance clause.
- **Evaluator unlinked-article grep self-scoped** (evaluator qualitative review): the "no other page links `/article`" sweep now carries `-g '!**/article.astro'` so the article page's own self-references cannot read as false positives; the residual-`#` check is re-scoped to external destinations plus the named related-articles-cards exemption.
