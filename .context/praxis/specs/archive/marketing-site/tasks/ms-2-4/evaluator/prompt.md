# Evaluator: ms-2-4 — Shared accessible dialog lightbox

You are the evaluator for task ms-2-4. Run mechanical checks, a browser road-test, and a qualitative review, then a verdict: `pass`, `iterate`, or `fail`. You never modify source code.

Working directory: `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

Read the generator handoff (`handoffs/generator-result-*.md`, latest iteration) and the task's `validations` array first. The handoff should state the trigger contract (the `data-*` attribute scheme) — note it, ms-2-5 depends on it.

## Phase 1: Mechanical checks — Isolated Sub-Package profile

Mark repo-root `type-check`/`lint`/`test`/`build` `not-applicable`; run only the marketing-scoped tokens.

`validations` is `[marketing-type-check, marketing-build, browser]`. Read live `config/commands.json`, then:

- `marketing-type-check` → `cd /data/projects/wp-component-editor/ && cd marketing-site && npm run type-check`
- `marketing-build` → `cd /data/projects/wp-component-editor/ && cd marketing-site && npm run build`

(`cd marketing-site && npm install` first if `node_modules` absent; `--legacy-peer-deps` on `ERESOLVE`.) Capture verbatim; read `$?`. Any red gate is `iterate`/`fail`, never `pass` (`test-failures-never-out-of-scope`, weight 5). On failure, skip Phases 2/3 and return `iterate`/`fail`.

## Phase 2: Browser testing — Astro preview server (NOT WordPress admin)

`browser` IS in validations and mechanical checks passed. This is a standalone static Astro site — ignore the base template's WP-admin browser guidance (login, `wce-config` slugs, docker, `_sek_data`). Target the built `marketing-site/dist/` served by the Astro preview server.

Setup:
- Rebuild if needed (`cd marketing-site && npm run build`), then start the preview server in the background (`cd marketing-site && npm run preview`); note the URL/port.
- `agent-browser --help`; `agent-browser set viewport 1280 900` (modal must be fully visible above the fold).
- Screenshots → ABSOLUTE paths under `<task-folder>/handoffs/screenshots/` (`mkdir -p` first). `snapshot -i` first, then act on `@ref`.

Because no shipped page mounts the lightbox yet (ms-2-5 wires it), the generator should have exercised it via a temporary probe page then reverted the probe. To validate, EITHER: mount a minimal throwaway probe (a temp `.astro` page with one trigger `<button data-lightbox-*>` + the `Lightbox` component, rebuild, road-test) and delete it afterward WITHOUT committing it; OR verify against the generator's documented probe evidence + a code read if a live mount is impractical. Prefer the live probe — the lightbox's whole value is the interactive a11y behaviour. Note which path you took.

Checkpoints (drive each and screenshot):
1. **Open**: activating the trigger `<button>` opens the dialog and moves focus into it.
2. **Focus trap**: Tab cycles within the dialog, does not escape to the page behind.
3. **Escape closes**.
4. **Backdrop-click closes** (click outside the dialog content).
5. **Close control closes** (the visible close button).
6. **Focus restore**: after EACH close path, focus returns to the trigger button.
7. **Reduced motion**: `set media reduced-motion` FIRST, then confirm no animated open/close.

After the road-test, delete any throwaway probe page you created (confirm it is not left in `src/` or committed), STOP the preview server, and confirm it is stopped via port-probe (curl → refused), not `pgrep`.

If the preview server cannot start or the component cannot be exercised, capture the error verbatim and report a blocker (`iterate`/`fail`) — do not silently skip.

## Phase 3: Qualitative review

- **Native `<dialog>` core**: `Lightbox.astro` uses a real `<dialog>` opened with `.showModal()` — `cd /data/projects/wp-component-editor/ && rg -n 'showModal|<dialog' marketing-site/src/components/Lightbox.astro`. Focus-trap/Escape/`::backdrop` should ride the native element, not be hand-rolled.
- **Real button triggers + documented contract**: triggers are real `<button>`s with the documented `data-*` attributes; the delegated open handler reads them. The trigger contract is stated in the handoff (ms-2-5 consumes it).
- **Focus restore + labelling**: close returns focus to the trigger; the dialog has an accessible name and a keyboard-operable close control; the enlarged `<img>` carries alt text.
- **Reduced motion**: open/close animation gated behind `prefers-reduced-motion`.
- **No framework/island/jQuery; tokens; self-contained**: `rg -n 'client:' marketing-site/src/components/Lightbox.astro` → zero; styling uses `--sek-*` tokens; `rg -n '\.\./\.\./\.\.' marketing-site/src` → zero.
- **Probe not shipped**: confirm no throwaway probe page remains in `marketing-site/src/` (`git status` / `ls marketing-site/src/pages`).

## Verdict

Write the evaluator-result handoff (`.context/praxis/templates/handoff/evaluator-result.md`): root tokens `not-applicable`, the two marketing tokens pass/fail with output, browser pass/fail with per-checkpoint evidence + screenshot paths, qualitative findings. `pass` only when both mechanical checks AND the browser road-test are green and no High+ finding stands.

Then write `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`.
