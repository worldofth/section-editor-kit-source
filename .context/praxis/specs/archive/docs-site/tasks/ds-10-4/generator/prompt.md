# Generator — ds-10-4: Image lightbox/zoom for the docs

You are a generator adding a lightbox/zoom affordance to the docs site: clicking any docs
image opens a larger, readable popup, dismissed by click/Escape. The docs are dense with
admin screenshots that are unreadable at inline size — this makes them legible without
leaving the page.

Working directory: `/data/projects/wp-component-editor/`.

## Current state (from recon — verify live before editing)

- Images are embedded as plain Markdown `![alt](../../../assets/screenshots/<name>.png)`
  throughout the MDX pages. There is NO custom image/figure component, NO Starlight
  `components:` override map, and NO markdown `rehypePlugins` configured.
- `docs-site/astro.config.mjs` currently sets, inside `starlight({...})`, only `title`,
  `customCss: ['./src/styles/skin.css']`, and `sidebar`; at the `defineConfig` level it
  registers the local `fieldReferenceIntegration()` in `integrations`. That local
  integration is the in-repo precedent for a build-time hook if you take the rehype route.
- Pins: `@astrojs/starlight@^0.42.0`, `astro@^7.3.2` (`docs-site/package.json`).

## Verify the mechanism against installed source (LOAD-BEARING)

Apply `verify-framework-specifics-against-installed-source` (weight 3) — this lesson
originated here in docs-site Phase 1 exactly because WebFetch on Starlight's prose docs
lossily drops the real identifiers. Do NOT rely on WebFetch or model memory for the
mechanism. Verify against the installed packages under `docs-site/node_modules`:

- If you take the **Starlight component-override** route: confirm the real override slot for
  images/markdown content in `@astrojs/starlight@0.42.0`'s installed source (the actual
  component name and the `components:` config key shape), rather than assuming a name from a
  docs page. Starlight overrides a fixed set of named components — verify the exact name that
  wraps rendered markdown images exists in this version before wiring it.
- If you take the **rehype image-wrapper** route: confirm the astro `markdown.rehypePlugins`
  API shape against the installed `astro@7.3.2`, and wrap `img` nodes so a small client
  script can drive the zoom.

Pick whichever the installed source actually supports cleanly in this version; document which
you chose and the verbatim source evidence (file path under `node_modules` + the identifier)
in your handoff. If the version does not support the first choice, fall back to the other and
say so — do not force a mechanism the installed version does not expose.

## Constraints

- **Self-contained / no external assets.** The docs site is a static Netlify deploy; do not
  add a CDN `<script>`/`<link>`, a remote font, or a runtime fetch. Any lightbox JS + CSS is
  authored locally and bundled/inlined (a small hand-written client script + a `customCss`
  entry, or a tiny local dependency added to `docs-site/package.json` and bundled). Keep the
  drift-resistance spine — no new external dependency surface at runtime.
- **Applies to all docs images with zero per-page authoring.** The affordance must work for
  the existing plain `![]()` embeds without editing every page to wrap each image. Wiring it
  once (component override or rehype) is the whole point — do not require authors to adopt a
  new `<Zoom>` syntax on each embed.
- **Accessible + reduced-motion aware.** Keyboard-openable/closable (Escape to dismiss),
  focus handled, and any open/close transition gated behind `prefers-reduced-motion` (the
  project's determinism rule; captures set reduced-motion). Do not animate in a way that
  breaks a reduced-motion viewer.
- Minimal footprint: a lightbox, not a gallery/carousel. No captions system, no thumbnails
  grid — just click-to-enlarge, dismiss.

## docs-build

```bash
cd docs-site && npm run build
```

(Run `npm install` inside `docs-site` first if absent, and again if you add a local
dependency.) Must be green (`test-failures-never-out-of-scope`).

## Browser road-test (the [browser] gate — agent-browser on the MAIN thread)

Serve the built/dev docs site locally and drive it with agent-browser (reduced-motion set
first per the determinism rule). Record, as evidence the evaluator VERIFIES (not re-runs):
- Navigate to a docs page with a screenshot embed; click the image → a larger, readable
  popup opens (screenshot the open state).
- Dismiss via Escape and via click-outside → popup closes, focus returns.
- Confirm the enlarged image is genuinely more readable than inline (larger render).
Save screenshots to an absolute path and cite them in the evidence.

## Boundaries

- Wire the affordance once (astro.config.mjs + a local component/rehype + CSS/JS). Do NOT
  hand-edit every MDX page to wrap images. No plugin/source edits outside `docs-site/`.
- Do NOT run `git add` / `git commit`. Do NOT spawn sub-agents.

## Output

Write your implementation summary to `handoffs/generator-result.md` per
`.context/praxis/templates/handoff/generator-result.md`: the mechanism chosen and the
verbatim installed-source evidence that it exists in this Starlight/astro version, the
no-external-asset confirmation, the reduced-motion/accessibility handling, the docs-build
result, and the browser road-test evidence (open + dismiss screenshots). Record the
mechanism decision and any finding-corrects-assumption (e.g. the recon's "no components
override" state, or a first-choice mechanism the version did not support) as deviations
(`pre_approved: true`, `budget_counted: false`). Enumerate each prescribed lesson by id and
how it fired. Then write a process reflection to
`handoffs/process-reflection-generator.md` per
`.context/praxis/templates/handoff/process-reflection.md`.
