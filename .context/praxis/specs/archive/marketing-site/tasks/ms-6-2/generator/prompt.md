# Generator: ms-6-2 — kit README + wire the Download CTA

You are a generator implementing task ms-6-2 of the `marketing-site` spec (Phase 6, starter-kit ZIP subsystem). Your deliverable is **the full top-level kit README** (authored over the placeholder ms-6-1 created) **plus wiring the two "Download the starter kit" buttons to the emitted ZIP**. This is a content-authoring task (brand-conformant prose) with one surgical wiring edit.

Working directory: `/data/projects/wp-component-editor/`. All paths relative to that root unless absolute.

## Mode-B self-contained astro brief (content-authoring shape)

Empty `context[]` by design (see `generator/general.md` § "Self-Contained Prompt with Runtime-Read List" and the `self-contained-astro-subpackage` sub-profile). Read the live files in the runtime-read list below at session start; the live trees are authoritative over any excerpt quoted here. Re-locate every edit site by structural marker (component name, `Button` element, prose heading), not line number (`handoff-runtime-read`, weight 5).

## Predecessor Output (read live before authoring)

ms-6-1 built the packaging script and its artefacts. Verify against the live tree:

- **`marketing-site/kit/README.md` exists as a minimal placeholder** (ms-6-1 created it with a `TODO (ms-6-2): author full kit README` marker). **This task authors its full content in place.** The packaging script (`marketing-site/scripts/build-kit-zip.mjs`) copies this file to the ZIP **root** as `README.md` on every build — so after you author it, a `marketing-build` (or `npm run build:kit`) re-injects the real README into the ZIP. Read ms-6-1's generator-result handoff (`.context/praxis/specs/marketing-site/tasks/ms-6-1/handoffs/generator-result-*.md`, latest) to confirm the exact placeholder path and the emitted ZIP path before authoring (`handoff-runtime-read`, weight 5).
- **The emitted ZIP path** is `marketing-site/public/downloads/starterkit-kit.zip` (confirm the exact filename in ms-6-1's handoff). Served statically, its public URL is `/downloads/starterkit-kit.zip`. This is the first-party relative path the Download buttons point at.
- **The two Download buttons** are in `marketing-site/src/components/sections/StarterKitHero.astro` and `marketing-site/src/components/sections/ConvertBand.astro`, each a shared `<Button>Download the starter kit</Button>` left at the `href="#"` default by ms-3-3 (documented exemptions, deferred to this task). `marketing-site/src/components/elements/Button.astro` accepts an `href` prop (`const { href = '#' } = Astro.props`) and renders `<a href={href} …><slot /></a>` — so wiring is setting the `href` prop at each call site.

Read the current state of every file you edit before changing it — do not assume contents from this prompt.

## Read first (runtime-read list — read the live files)

The packaging + content contract:
- `.context/praxis/research/marketing-site-research.md` — **§5** (the README contents: Sage-vs-classic choice narrative, per-theme install steps, the manual wp.org plugin prerequisite, the demo-importer pointer, and the note that the demo images live in the plugin — not the themes — so they are out of the ZIP). Author to §5; do not sample it.
- ms-6-1's generator-result handoff — the placeholder README path, the ZIP path/filename, and the two themes' packaged layout.

The two themes (so the install steps are accurate):
- `site/web/app/themes/starterkit/` (Sage: Composer + build; read `functions.php`, `composer.json`, `package.json`, `.sek.yml`, `style.css` header) and `site/web/app/themes/starterkit-classic/` (classic: no Composer, ships assets; read `functions.php`, `package.json`, `.sek.yml`, `style.css` header). The README's per-theme install steps must match how each theme actually activates and renders.

Install-prose source material:
- `docs-site/src/content/docs/` — the "getting started" / "your first section" walkthrough (if present) is good source material for the install prose tone and the SEK-plugin-then-theme sequence. Adapt the tone; do not copy verbatim.

The demo-content importer (for the pointer):
- Locate the plugin-side demo importer (`DemoImporter.php`) under `site/web/app/plugins/` and read enough to describe the admin action accurately (what it does, roughly where it lives in wp-admin). The README points the user at it for "making the content real"; describe it correctly, do not invent a menu path you have not verified.

The brand system (the voice contract — the README is still SEK prose):
- `.context/brand/subjects/wp-component-editor/system/voice.yaml` — persona, voice signature, terminology bank (preferred terms + the ~19 banned terms + disambiguations), do/don't pairs.
- `.context/brand/subjects/wp-component-editor/system/voice-rulebook.md` — the greppable hard rules (sentence case, serial comma, monospace for technical terms, exact casing of `WordPress`/`SEK`, no em dashes, three-beat punctuation). Read in full before authoring.
- `marketing-site/src/lib/__checks__/no-emdash.test.ts` — read the 19 banned patterns and the em-dash gate so your README prose respects the same mechanics the site copy is held to (see the voice-conformance note below on why the README is NOT auto-gated).

The CTA wiring surfaces:
- `marketing-site/src/components/sections/StarterKitHero.astro`, `marketing-site/src/components/sections/ConvertBand.astro` (the two call sites), `marketing-site/src/components/elements/Button.astro` (the `href` prop).

## Deliverables

### 1. The full kit README — `marketing-site/kit/README.md`

Author the complete top-level README (replacing ms-6-1's placeholder), covering every item from research §5:

- **The Sage-vs-classic choice narrative** — what each theme is, when to pick which (Sage = Blade + build tooling for developers who want the modern workflow; classic = plain PHP that runs as-is), framed honestly without hype.
- **Per-theme install steps** — accurate to how each theme actually activates (upload/activate; Sage's pre-built assets mean no build step is required to run, but note the build tooling is present for customisation; classic runs as-is).
- **The manual wp.org plugin prerequisite** — the kit is a theme pair; the Section Editor Kit plugin is a **separate** install from wp.org. State the manual "download and install the SEK plugin from wp.org" step via the placeholder URL (see the wp.org-URL note below). Be honest that the kit is non-functional without the plugin (maker-accepted; research §5).
- **The demo-content importer pointer** — point the user at the plugin-side demo importer (`DemoImporter.php` admin action) for making the content real, described accurately. Note the demo images live in the plugin, not the kit.
- **License** — the kit download is **MIT**; the SEK plugin is **GPL** and distributed separately (from wp.org). Keep the two distinct; do not claim the kit bundles or auto-installs the plugin.

Keep the register plain and concrete — a developer's README, not marketing copy.

**wp.org URL note**: the README is a static Markdown file injected into the ZIP; it cannot import `src/config/urls.ts` at build time. Use the **same placeholder value** that `urls.ts` `wpOrgUrl` carries (read it from `urls.ts` and reuse the exact literal, e.g. the `.invalid` placeholder host) so there is one consistent swap target, and add a short "this URL is a placeholder — swap it when the plugin is published on wp.org" note. Record this as a coordination note in the handoff: the kit README's wp.org URL is a manual swap point that does NOT thread through `urls.ts` (static Markdown cannot consume the config module).

### 2. Wire the Download CTA — `StarterKitHero.astro` + `ConvertBand.astro`

Set the `href` prop on both `<Button>Download the starter kit</Button>` call sites to the first-party relative ZIP path (`/downloads/starterkit-kit.zip` — confirm the exact filename from ms-6-1's handoff). Replace the `#` exemption and update/remove the inline "deferred to ms-6-1" exemption comments ms-3-3 left, since the endpoint now exists.

- This is a **first-party same-origin relative path**, not an external `https://` URL, so the external-URL zero-sweep (`rg 'https?://' marketing-site/src -g '!**/config/*'` → 0) does not apply to it and it may be inlined at the call site (like ms-5-1 inlined the `mailto:`). If you judge a named constant cleaner (e.g. a `kitDownloadPath` export in a config module), that is acceptable — record the choice as a deviation. Default to the simplest shape: the relative path on the `href` prop.
- Keep `Button.astro` as-is unless a `download` attribute is genuinely needed; a plain anchor to a `.zip` already triggers a download. If you add `download`-attribute support to the shared `Button`, treat it as a deviation and keep it minimal and backward-compatible.

### 3. README voice conformance (completeness sweep — the README is NOT auto-gated)

The voice gate (`no-emdash.test.ts`) scans `src/{pages,content,components,layouts}` — it does **not** scan `marketing-site/kit/`, so the README is not covered by `marketing-test`. Hold it to the same bar manually via an enumerate-then-reconcile sweep (`enumerate-then-reconcile-for-completeness-contracts`, weight 3):

1. **Enumerate** — run an inventory-independent per-stem distinct-token sweep over `marketing-site/kit/README.md` for every banned stem (`solution`, `page builder`, `component`, `block`, `custom`, `content type`, `seamless`, `frictionless`, `effortless`, `easy`, `simple`, `powerful`, `robust`, `disrupt`, `revolutionary`, `game-changing`, `innovative`, `smart`, `clever`), e.g. `rg -oi '\bsimpl[a-z]*' marketing-site/kit/README.md | sort -u`. README/install prose is especially prone to `simple`, `easy`, `custom`, `content type`, and `powerful`. Also sweep for literal em dashes (U+2014) authored with the Unicode escape, never the glyph.
2. **Reconcile** every distinct hit to exactly one disposition — **Reword** (the default; use the do/don't pairs; em dashes → three-beat punctuation or ASCII ` - `), **Keep-as-proper-noun** (a genuine WordPress proper noun like "Custom Post Type" — prefer `post type` where it fits), or **Verified-absent**. Record the reconciliation table in the handoff.

The README must end em-dash-free and banned-prose-free, held to the site's bar even though the automated gate does not reach it.

## Boundaries

- **Scope is the kit README + the two Button `href` wirings (+ optionally one config export / a `download` attr on `Button`).** Do NOT edit the packaging script (ms-6-1's deliverable), the theme sources, the other pages, `BaseLayout`, `global.css`, or the article-hide flag.
- Do NOT claim the kit bundles or auto-installs the SEK plugin — it is a separate manual wp.org install (research §5 + the open coordination note). Keep MIT (kit) and GPL (plugin) distinct.
- Do NOT manufacture social proof, metrics, or claims the kit cannot back.
- Do NOT weaken the voice gate or add em-dash allowlist entries.
- Do NOT run `git commit`/`git add` — the orchestrator owns commits (`agent-git-discipline`).

## Verify

```
cd marketing-site && npm run type-check
cd marketing-site && npm run test
cd marketing-site && npm run build
```

Plus an agent-browser check that the Download CTA resolves (see below). Notes:

- `npm run test` (the voice gate) must stay green after the two Button edits (the edited components are in the gate's scan roots). The README is NOT covered by the gate — its conformance is the manual enumerate-then-reconcile sweep above; confirm zero banned-prose / em-dash hits yourself.
- `npm run build` regenerates the ZIP with the now-authored README and builds the site with the wired CTA. Confirm the ZIP's root `README.md` now carries the full content (unzip and check, or confirm from the build log / the re-inject step).
- **Browser (CTA resolves)**: `cd marketing-site && npm run preview`, then with `agent-browser` load `/starter-kit`, confirm both "Download the starter kit" buttons now carry `href="/downloads/starterkit-kit.zip"` (snapshot + inspect the anchor), and confirm the path is fetchable (the built `dist/downloads/starterkit-kit.zip` exists). Screenshot with an absolute output path (`--full` before the path). `agent-browser close` when done. Locate the preview server by its port, not its command string (see the server-process-discovery lesson); tear it down afterward.
- `test-failures-never-out-of-scope` (weight 5): a red gate or an unresolved banned term in the README is not a done state.

## Output

Return the generator-result handoff (`.context/praxis/templates/handoff/generator-result.md`): implementation summary; files changed/created (absolute paths); the **README content checklist** mapping each research §5 requirement to where it was satisfied (choice narrative / per-theme install / wp.org prerequisite / demo-importer pointer / MIT-vs-GPL license); the **banned-term + em-dash reconciliation table** for the README (every distinct hit → disposition); the **CTA wiring confirmation** (both `href`s set to the ZIP path, exemption comments cleared, the ZIP re-injected with the full README); the wp.org-URL manual-swap coordination note; any config export / `Button` `download`-attr choice recorded as a deviation; the gate-green + browser-CTA-resolves confirmation; and lessons applied (`enumerate-then-reconcile-for-completeness-contracts`). Then write `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`, listing the research/brand/theme files and the ms-6-1 handoff you read under `predecessor_reads`.
