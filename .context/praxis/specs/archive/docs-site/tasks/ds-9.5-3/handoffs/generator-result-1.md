# Generator Result — ds-9.5-3: Blade/PHP synced code tabs

## What was implemented

Introduced Starlight's synced `<Tabs>` / `<TabItem>` pattern for the two pages
that carry a PHP/Blade section-template code block, on a single shared
`syncKey="theme-lang"` with verbatim `label="PHP"` / `label="Blade"` tabs so a
reader's chosen template language persists across pages via `localStorage`.

- `docs-site/src/content/docs/core-concepts/handles-and-blade.mdx` already
  showed BOTH forms under separate "### Plain PHP (starterkit-classic)" and
  "### Blade (a Sage theme)" headings — these were merged into one
  `<Tabs syncKey="theme-lang">` with the heading text folded into the tab
  intro prose (the "Plain PHP (starterkit-classic)" / "Blade (a Sage theme)"
  distinction now lives in one sentence per tab instead of a heading). The
  sentence noting `{!! $sekAttr !!}` is unescaped was preserved and moved into
  the Blade tab's intro prose.
- `docs-site/src/content/docs/getting-started/your-first-section.mdx` Step 2
  showed only the PHP `promo` template. It was wrapped in the same synced
  `<Tabs>`, and a Blade twin was authored as a faithful translation (see
  "Deviations from plan" below for the pre-approved authoring note).

Both files got the same import added immediately after frontmatter:

```mdx
import { Tabs, TabItem } from '@astrojs/starlight/components';
```

No other page in `docs-site/src/content/docs/` carries a PHP or Blade
section-template code block (see enumeration below), so no further pages were
touched.

## Step 1 — Verified Tabs-API facts (against installed source)

Read directly from `docs-site/node_modules/@astrojs/starlight/dist/user-components/Tabs.astro`
and `TabItem.astro`, plus the package's public export map, rather than trusting
prose docs or memory:

- **Import specifier**: `docs-site/node_modules/@astrojs/starlight/package.json`
  maps `"./components": "./dist/components.ts"`, and
  `docs-site/node_modules/@astrojs/starlight/dist/components.ts` contains
  `export { default as Tabs } from './user-components/Tabs.astro';` and
  `export { default as TabItem } from './user-components/TabItem.astro';`.
  So `import { Tabs, TabItem } from '@astrojs/starlight/components';` resolves
  correctly. This exact specifier is already used elsewhere in the repo —
  `docs-site/src/components/PremiumAside.astro:18` (`Aside`) and
  `docs-site/src/components/Premium.astro:15` (`Badge`) — confirming the
  convention independently.
- **Sync storage key**: `Tabs.astro`'s client-side `StarlightTabs` custom
  element (`#persistSyncedTabs`) writes
  `localStorage.setItem(this.#storageKeyPrefix + this.#syncKey, label)` where
  `#storageKeyPrefix = 'starlight-synced-tabs__'` — i.e. the storage key for
  `syncKey="theme-lang"` is literally `starlight-synced-tabs__theme-lang`. The
  inline restore script (rendered once per page, before the first synced tab
  set) reads the same key on `connectedCallback` to restore the persisted tab
  on page load — this is how cross-page sync survives navigation.
- **Label matching**: `StarlightTabs.#getTabLabel(tab)` returns
  `tab.textContent?.trim()`, and `#syncTabs` finds the matching tab on every
  *other* synced `<starlight-tabs>` instance on the page by comparing this
  trimmed label — matching is by rendered label text, not by index or a
  separate key. Confirmed both converted pages use `label="PHP"` /
  `label="Blade"` verbatim (no icons on these `<TabItem>`s, so no extra
  whitespace risk in `textContent`).

These facts are runtime-verified against the installed `@astrojs/starlight`
version in this repo, not assumed from upstream docs.

## Step 2 — Enumeration (completeness)

