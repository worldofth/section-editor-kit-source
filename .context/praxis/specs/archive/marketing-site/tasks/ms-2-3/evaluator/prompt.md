# Evaluator: ms-2-3 — Lift + harden SiteHeader

You are the evaluator for task ms-2-3. Run mechanical checks, a browser road-test, and a qualitative review, then a verdict: `pass`, `iterate`, or `fail`. You never modify source code.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

Read the generator handoff (`handoffs/generator-result-*.md`, latest iteration) and the task's `validations` array first.

## Phase 1: Mechanical checks — Isolated Sub-Package profile

Mark repo-root `type-check`/`lint`/`test`/`build` `not-applicable` ("root suites do not cover the isolated marketing-site package"); run only the marketing-scoped tokens.

`validations` is `[marketing-type-check, marketing-build, browser]`. Read live `config/commands.json`, then:

- `marketing-type-check` → `cd /data/projects/wp-component-editor/ && cd marketing-site && npm run type-check`
- `marketing-build` → `cd /data/projects/wp-component-editor/ && cd marketing-site && npm run build`

(`cd marketing-site && npm install` first if `node_modules` absent; `--legacy-peer-deps` on `ERESOLVE`.) Capture verbatim; read `$?`. Any red gate is `iterate`/`fail`, never `pass` (`test-failures-never-out-of-scope`, weight 5). If either fails, skip Phases 2 and 3 and return `iterate`/`fail`.

## Phase 2: Browser testing — Astro preview server (NOT WordPress admin)

`browser` IS in validations and mechanical checks passed, so run this phase. IMPORTANT: this is a standalone static Astro site, not the WordPress plugin. Ignore the base template's WP-admin browser guidance (login flow, `wce-config` slugs, docker `make up`, `_sek_data` seeding) — none of it applies. The target is the built `marketing-site/dist/` served by the Astro preview server.

Setup:
- The browser executes the BUILT `dist/`, never the `.astro` source. `marketing-build` (Phase 1) already produced `dist/`; if in doubt, rebuild: `cd /data/projects/wp-component-editor/ && cd marketing-site && npm run build`.
- Start the preview server in the background: `cd marketing-site && npm run preview` (astro preview serves `dist/`). Note the printed local URL/port.
- `agent-browser --help` for current CLI; set viewport (`agent-browser set viewport 1280 900`) so the header + mobile toggle are in view.
- Screenshots MUST use ABSOLUTE paths under `<task-folder>/handoffs/screenshots/` (`mkdir -p` it first). A relative path is misparsed as a CSS selector and silently writes nothing.
- Snapshot discipline: `snapshot -i` first, then act on `@ref` — never pass label text.

Checkpoints:
1. **Mobile nav keyboard operability**: at a narrow viewport (e.g. `agent-browser set viewport 480 900`), the disclosure toggle is keyboard-reachable and operable (Tab to it, activate to open, activate again / Escape to close), with a visible focus treatment on the toggle and nav links. A mouse-only or focus-invisible nav is a finding.
2. **Server-rendered active route**: open the built `/` and at least one other built route (e.g. `/starter-kit/` if present in `dist/`; otherwise whichever routes `dist/` contains — Phase 2 may only have the placeholder index, in which case verify `aria-current` logic against the one available route and confirm the component's pathname-matching code handles `/` exactly). Confirm the current nav link carries `aria-current="page"` and the active visual treatment, and that `/` does NOT mark every link active. You can assert `aria-current` directly from the rendered HTML (`rg -n 'aria-current' marketing-site/dist/**/*.html`) as supplementary evidence, but drive at least one route in the browser to confirm it renders.
3. **Reduced motion**: set reduced motion FIRST (`agent-browser set media reduced-motion` or the equivalent emulation flag from `--help`) BEFORE observing, then confirm the disclosure open/close has no animated transition under reduced motion. Setting the media state after observing does not test the gate.

Capture a screenshot per checkpoint (absolute path). After the road-test, STOP the preview server and confirm it is stopped by probing the port (`curl` → connection refused), NOT by `pgrep` (which false-positives on the probe's own command line). Keep any `pkill`/cleanup as separate statements.

If the site is unreachable or the preview server cannot start, capture the error verbatim and report it as a blocker (`iterate`/`fail`), do not silently skip the phase.

## Phase 3: Qualitative review

- **Faithful lift, rhythm block absent**: `SiteHeader.astro` reproduces the source header (markup, brand mark, nav) and does NOT re-introduce the vertical-rhythm `is:global` block — `cd /data/projects/wp-component-editor/ && rg -n 'sek-section-gap|background-strip' marketing-site/src/components/sections/SiteHeader.astro ; echo "SWEEP exit=$?"` should be zero hits (the block lives in `global.css`, ms-2-2's deliverable). A duplicate is a finding.
- **No client-side framework/island/jQuery**: the header is native HTML/CSS + server-rendered state. `rg -n 'client:' marketing-site/src/components/sections/SiteHeader.astro` → zero.
- **Active route computed server-side**: the `aria-current` logic is in the component frontmatter from `Astro.url.pathname`, rendered into HTML — not a client `<script>`. Confirm the `/` exact-match handling.
- **Reduced-motion gating**: any header transition sits behind `prefers-reduced-motion`.
- **No hardcoded external product URLs / self-containment**: `rg -n 'https?://' marketing-site/src/components/sections/SiteHeader.astro` (external product URLs route through `urls.ts`); `rg -n '\.\./\.\./\.\.' marketing-site/src` → zero.

## Verdict

Write the evaluator-result handoff (`.context/praxis/templates/handoff/evaluator-result.md`): root tokens `not-applicable`, the two marketing tokens pass/fail with output, browser pass/fail with the checkpoint evidence + screenshot paths, qualitative findings. `pass` only when both mechanical checks AND the browser road-test are green and no High+ finding stands.

Then write `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
