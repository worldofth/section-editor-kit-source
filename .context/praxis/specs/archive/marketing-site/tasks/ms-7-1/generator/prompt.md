# Generator: ms-7-1 — PostHog event hooks behind config (inert without a key)

You are a generator implementing task ms-7-1 of the `marketing-site` spec (Phase 7, instrumentation + deploy-readiness). Your deliverable is **a thin client-side analytics module that no-ops entirely without a PostHog key**, wired once into the site so it emits three events — page view, starter-kit download, outbound wp.org click — with a cookieless configuration. No live key is wired in this spec; the hooks ship inert.

Working directory: `/data/projects/wp-component-editor/`. All paths are relative to that root unless absolute.

## Mode-B self-contained astro brief

Empty `context[]` by design (see `generator/general.md` § "Self-Contained Prompt with Runtime-Read List" and the `self-contained-astro-subpackage` sub-profile). Read the live files in the runtime-read list below at session start; the live `marketing-site` tree is authoritative over any excerpt quoted here. Re-locate every edit site by structural marker (component name, interface name, `<slot>` element), not by line number — any line number in this prompt is advisory and may have drifted (`handoff-runtime-read`, weight 5).

## Predecessor Output (read live before authoring)

The URL and layout surface this task instruments already exists from Phase 1/2/3. Verify against the live tree:

- **`marketing-site/src/config/urls.ts`** exports `siteUrl`, `docsUrl`, `wpOrgUrl`, `freemiumUrl` — each a plain `string`, env-overridable via `import.meta.env`, falling back to an `.invalid` placeholder host. `wpOrgUrl` is the canonical wp.org door; you will detect outbound wp.org clicks by comparing an anchor's host against `wpOrgUrl`'s host. `siteUrl` is earmarked for the sitemap/OG work in ms-7-2 — do not touch it here.
- **`marketing-site/src/layouts/BaseLayout.astro`** is the single shared shell every page inherits. Its `<head>` has a `<slot name="head" />` extension point and currently emits **no analytics or script hooks** — nothing exists yet. This is where your module wires in (see Deliverable 2).
- **The starter-kit download** is served at the first-party relative path `/downloads/starterkit-kit.zip`. The two Download buttons already carry that href (wired by ms-6-2): `marketing-site/src/components/sections/StarterKitHero.astro` and `marketing-site/src/components/sections/ConvertBand.astro`. **Do not edit these** — your listener detects the download by href pattern.
- **The wp.org outbound links** are at `marketing-site/src/components/sections/CompareMatrix.astro` (two `<Button href={wpOrgUrl}>Free plugin</Button>`), `marketing-site/src/pages/compare.astro`, `marketing-site/src/pages/starter-kit.astro`, and `marketing-site/src/pages/terms.astro` (each a `<a href={wpOrgUrl}>`). **Do not edit any of these** — your listener detects the outbound click by comparing the clicked anchor's host to `wpOrgUrl`'s host.

Read the current state of every file you edit before changing it — do not assume contents from this prompt.

## Read first (runtime-read list — read the live files)

- `marketing-site/src/config/urls.ts` — the `wpOrgUrl` export (the outbound-click target) and the `import.meta.env` env-read pattern to mirror.
- `marketing-site/src/layouts/BaseLayout.astro` — the `<head>`, the `<slot name="head" />` extension point, and where a shared `<Analytics />` component (or script) wires in so every page inherits it once.
- `marketing-site/src/env.d.ts` — how `SITE_URL`/`DOCS_URL`/etc. are typed on the `ImportMetaEnv` interface; you add the new `PUBLIC_POSTHOG_*` vars here in the same shape.
- `marketing-site/src/components/Lightbox.astro` — the existing in-repo pattern for a component that ships a small vanilla `<script>` (no framework, no `client:*`). Mirror its script-shipping idiom rather than inventing a new one.
- `.context/praxis/research/marketing-site-research.md` — **§3** (the analytics events) and **§4 / the "Analytics, without cookies" posture** (cookieless: server-side rotating hash, no on-device identifier, PostHog EU region, IP capture off). §3 names four event surfaces (page view, starter-kit-page visit, starter-kit download = the primary KPI first-party counter, outbound wp.org click); **this task instruments three explicit events — the starter-kit-page visit is already covered by the page-view that fires on `/starter-kit`, so it is not a separate emission.**
- `marketing-site/src/pages/privacy.astro` — the ms-5-1 Privacy Notice "Analytics, without cookies" section. **Your init config must not claim more than this page promises, and must honour what it promises** (see Deliverable 3 and the A5 note). If the code and the Privacy Notice disagree, that is a reconciliation finding — fix the code to match the written posture, or flag the discrepancy prominently in the handoff.

