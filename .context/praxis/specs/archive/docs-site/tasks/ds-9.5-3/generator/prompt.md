# Generator — ds-9.5-3: Blade/PHP synced code tabs

You are a generator introducing Starlight's synced `<Tabs>` / `<TabItem>` pattern into
the docs so that section-template examples shown in plain-PHP or Blade become a single
synced pair, and a reader's choice of template language persists across every page.

Working directory: `/data/projects/wp-component-editor/`.

## What "convert" means here (scope)

A **section-template example** is a code block that renders the `$data` / `$sekAttr`
contract — it has a natural plain-PHP form (`<?= sek_text(...) ?>`) and a Blade form
(`{!! sek_text(...) !!}`). Only these get tabbed. For each such example:

- If the page shows BOTH forms today (as `handles-and-blade.mdx` does, under separate
  "Plain PHP" / "Blade" headings), MERGE them into one `<Tabs syncKey="theme-lang">`
  with a `<TabItem label="PHP">` and a `<TabItem label="Blade">`, folding the two
  prose headings into the tab labels.
- If the page shows only ONE form (as `your-first-section.mdx` shows only the PHP
  `promo` template), wrap it in the same synced `<Tabs>` and **author the missing twin**
  as a faithful translation (see the truthfulness pin).

Code blocks that are NOT section templates — YAML config, `bash`, `js` lifecycle
hooks, a `add_filter('sek/render_mode', …)` PHP one-liner, and so on — are left exactly
as they are. Do not force a PHP/Blade pair onto a block that has no dual form. A page
with no section-template code block (render-pipeline.mdx contrasts classic-vs-Blade in
**prose** and carries only a `js` block) gets NO tabs — do not fabricate a pair there.

## Step 1 — Verify the Starlight Tabs API against installed source (load-bearing)

Apply lesson `verify-framework-specifics-against-installed-source` (weight 3). Before
writing any `<Tabs>`, Read the installed component source and confirm the exact
contract — do NOT trust prose docs or memory:

