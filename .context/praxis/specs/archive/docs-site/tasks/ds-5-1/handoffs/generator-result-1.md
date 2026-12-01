# Generator Result — ds-5-1 (iteration 1)

## 1. What was implemented

Authored the **Getting Started** and **Core Concepts** documentation content for
the SEK docs site (eight Starlight MDX pages, over their ds-2-1 stubs, in place),
and validated the "your first section" walkthrough **live** against the free
showcase via `agent-browser`.

**Getting Started (2 pages):**
- `install.mdx` — both install paths: the **starter-kit path** (activate plugin +
  pre-wired theme) and the **plugin-only path** (add `.sek.yml`, create the
  sections + post-type dirs, author a section, configure a post type). States
  prerequisites and the local Docker flow (`make up/isAccessible/permalinks
  SITE=free`) with the `SITE=free` footgun called out.
- `your-first-section.mdx` — the end-to-end walkthrough: config → template →
  registration → edit → render, written against the real
  `hero.yaml`/`hero.php`/`main.yaml`/`.sek.yml` shape (the `blocks/<handle>.yaml`
  + `blocks/<handle>.php` pair, dotted `templatePath`, the `$data` + `$sekAttr`
  render contract, registration into the post-type `sections:` list, `.sek.yml`
  opt-in). Prerequisites stated explicitly with no hidden ones.

**Core Concepts (6 pages):**
- `sections-and-fields.mdx` — section type vs section instance, field type vs
  field; cites **43 field types "at the time of writing"** pointing at the
  generated catalogue rather than freezing a bare count (never README's stale
  32).
- `config-as-source-of-truth.mdx` — SEK's thesis: structure in git-versioned
  YAML, values-only in `_sek_data`; no DB drift, structure-changes-are-code,
  portability, safety net.
- `handles-and-blade.mdx` — handles connect config→template; `templatePath`
  dotted path; the `$data`/`$sekAttr` contract in **both** plain PHP and Blade;
  output helpers; why handle-not-label.
- `reconciliation.mdx` — on-mount reconciliation: defaults for missing, preserve
  removed as lost values, auto-recover re-added, template-path updates; matches
  by handle; recurses the config tree.
- `lost-values.mdx` — lost values / Inactive Fields panel; automatic recovery;
  the payoff of config-as-source-of-truth.
- `global-sections.mdx` (**Premium-badged**) — shared single instance across
  pages; uses the ds-2-2 `<Premium />` / `<PremiumAside>` idiom; strictly
  product-tier label, zero build-flag / gating / licensing language.

**Build gate:** `cd docs-site && npm run build` exits clean — 35 pages built,
all 8 new pages included. (The only warning is the pre-existing
`@astrojs/sitemap` "requires `site`" notice, unrelated to this task.)

**Live walkthrough:** reproduced end to end against `starterkit-classic` on the
free stack; the throwaway `docs-demo` section appeared in the add-section picker,
was added, took a value, saved, and rendered on the live front end at
`/starterkit-showcase/`. Full transcript, screenshots, and before/after
git-status proof in `handoffs/validation-evidence.md`.

## 2. Files changed

Content pages (all authored in place over ds-2-1 stubs; frontmatter convention —
`title` + `description` only — preserved; no `sidebar`/`order`/`template` keys
added):

- `docs-site/src/content/docs/getting-started/install.mdx`
- `docs-site/src/content/docs/getting-started/your-first-section.mdx`
- `docs-site/src/content/docs/core-concepts/sections-and-fields.mdx`
- `docs-site/src/content/docs/core-concepts/config-as-source-of-truth.mdx`
- `docs-site/src/content/docs/core-concepts/handles-and-blade.mdx`
- `docs-site/src/content/docs/core-concepts/reconciliation.mdx`
- `docs-site/src/content/docs/core-concepts/lost-values.mdx`
- `docs-site/src/content/docs/core-concepts/global-sections.mdx`

Walkthrough throwaway fixture — **authored then reverted, netting zero fixture
changes**: `blocks/docs-demo.yaml`, `blocks/docs-demo.php`, and one `main.yaml`
registration line were created for the live test and hand-reverted afterward.
`git status --porcelain site/web/app/themes/starterkit-classic/` is empty.

Handoff artefacts (not source): `handoffs/validation-evidence.md`,
`handoffs/screenshots/0{1,2,3}-*.png`, this file, and
`handoffs/process-reflection-generator.md`.

No edits to the sidebar config, other parts' stubs, or the field-types reference
pages.

## 3. Deviations

**No deviations.** No environment friction beyond the known, documented
`SITE=free` requirement; every walkthrough step ran with none deferred.

**AVL A4 disposition — CONFIRMED.** "getting-started reproduces against
starterkit-classic with no hidden prerequisites" holds: the walkthrough
reproduced using only the prose-stated prerequisites (plugin active, theme +
`.sek.yml`, `page` post type configured, docker up + `make permalinks SITE=free`,
demo seeded). No undocumented prerequisite surfaced. Evidence in
`handoffs/validation-evidence.md` §AVL A4.

## 4. Lessons applied

- **`fixture-isolation-for-round-trip-tests` (weight 5)** — the walkthrough
  writes a throwaway section to the committed `starterkit-classic` fixture (the
  browser-path corruption the lesson guards). Applied via the throwaway
  `docs-demo` handle (confirmed non-existent before writing), then a **hand
  revert** using Edit (`main.yaml` line) + `rm` (untracked `.yaml`/`.php`), never
  `git checkout` (which the destructive-git classifier denies). Proven by the
  empty `git status --porcelain site/web/app/themes/starterkit-classic/` after
  revert, recorded before/after in the evidence file. The seeded page was also
  restored (demo section removed + re-saved) so no orphan lingers in `_sek_data`.
- **`live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4)**
  — the walkthrough was validated with `agent-browser` in the main thread; **no
  Playwright spec** was authored inside this task. A section-authoring regression
  spec, if ever wanted, is a separate downstream task against a synthetic
  fixture.
- **`test-failures-never-out-of-scope` (weight 5, universal)** — treated the
  `npm run build` gate as load-bearing; it exits clean (green), with the only
  warning being the unrelated pre-existing sitemap notice. No red gate passed
  through.
- **`spec-assumption-verification` (weight 3, universal)** — did not trust
  README's stale "32 field types"; cited **43 at the time of writing** verified
  against the field-types catalogue, and framed as a set-reference rather than a
  frozen count. Authored the walkthrough prose against the **live**
  `hero.yaml`/`hero.php`/`main.yaml`/`.sek.yml` read at runtime, not remembered
  facts.
- **MDX comment hazard (ds-3-2 precedent)** — no live `{/* */}` comments were
  used to show MDX-comment examples; not triggered this task, but the build
  confirms no `mdx-jsx:unexpected-character` regression.