## Framework-correctness preflight (verify, do not trust memory)

Astro exposes **only** `PUBLIC_`-prefixed env vars to client-side code; a bare `import.meta.env.POSTHOG_KEY` read inside a browser `<script>` resolves to `undefined` at runtime. Confirm the prefix convention against the installed Astro before authoring — read `node_modules/astro`'s env handling or the Astro docs via a ground-truth check, per `generator/general.md` § "Verifying framework specifics". The key and host MUST therefore be `import.meta.env.PUBLIC_POSTHOG_KEY` and `import.meta.env.PUBLIC_POSTHOG_HOST`. (The existing `urls.ts` reads bare `SITE_URL`/`DOCS_URL` because those are consumed at build time in server-side `.astro` frontmatter and config — a client `<script>` is a different realm and needs the `PUBLIC_` prefix.)

## Deliverables

### 1. The analytics module — `marketing-site/src/lib/analytics/`

Author a thin module (this directory does not exist yet). Keep it minimal and framework-free:

- A single entry that reads `import.meta.env.PUBLIC_POSTHOG_KEY` (and `PUBLIC_POSTHOG_HOST`, defaulting to the PostHog EU host). **If the key is absent/empty, return immediately — do nothing, load nothing, send nothing.** This guard is the inert-by-default contract; it must short-circuit before any network, script injection, or global is touched.
- When a key IS present, initialise PostHog with a **cookieless** configuration that matches the Privacy Notice: `persistence: 'memory'` (no cookies, no `localStorage` identifier), the EU host, IP capture disabled, and autocapture/session-recording off (we emit explicit events only). Load the PostHog snippet/library the lightweight way (a lazy script load or the minimal bundle) — do not add a heavy dependency if a small loader suffices; record the choice.
- Three explicit event emissions, wired via **delegated listeners** on `document` (not per-element handlers):
  - **page view** — once on load (and, if you add view transitions later, that is out of scope here; a plain load/`astro:page-load` emission is enough).
  - **starter-kit download** — a delegated `click` listener that fires when the clicked element is (or is inside) an anchor whose `href` starts with `/downloads/` (the first-party ZIP path). Name the event stably (e.g. `kit_download`).
  - **outbound wp.org click** — a delegated `click` listener that fires when the clicked anchor's resolved host equals the host of `wpOrgUrl` (imported from `../config/urls` — resolve the host with `new URL(...)`, do not string-match the placeholder literal, so the swap to the real wp.org domain keeps working). Name it stably (e.g. `outbound_wporg_click`).

Detecting the download and outbound events by href pattern + host comparison is deliberate: it keeps instrumentation to this one module and requires **zero edits** to the six consumer components.

### 2. Wire it once — `BaseLayout.astro`