- `docs-site/node_modules/@astrojs/starlight/dist/user-components/Tabs.astro` and
  `TabItem.astro`. Confirm at runtime:
  - The public import is `import { Tabs, TabItem } from '@astrojs/starlight/components';`
    (confirm this specifier resolves — the `dist/user-components/` path is the internal
    location; the package's `components` export is the public entry). If the import
    specifier differs in the installed version, follow the installed source.
  - `<Tabs syncKey="…">` renders synced tabs whose active choice is persisted in
    `localStorage` under the key `starlight-synced-tabs__<syncKey>`.
  - Sync matching is by **tab label text** (`textContent.trim()`), so tabs that must
    sync across pages MUST use **identical labels**. Use `label="PHP"` and
    `label="Blade"` verbatim on every converted page, and the single syncKey
    `"theme-lang"` everywhere, or the cross-page sync silently won't match.

Record the verified facts (import specifier, syncKey storage key, label-matching) in
your handoff.

## Step 2 — Enumerate the real targets (completeness)

Enumerate every PHP/Blade section-template code block across `docs-site/src/content/`:

```bash
rg -n '^```(php|blade)' docs-site/src/content/docs/
```

For each hit, Read the surrounding block and classify it: section-template (convert)
vs not-a-template (leave). Reconcile the list in your handoff (`file:line | template? |
disposition`). Known targets at authoring time:

- `docs-site/src/content/docs/core-concepts/handles-and-blade.mdx` — the canonical pair
  (a `php` block under "### Plain PHP (starterkit-classic)" and a `blade` block under
  "### Blade (a Sage theme)"). Merge into one synced `<Tabs>`.
- `docs-site/src/content/docs/getting-started/your-first-section.mdx` — Step 2 shows the
  PHP `promo` template only. Wrap it in synced `<Tabs>` and author the Blade twin.

Do not assume the list is exhaustive from this prompt — the grep is authoritative. If
another `php`/`blade` template block exists, convert it too, on the same syncKey/labels.

## Step 3 — Truthfulness pin for authored twins

Any Blade twin you author must be a faithful translation of the shown PHP (and vice
versa), matching the render contract documented in `handles-and-blade.mdx`:

- `<?= sek_text($data['x'] ?? '') ?>` ↔ `{!! sek_text($data['x'] ?? '') !!}` (the
  `$sekAttr` attribute and `sek_text()` output use Blade's unescaped `{!! !!}` because
  they are pre-escaped attribute/markup strings — confirm this against the existing
  Blade example in `handles-and-blade.mdx`, which is the reference form).
- Drop the `if (! defined('ABSPATH')) { exit; }` guard and `<?php ?>` wrapper in the
  Blade form (Blade views are not directly web-accessible the way a raw `.php` include
  is) — mirror exactly how the existing `handles-and-blade.mdx` Blade example omits it.
- Keep the two forms semantically identical: same element structure, same classes, same
  fields. Only the templating syntax differs.

The Blade example in `handles-and-blade.mdx` is your reference for correct Blade syntax;
read it and mirror its conventions. Do not invent Blade idioms not already used there.

## Step 4 — Convert

For each target page:

1. Add the import once, immediately after the frontmatter block:
   ```mdx
   import { Tabs, TabItem } from '@astrojs/starlight/components';
   ```
2. Replace the paired/single template block(s) with:
   ```mdx
   <Tabs syncKey="theme-lang">
     <TabItem label="PHP">
     ```php
     …the PHP template…
     ```
     </TabItem>
     <TabItem label="Blade">
     ```blade
     …the Blade template…
     ```
     </TabItem>
   </Tabs>
   ```
   Keep blank lines around the fenced code blocks inside each `<TabItem>` (MDX requires
   them). Keep the surrounding explanatory prose; only the code presentation changes.
3. In `handles-and-blade.mdx`, fold the "### Plain PHP (starterkit-classic)" and
   "### Blade (a Sage theme)" headings into the tabs — the labels carry that
   distinction now. Preserve the sentence noting `{!! $sekAttr !!}` is unescaped
   (move it into the Blade tab or the intro prose, whichever reads better).

Use `syncKey="theme-lang"` and labels `PHP` / `Blade` identically on every page.

## Step 5 — docs-build

```bash
cd docs-site && npm run build
```

(Run `npm install` inside `docs-site` first if `node_modules` is absent.) The build
must be green — MDX mis-nesting of `<Tabs>`/`<TabItem>` or a bad fence will fail here.
Per `test-failures-never-out-of-scope`, fix any breakage; never hand a red build on.

## Step 6 — Browser road-test (record evidence; agent-browser on the MAIN thread)

The `browser` gate for this task is a **recorded agent-browser road-test** that the
evaluator VERIFIES (it does not re-run — a dispatched subagent auto-denies
`agent-browser`). Run the road-test yourself on the main thread and record the evidence
to `handoffs/validation-evidence.md`. Serve the built docs (`cd docs-site && npm run
preview`, or `npm run dev`) and drive `agent-browser` against localhost:

1. `agent-browser set media reduced-motion` first (determinism).
2. Open a converted page (e.g. `/core-concepts/handles-and-blade/`), `snapshot -i`,
   confirm the tabs render with PHP + Blade labels and the PHP panel is active by
   default.
3. Click the **Blade** tab. Confirm the Blade panel shows. Read
   `localStorage['starlight-synced-tabs__theme-lang']` (via an `agent-browser` eval)
   and confirm it is `"Blade"`.
4. Navigate to the OTHER converted page (`/getting-started/your-first-section/`) and
   confirm its tab set opens on **Blade** (cross-page site-wide sync via localStorage).
5. Determinism: capture the same unchanged state twice and record equal `md5sum`s.

Record each step's outcome, the localStorage read, and the two md5 hashes in
`handoffs/validation-evidence.md`, citing screenshots by absolute path (save under
`handoffs/screenshots/`). If a shot or step cannot be produced, log why — never
fabricate evidence.

## Boundaries

- Convert ONLY section-template code blocks. Do not tab YAML/bash/js/filter blocks.
- Do not edit pages that have no section-template code block. If you verify
  render-pipeline.mdx (or any named page) has no such block, record that as a finding —
  do not add tabs there.
- `your-first-section.mdx` is also edited by ds-9.5-2 (getting-started scope hygiene).
  This task **depends on ds-9.5-2** (explicit edge in `tasks/index.yaml`), so ds-9.5-2
  has already run. Read the LIVE file (handoff-runtime-read) — it already reflects
  ds-9.5-2's edits (the `make` block removed, paths rewritten to `wp-content/themes/…`).
  Your change is orthogonal (Step 2's PHP block → synced tabs); do not revert ds-9.5-2's
  edits.
- Do NOT spawn sub-agents. Do NOT run `git add`/`git commit`.

## Output

Write your implementation summary to `handoffs/generator-result.md` per
`.context/praxis/templates/handoff/generator-result.md`, including the enumeration
reconcile table and the verified Tabs-API facts. In "Deviations from plan", record:
(a) the render-pipeline (and any other named-but-pairless page) no-pair finding as
`pre_approved: true`, `budget_counted: false` (a finding that corrects the task
premise); and (b) the authored Blade twin(s) for single-form pages as
`pre_approved: true`, `budget_counted: false` (sanctioned at task creation). Write the
browser evidence to `handoffs/validation-evidence.md`. After the work, write a process
reflection to `handoffs/process-reflection-generator.md` per
`.context/praxis/templates/handoff/process-reflection.md`.