```
rg -n '^```(php|blade)' docs-site/src/content/docs/
```

| file:line | template? | disposition |
|---|---|---|
| `core-concepts/handles-and-blade.mdx:57` (php) | yes — hero section template, `$data`/`$sekAttr` contract | convert — merge with the blade block below into one `<Tabs>` |
| `core-concepts/handles-and-blade.mdx:74` (blade) | yes — same hero template, Blade form | convert — merged as above |
| `getting-started/your-first-section.mdx:85` (php) | yes — Step 2's `promo` section template | convert — wrap in `<Tabs>`, author the missing Blade twin |

Re-ran the grep without the line-start anchor (`rg -n '```(php|blade)'`,
un-anchored) to rule out fenced blocks indented inside an admonition (e.g.
`:::tip`) that the `^` anchor could miss — same three hits, no additional
matches. Also swept every remaining fenced code block across
`docs-site/src/content/docs/` for `js`/`yaml` fences that might be
mislabeled PHP/Blade under an admonition indent
(`rg -n '^\s+```' -g '*.mdx'`) — the only indented fences found are a `js`
lifecycle-hook block in `defining-sections/render-pipeline.mdx` and two
`yaml` blocks in `defining-sections/config-and-yaml.mdx` /
`getting-started/install.mdx`; none are PHP/Blade. The grep is exhaustive:
no fourth PHP/Blade template block exists anywhere in
`docs-site/src/content/docs/`.

**No-pair finding**: `docs-site/src/content/docs/defining-sections/render-pipeline.mdx`
(the page named in the task prompt, at its actual current path
`defining-sections/render-pipeline.mdx` — not `core-concepts/render-pipeline.mdx`
as a literal path read might guess) contrasts classic-PHP-vs-Blade rendering
entirely in prose under "## Classic PHP vs Blade" (lines 56–74) and carries
exactly one fenced code block, a `js` lifecycle-hooks snippet (lines 121–124,
`window.sekInit(container)` / `window.sekDestroy(container)`). It has no
PHP or Blade section-template code block, so per the task's scope rule it
received **no tabs** — confirmed by reading the full file, not by the grep
alone (the grep already shows zero php/blade hits for this file).

## Step 3 — Truthfulness pin for the authored Blade twin

`your-first-section.mdx`'s Blade twin (the `promo` template) mirrors
`handles-and-blade.mdx`'s reference Blade example exactly in convention:

- `$sekAttr` → `{!! $sekAttr !!}` (unescaped attribute string).
- `sek_text($data['x'] ?? '')` → `{!! sek_text($data['x'] ?? '') !!}`
  (unescaped, same reasoning — pre-escaped markup string).
- The `if (! defined('ABSPATH')) { exit; }` guard and `<?php ?>` wrapper are
  dropped in the Blade form, matching how `handles-and-blade.mdx`'s existing
  Blade example omits them (a Blade view is not directly web-accessible the
  way a raw `.php` include is).
- Element structure, classes (`class="promo"`, the
  `class="mx-auto max-w-[72rem] px-8 py-16"` wrapper div), and fields
  (`headline` in an `<h2>`, `intro` in a `<div>`) are identical between the
  PHP and Blade forms — only the templating syntax differs.

## Files changed

- `/data/projects/wp-component-editor/docs-site/src/content/docs/core-concepts/handles-and-blade.mdx`
  — added the `Tabs`/`TabItem` import after frontmatter; merged the "###
  Plain PHP (starterkit-classic)" / "### Blade (a Sage theme)" headings and
  their code blocks into one `<Tabs syncKey="theme-lang">` with
  `<TabItem label="PHP">` / `<TabItem label="Blade">`; preserved the
  `{!! $sekAttr !!}` unescaped-attribute sentence inside the Blade tab.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/getting-started/your-first-section.mdx`
  — added the same import; wrapped Step 2's PHP `promo` template in
  `<Tabs syncKey="theme-lang">` with a `<TabItem label="PHP">`; authored a
  faithful Blade twin in a new `<TabItem label="Blade">` per the truthfulness
  pin above; adjusted the trailing prose sentence about the `ABSPATH` guard
  to note it's PHP-form-only (Blade omits it, same as the reference page).

