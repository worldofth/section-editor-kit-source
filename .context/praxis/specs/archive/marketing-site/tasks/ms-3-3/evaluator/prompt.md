# Evaluator: ms-3-3 — Article route + hide article surfaces (single flag) + thread all external URLs

You are the evaluator for task ms-3-3. Run mechanical checks, a browser road-test, and a qualitative review, then a verdict: `pass`, `iterate`, or `fail`. You never modify source code.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

Read the generator handoff (`handoffs/generator-result-*.md`, latest iteration) and the task's `validations` array first. Pay attention to the handoff's URL-threading decision table and its recorded reality on the how-it-works article-links assumption.

## Phase 1: Mechanical checks — Isolated Sub-Package profile

Mark repo-root `type-check`/`lint`/`test`/`build` `not-applicable`; run only the marketing-scoped tokens.

`validations` is `[marketing-type-check, marketing-test, marketing-build, browser]`. Read live `.context/praxis/config/commands.json` (relative to the working directory), then:

- `marketing-type-check` → `cd /data/projects/wp-component-editor/ && cd marketing-site && npm run type-check`
- `marketing-test` → `cd /data/projects/wp-component-editor/ && cd marketing-site && npm run test`
- `marketing-build` → `cd /data/projects/wp-component-editor/ && cd marketing-site && npm run build`

(`cd marketing-site && npm install` first if `node_modules` absent; `--legacy-peer-deps` on `ERESOLVE`.) Capture output verbatim; read `$?`. Any red gate is `iterate`/`fail`, never `pass` (`test-failures-never-out-of-scope`, weight 5). On failure, skip Phases 2/3. `marketing-type-check` is load-bearing here (new typed config module + added `Button`/`ContentCard` props); `marketing-test` scans the new article page + the edited pages + the edited elements.

## Phase 2: Browser testing — Astro preview server (NOT WordPress admin)

`browser` IS in validations and mechanical checks passed. Target the built `marketing-site/dist/` served by the preview server.

Setup: rebuild if needed, start preview in background, note URL/port. `agent-browser set viewport 1280 900`. Screenshots → ABSOLUTE paths under `<task-folder>/handoffs/screenshots/` (`mkdir -p` first). `snapshot -i` first, then `@ref`.

Road-test (screenshot each):
1. **Article surfaces absent with the flag false**: `/` renders with NO `ArticlesTeaser` section; the nav and footer carry no article link. If the handoff reported how-it-works had article links, confirm they are absent too.
2. **Article route built but noindexed**: `/article` is reachable by direct URL, renders end-to-end (hero + reading body + related row + footer), and its `<head>` carries `<meta name="robots" content="noindex">` (inspect the rendered HTML).
3. **Threaded destinations live**: inspect the rendered `href` on at least two threaded CTAs/doors (e.g. a Docs link → `docsUrl`'s value, a Download/plugin link → `wpOrgUrl`/`freemiumUrl`'s value) — they carry the real config value, not `#`.
4. **Reduced motion** on the article page: `set media reduced-motion` FIRST, confirm page-owned motion is suppressed.

After the road-test, STOP the preview server and confirm via port-probe (curl → connection refused), NOT `pgrep`.

## Phase 3: Qualitative review

- **Article route**: `src/pages/article.astro` reproduces `article/variant-c` faithfully under `BaseLayout`; unlinked (no OTHER page links `/article`: `rg -n 'href=.*article' marketing-site/src/pages marketing-site/src/components -g '!**/article.astro'` shows no link into it — the `-g '!**/article.astro'` excludes the article page's own self-references so they do not read as false positives), not 404'd; `noindex={!SHOW_ARTICLES}` wired.
- **Single-flag mechanism**: exactly one `SHOW_ARTICLES` definition (`rg -n 'SHOW_ARTICLES' marketing-site/src` → one `export const` + N import/use sites, no duplicate definitions, no scattered hide-comments). The Home `ArticlesTeaser` is wrapped in `{SHOW_ARTICLES && …}`. Flipping the one constant is the only edit needed to reveal all article surfaces — reason through the code that no second edit is required (teaser render + article `noindex` both key off the one flag).
- **URL threading complete (must-be-zero)**: `cd /data/projects/wp-component-editor/ && rg -n 'https?://' marketing-site/src -g '!**/config/urls.ts' -g '!**/config/placeholder-hosts.ts'` returns only token/namespace URLs (SVG `xmlns`, `og:` namespace, schema URLs) — zero hardcoded product/destination hosts. No CTA/door/nav/footer still points at a bare `#` where a real EXTERNAL destination was intended: `rg -n 'href="#"' marketing-site/src/pages marketing-site/src/components` — each remaining `#` (if any) must be a deliberate same-page anchor OR the article page's related-articles cards (which have no destination pre-launch — the handoff must name these as the intentional remaining `#`), not an un-threaded external destination. Confirm `Button`/`ContentCard` gained an `href` prop mirroring `ArrowLink` and that existing no-arg callers still default cleanly.
- **Built output honours threading**: after build, `rg -n 'example.invalid' marketing-site/dist | head` — the placeholder hosts present in `dist/` trace to `urls.ts` exports (threading is live in the built HTML), not bypassed.
- **Self-containment**: `rg -n '\.\./\.\./\.\.' marketing-site/src` → zero; no `@/` alias introduced.
- **Voice-gate disposition sound**: any `BANNED_TERM_ALLOWLIST` entries target genuine Tailwind-utility collisions with inline reasons; em-dash fixes are ASCII ` - `.
- **Shell artefacts absent** on the article page: `rg -n 'fonts.googleapis.com|determinism|playground.css|<!doctype' marketing-site/src/pages/article.astro` → zero.

## Verdict

Write the evaluator-result handoff (`.context/praxis/templates/handoff/evaluator-result.md`): root tokens `not-applicable`, the three marketing tokens pass/fail with verbatim output, browser pass/fail with evidence + screenshot paths, qualitative findings (especially the single-flag audit and the must-be-zero host sweep). `pass` only when all three mechanical gates AND the browser road-test are green, the single-flag contract holds, the host sweep is zero, and no High+ finding stands.

Then write `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