Wire the module into `BaseLayout.astro` exactly once so every page inherits it (every page renders through `BaseLayout`). Prefer a small `<Analytics />` astro component that ships the vanilla `<script>` (mirror `Lightbox.astro`'s script-shipping idiom) and render it in the layout; or inline a `<script>` in the layout if that is cleaner. Do not use a `client:*` directive and do not add a UI framework. Keep the layout change surgical.

### 3. env typing + the A5 reconciliation — `env.d.ts` + the Privacy Notice

- Add `PUBLIC_POSTHOG_KEY` and `PUBLIC_POSTHOG_HOST` to the `ImportMetaEnv` interface in `marketing-site/src/env.d.ts`, matching the exact shape the existing `SITE_URL`/`DOCS_URL` entries use — read the file and mirror it (the current pattern is `readonly <NAME>: string | undefined`, not `?:`).
- **Reconcile against the Privacy Notice (A5, `spec-assumption-verification` weight 3).** Read `privacy.astro`'s "Analytics, without cookies" section and confirm your init config honours every claim it makes (no cookies / no on-device identifier → `persistence: 'memory'`; EU region → the EU host; IP off → the IP-capture option). The written notice is the contract; the code must match it. If the notice promises something the code cannot deliver inert-without-a-key (it promises a *posture*, which the config expresses — not live data, which is deferred), reconcile and record the mapping (notice claim → config option) in the handoff. Do NOT edit `privacy.astro` unless you find a genuine contradiction that can only be fixed on the prose side; if so, keep the edit minimal and record it as a deviation.

## Boundaries

- **Scope is the analytics module + the one BaseLayout wiring + the env.d.ts types.** Do NOT edit the six wp.org/download consumer components, the other pages, `urls.ts`, `astro.config.mjs` (ms-7-2 wires the sitemap there), `global.css`, or the article-hide flag.
- Do NOT wire a live PostHog key, create a `.env` with a real key, or make the module send anything by default. Inert-without-key is the acceptance contract.
- Do NOT add autocapture, session recording, or any on-device persistence — the posture is cookieless, explicit-events-only.
- Do NOT use `client:*` islands or add a UI framework; the site is framework-free by design.
- Do NOT run `git commit`/`git add` — the orchestrator owns commits (`agent-git-discipline`).

## Verify

```
cd marketing-site && npm run type-check
cd marketing-site && npm run build
```

Plus a browser verification (see below). Notes:

- `marketing-type-check` (`astro check`) catches a broken `.astro`/TS attribute from the wiring. `marketing-build` must stay green. Run `marketing-test` too as cheap insurance — `BaseLayout.astro` is in the voice-gate scan roots, so a stray banned word in a new comment would trip it (`test-failures-never-out-of-scope`, weight 5).
- **Inert-without-key (browser):** with NO `PUBLIC_POSTHOG_KEY` set, `cd marketing-site && npm run build && npm run preview`, then with `agent-browser` load `/`, clear the network log, reload, and confirm **zero** PostHog/analytics network requests (the module short-circuited). Click a Download button and a wp.org link; still zero requests. This proves the inert default.
- **Cookieless-with-test-key (browser):** rebuild with a throwaway `PUBLIC_POSTHOG_KEY=phc_test_dummy` (and the EU `PUBLIC_POSTHOG_HOST`) in the env, preview again, and confirm the init fires a page-view, that a Download-button click emits `kit_download` and a wp.org-link click emits `outbound_wporg_click`, and that **no cookie is set** (check `document.cookie` / the Application tab) — proving the cookieless `persistence: 'memory'` config. This is the A5 code-side reconciliation; the live key stays deferred to the follow-up spec. Use the throwaway key only; do not commit it.
- Screenshots use an absolute output path (`--full` before the path). Locate the preview server by its port, not its command string (`server-process-discovery-is-port-keyed`); tear it down (`agent-browser close` + port-probe) when done.

## Output

Return the generator-result handoff (`.context/praxis/templates/handoff/generator-result.md`): implementation summary; files created/changed (absolute paths); the **event map** (each of the three events → its trigger mechanism → its stable event name); the **inert-without-key confirmation** (the guard short-circuits; zero network with no key, shown by the agent-browser network log); the **cookieless config → Privacy Notice reconciliation table** (each notice claim → the init option that honours it); the `PUBLIC_POSTHOG_*` env typing; any deviation (the PostHog loader choice, event naming, any privacy.astro reconciliation edit) with `pre_approved`/`budget_counted` flags; and lessons applied (`spec-assumption-verification`). Then write `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`, listing the config/layout/research/privacy files you read under `predecessor_reads`.