No other files were touched. `your-first-section.mdx`'s content otherwise
reflects ds-9.5-2's prior edits (the `make` block removed, paths rewritten to
`wp-content/themes/…`) exactly as read at runtime — this task's change is
orthogonal (only Step 2's PHP block → synced tabs).

## Deviations from plan

(a) **render-pipeline.mdx no-pair finding** — confirmed
`defining-sections/render-pipeline.mdx` has no PHP/Blade section-template
code block (js-only lifecycle snippet; the PHP-vs-Blade contrast is prose).
No tabs were added there. `pre_approved: true`, `budget_counted: false` — this
finding corrects the task premise per the task's own instruction, it does not
consume iteration budget.

(b) **Authored Blade twin for `your-first-section.mdx`** — the page showed
only the PHP `promo` template; a Blade twin was authored following the
truthfulness pin (Step 3 above), faithfully translating the shown PHP.
`pre_approved: true`, `budget_counted: false` — sanctioned at task creation
per the task prompt's Step 2 instructions ("wrap it in the same synced
`<Tabs>` and author the missing twin").

No other deviations. The plan (Step 1 verify → Step 2 enumerate → Step 3
truthfulness pin → Step 4 convert → Step 5 build → Step 6 browser road-test)
was followed as written.

## Step 5 — docs-build

```
cd docs-site && npm run build
```

Ran with `node_modules` already present (no `npm install` needed). Build
completed with exit code 0 — 33 pages built, no errors. (One pre-existing,
unrelated warning appears —
`[WARN] [content] Entry docs → 404 was not found.` — present before this
task's changes and orthogonal to the Tabs/TabItem conversion; the build is
green.)

## Step 6 — Browser road-test

Recorded separately in `handoffs/validation-evidence.md` per the task's
instruction, including screenshots under `handoffs/screenshots/` and the two
determinism md5 hashes.

## Lessons applied

- **`verify-framework-specifics-against-installed-source`** (weight 3,
  explicitly cited in the task prompt) — applied by reading
  `Tabs.astro`/`TabItem.astro` and `components.ts`/`package.json` from
  `docs-site/node_modules/@astrojs/starlight/` directly rather than trusting
  Starlight's upstream prose docs or training-data memory of the API. This
  surfaced the exact storage-key format (`starlight-synced-tabs__<syncKey>`)
  and the label-matching mechanism (`textContent.trim()`), both load-bearing
  for the cross-page-sync road-test in Step 6.
- **`enumerate-then-reconcile-for-completeness-contracts`** (index, not
  explicitly prescribed but relevant to the task's completeness claim) —
  applied by running the grep un-anchored and re-sweeping all indented
  fences to independently confirm no fourth PHP/Blade block exists, rather
  than trusting the three hits from the anchored grep alone as exhaustive.
- **`spec-assumption-verification`** — the task prompt names
  `render-pipeline.mdx` without a directory prefix as a page-with-no-pair;
  verified its actual live path (`defining-sections/render-pipeline.mdx`,
  not `core-concepts/render-pipeline.mdx`) and its live content (prose
  contrast + one js block) by reading the file directly, rather than taking
  the prompt's description at face value.
- **`test-failures-never-out-of-scope`** — the docs-build was run to
  completion and confirmed exit 0 before considering the task done; no
  build errors were deferred or waived.
- **`handoff-runtime-read`** — re-read the live `your-first-section.mdx` at
  runtime (not the task-prompt's embedded excerpt) to confirm it already
  reflects ds-9.5-2's edits (the `make` block removed, `wp-content/themes/…`
  paths) before editing Step 2's code block, per the task's explicit
  boundary note.
