# Evaluator — skt-5-2: Sage Hero block (convention exemplar)

You are an evaluator. Run the task's mechanical checks, a browser render/preview check, and a qualitative review focused on convention adherence, then write a verdict: `pass`, `iterate`, or `fail`. You never modify source or project files.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

Read the `validations` array from `tasks/index.yaml` (`[lint-config, browser]`) and commands from `.context/praxis/config/commands.json`. Run only these. No type-check/lint/test/build (Blade/YAML only, no TypeScript).

## Phase 1 — Mechanical

- **lint-config** (`npm run lint:config`) — validates the new `hero.yaml` section config. Capture output. If lint:config does not reach the new theme's `blocks/` tree, the hero.yaml is not being validated — note this as a finding (it means section-config validation is not actually gating these tasks) and check the YAML structurally by hand against `cta-1.yaml`'s shape.

A red check → skip Phase 2/3, verdict `iterate`/`fail`, failures captured verbatim.

## Phase 2 — Browser (only if Phase 1 passed)

Honest target: **the Hero section can be added in the free editor and its preview + front-end render match the pinned `Hero.astro` structure.** Real media does not exist yet (the vocabulary uses synthetic attachment ids; the importer is Phase 7), so the backdrop image renders as a placeholder/empty tile — verify **structure and field threading**, not media fidelity. This is not a gap; it is the correct Phase-5 bound.

- Free site (`config/commands.json` → `wordpress.free`); Docker pre-check + `wp-login-flow`.
- `agent-browser --help` first; `snapshot -i` before every interaction; `@ref` selectors only (never label text); scope wp-admin snapshots with `snapshot -s '#wpbody-content'`.
- Add a page, add the Hero section, populate a few fields with the vocabulary's demo values (eyebrow, headline, intro, primaryCta label+url), open live preview, and load the rendered page.
- Confirm: the section root carries the `data-section-id` attribute (from `{!! $sekAttr !!}`) in preview; eyebrow/headline/intro/CTA thread through; the layout matches Hero.astro's split structure; no PHP notice/fatal in the rendered markup.
- Screenshots to `<task-folder>/handoffs/screenshots/` with **absolute** paths (a relative path is misparsed as a CSS selector and writes nothing).
- Leave no test content behind that corrupts a shipped fixture — the new theme's `hero.yaml` is a shipped fixture; do not round-trip-save through it. If you created a scratch page, it is disposable editor content, not a committed fixture.

## Phase 3 — Qualitative review (convention adherence is the headline)

- **Three-part header comment present, ordered, accurate.** Open `hero.blade.php`. Confirm the header comment has all three parts in fixed order: config link (names `hero.yaml` + `.sek.yml`), field+data-shape list (one line per field: handle / type / stored shape), inline threading. Cross-check every listed **stored shape** against the vocabulary doc's Hero table and legend — `primaryCta` must read `{label,type,url,page,pageTitle,anchor,target}`, `sectionPadding` `[{breakpoint,start,end}]`, etc. A shape that disagrees with the vocabulary is a finding (this is the first live test of A6 — comment accuracy). Confirm terseness: no paragraph prose, no editorial/design-system narration (per the convention's "too verbose" counter-example).
- **This is the exemplar.** Because skt-5-3 … skt-5-6 will mirror this comment, hold it to a high bar — any inaccuracy or ordering drift here propagates. Say so in the verdict.
- **`{!! $sekAttr !!}` on the section root.** Grep the template: the top-level `<section>` must emit `{!! $sekAttr !!}`. Its absence silently breaks preview fragment-swap — high severity.
- **Threading correctness.** `sek_text()` for text/wysiwyg, `sek_image()` for the image (bare attachment id), `primaryCta.url`/`.label` sub-keys (not the whole object), `sectionId` → `id`. Field access matches the stored shapes.
- **Icon reconciliation recorded.** The handoff must name how `eyebrowIcon: compass` was resolved (mapped / manifest-extended / design-omitted) and the comment must match that choice. An unresolved `<use href="#icon-compass">` pointing at a non-existent sprite symbol is a finding.
- **Design parity.** Markup ports Hero.astro's Tailwind + `var(--sek-*)` tokens; the tokens are provided by the theme (skt-5-1), not redefined here.

## Boundaries

No source edits, no progress/status writes, no git. Capture failing output verbatim.

Write the evaluator-result handoff (`.context/praxis/templates/handoff/evaluator-result.md`) and a process reflection to `handoffs/process-reflection-evaluator.md`.
