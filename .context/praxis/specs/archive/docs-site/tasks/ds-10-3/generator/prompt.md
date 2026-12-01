# Generator — ds-10-3: Global sections content depth (+ seeded captures)

You are a generator adding depth to the global-sections documentation and capturing two new
screenshots that show global sections working. Global sections are a premium feature; today
the docs describe the `global-section` field type and where instances are authored, but they
do NOT document how an author enables global sections in their theme, and they show only the
admin list screen — not the global-section edit experience or the field in a page edit.

Working directory: `/data/projects/wp-component-editor/`.

## Deliverable 1 — document the global.yaml enablement (NET-NEW prose)

An author enables global sections in a theme by placing a `global.yaml` in the theme's
`config/post-types/` folder (the same folder that holds `page.yaml` / `main.yaml`). This is
currently undocumented — the only `global.yaml` mention in the docs tree is incidental
(`schema-evolution/changing-config-safely.mdx:86`, an error-diagnosis example).

**Verify the mechanism against source before writing it (config-enablement, weight 1).** The
enablement coordinate must resolve to a real runtime handle, not an assumed one:
- Read the premium plugin `section-editor-kit-pro`'s config loading —
  `ConfigLoader::getGlobalContentTypeConfig()` (note: it explicitly does NOT fall back to
  `main`, unlike `getConfigForPostType`) and how a `global.yaml` under `config/post-types/`
  registers the Global Sections content type / admin surface.
- Read ds-9.5-4's capture handoff (`Glob 'tasks/ds-9.5-4/handoffs/generator-result-*.md'`,
  latest) — it added a temporary `global.yaml` to open the Global Sections admin gate for its
  capture, so it documents exactly what the file does and where it lives. Ground your prose
  in that lived evidence.

Add the enablement prose to `defining-sections/global-sections-authoring.mdx` (the dev-track
authoring page), and cross-reference from `core-concepts/global-sections.mdx` if a concept
sentence is warranted. State plainly: what file, where it lives, what it turns on (the
Global Sections admin list + edit screens), and how it relates to the `global-section` field
type an author adds to a post type's sections (the field is the picker; `global.yaml` is what
makes global-section instances authorable).

### PRODUCT-TIER PIN (load-bearing — do not violate)

Document `global.yaml` as **theme-author authoring enablement** — how an author turns global
sections on in their own theme config, exactly parallel to how `main.yaml`/`page.yaml`
configure a post type. Do NOT describe it as a premium build-flag, feature-flag group,
cross-plugin gating mechanism, or "the switch that unlocks the premium tier." The badge
answers only "free or premium download"; the prose never explains how the tier split is
built. After writing, sweep your added prose for gating exposition
(`global.yaml`-as-build-gate, `registerMenu`, feature-flag/`__FEATURE`, "unlocks premium")
and confirm zero. This is the same discipline the ds-4-2/ds-6-1 reviews enforced; a leak here
is the primary failure mode of this task.

## Deliverable 2 — two new seeded captures

Capture on the PREMIUM showcase (`make up SITE=premium`, domain `sek.dev.tom-hopkins.com`;
the premium theme needs its build — see `commands.json` and prior capture handoffs). Follow
the capture discipline from `docs-site/src/assets/screenshots/RECIPE.md` and
`commands.json` `browser-testing.screenshot`: `agent-browser set media reduced-motion` FIRST;
`agent-browser screenshot --full <ABSOLUTE path>` (the `--full`/`-f` flag BEFORE an ABSOLUTE
path — `--full-page` and repo-relative paths both fail silently); `snapshot -i` before
interacting; scope wysiwyg with `-s`.

Two shots, each into `docs-site/src/assets/screenshots/`:
1. **global-section edit screen with ≥2 nested sections** — the Global Sections admin edit
   view showing a global section that contains at least two nested sections (so the reader
   sees global sections are themselves composed of sections).
2. **global-section field in a page edit** — the SEK page editor showing a `global-section`
   field in use (the picker + a selected global section rendering in context).

Seed whatever content is needed (a `global.yaml`, a global-section instance with two nested
sections, a page using the global-section field). Per
`fixture-isolation-for-round-trip-tests` (weight 5, browser-path clause) and
`live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4): this is
agent-browser on the MAIN thread, and every seeded fixture / temporary `global.yaml` is
throwaway — hand-revert via Read + Edit (expect a `git checkout` denial), and confirm
`git status --porcelain -- site/ docker/` is empty at task end (mirror ds-9.5-4's
temporary-global.yaml removal).

Add a manifest record for each new shot to
`docs-site/src/assets/screenshots/manifest.yaml` (`id`, `description` [product-tier label
only — "a premium-download feature", no gating mechanics], `source` [url, viewport, selector,
reducedMotion], `path`, `consumedBy`). Embed each shot into its `consumedBy` page(s) with
prose explaining what the image shows, and set `consumedBy` to match. Keep the manifest a
clean two-way index: every new record embedded exactly where it declares, and nowhere else.

## docs-build

```bash
cd docs-site && npm run build
```

(Run `npm install` inside `docs-site` first if absent.) Must be green
(`test-failures-never-out-of-scope`); a broken embed path or dangling link fails here.

## Record the capture evidence

Write a `validation-evidence.md` (or the section of your handoff) recording, per shot: the
exact `agent-browser` commands run (reduced-motion set first, absolute screenshot path), the
seeding done and its revert, the determinism note, and the final
`git status --porcelain -- site/ docker/`. The evaluator VERIFIES this evidence and does NOT
re-run the capture.

## Boundaries

- Edit only the two global-sections docs pages, the manifest, and add the two PNGs. No
  plugin/source edits (reading the premium plugin for verification is fine). No new pages.
- Do NOT run `git add` / `git commit`. Do NOT spawn sub-agents.

## Output

Write your implementation summary to `handoffs/generator-result.md` per
`.context/praxis/templates/handoff/generator-result.md`: the verified global.yaml enablement
facts (cite the premium plugin source + ds-9.5-4 handoff), the product-tier sweep result
(zero gating exposition), the two new manifest records + their embeds, the capture evidence,
and the docs-build result. Record the net-new enablement documentation and any
finding-corrects-assumption as deviations (`pre_approved: true`, `budget_counted: false`).
Enumerate each prescribed lesson by id and how it fired. Then write a process reflection to
`handoffs/process-reflection-generator.md` per
`.context/praxis/templates/handoff/process-reflection.md`.
