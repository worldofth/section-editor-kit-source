# Walkthrough Validation Evidence — ds-5-1

Live reproduction of the "your first section" walkthrough against the **free**
showcase (`starterkit-classic`), run in the main conversation thread via
`agent-browser`. Every step below was executed live; nothing is inferred.

## Environment bring-up

```
make up SITE=free              → all 4 containers started (sek_free_{mysql,nginx,php_cli,php_fpm})
make isAccessible SITE=free    → OK: https://free.sek.dev.tom-hopkins.com returned HTTP 200
make permalinks SITE=free      → permalink_structure set to /%postname%/ and rewrite rules flushed
make ps SITE=free              → all containers Up
```

`SITE=free` was passed explicitly on `make permalinks` (Makefile defaults to
premium). The pretty permalink flush is confirmed downstream by the front-end
URL resolving at `/starterkit-showcase/` (Step "render").

## Fixture staging (throwaway section)

Confirmed `docs-demo` was **not** an existing theme handle before writing
(`ls blocks/ | rg docs-demo` → not present).

- Authored `site/web/app/themes/starterkit-classic/blocks/docs-demo.yaml`
  (handle `docs-demo`, one required `headline` text field, `templatePath:
  blocks.docs-demo`).
- Authored `site/web/app/themes/starterkit-classic/blocks/docs-demo.php`
  (echoes `$sekAttr` on the root `<section>`, renders `$data['headline']` via
  `sek_text()`, guards `ABSPATH`).
- Registered the handle by appending `- docs-demo` to `main.yaml`'s
  `page_tabs.content_tab.content` `sections:` list.

**Baseline before staging:** `git status --porcelain
site/web/app/themes/starterkit-classic/` → empty (clean).

## Browser road-test

Discipline: `agent-browser set media reduced-motion` was issued first, before
any navigate/screenshot. `snapshot -i` preceded every interaction; all clicks
used `@ref` handles from the snapshot, never label text. Screenshots used
`--full` before an **absolute** output path under `handoffs/screenshots/`.

| # | Action | Observation |
|---|--------|-------------|
| 1 | `set media reduced-motion` | Done (determinism gate satisfied) |
| 2 | Navigate `wp-login.php`, fill `admin`/`admin`, submit | Logged in |
| 3 | Navigate Pages list → edit **Fieldwork** (post 4) | SEK editor mounted |
| 4 | Click **Add a section** | Picker opened |
| 5 | Inspect picker | **"Add Docs Demo section"** present alongside Hero…Callout — the throwaway section resolved from config |
| 6 | Screenshot picker | `01-add-section-picker-docs-demo.png` |
| 7 | Click **Add Docs Demo section** | Section inserted; **Headline \*** input rendered |
| 8 | Fill Headline = `Docs walkthrough — ds-5-1 live validation` | Value set |
| 9 | Screenshot section w/ value | `02-docs-demo-section-with-value.png` |
| 10 | Click **Update** | Page saved (`_sek_data` written) |
| 11 | Click **View page** | Front end at `https://free.sek.dev.tom-hopkins.com/starterkit-showcase/` |
| 12 | Inspect front-end DOM | `<h2>` "Docs walkthrough — ds-5-1 live validation" present — **section rendered** |
| 13 | Screenshot front end | `03-docs-demo-rendered-frontend.png` (heading visible above footer) |

**Result:** the new section (a) appeared in the add-section picker, (b) was
addable, (c) accepted and saved a value, and (d) rendered on the live front end
through its template — the full config → template → registration → edit → render
chain, validated live.

## Fixture revert (hard constraint)

1. Re-opened Fieldwork (post 4), removed the **Docs Demo** section (Confirm
   remove), clicked **Update** → page saved without the demo section. Front-end
   re-check of `/starterkit-showcase/` → the `ds-5-1 live validation` heading is
   gone (grep count 0). The seeded showcase is restored to its prior state (no
   dangling orphan left in `_sek_data`).
2. Hand-reverted the theme fixture via Edit/rm (no `git checkout`):
   - Removed the `- docs-demo` line from `main.yaml` (Edit, back to the exact
     prior `find-us` / `callout` tail).
   - Deleted `blocks/docs-demo.yaml` and `blocks/docs-demo.php` (untracked
     files; `rm`).

**After revert:** `git status --porcelain
site/web/app/themes/starterkit-classic/` → **empty** (clean). The committed
fixture is byte-identical to its pre-test state.

## Deferred steps

None. Every walkthrough step ran; no step was deferred or skipped.

## AVL A4 disposition

**A4 — "getting-started reproduces against starterkit-classic with no hidden
prerequisites" — CONFIRMED.** The walkthrough reproduced end to end using only
the prerequisites the prose states (plugin active, theme active + `.sek.yml`,
`page` post type configured via `main.yaml`, docker up + `make permalinks
SITE=free`, demo content already seeded). No undocumented prerequisite was
needed; the one non-obvious footgun (the `SITE=free` requirement on
`make permalinks`) is stated explicitly in both `install.mdx` and
`your-first-section.mdx`.
