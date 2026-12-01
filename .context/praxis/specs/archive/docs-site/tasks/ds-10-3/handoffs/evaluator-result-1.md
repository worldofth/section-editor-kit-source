# Evaluator Result: ds-10-3

Template: adapted `evaluator/prompt-markdown-with-browser-roadtest.md` §
"Adaptation: PNG / captured-asset deliverables" (captured-asset deliverable +
docs-build gate, per this task's own `evaluator/prompt.md`).

# Mechanical Results
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: passed
  browser: passed
  overall: passed

## Phase 1 — Mechanical gate (docs-build)

`cd docs-site && npm run build` — exit 0. `33 page(s) built in 1.24s`, all 25
manifest images optimized (23 reused from cache + the 2 new ones reused from
the generator's own prior build-cache entry, confirming no drift since the
generator's run). Only pre-existing, unrelated warnings present (`Entry docs
→ 404 was not found`; sitemap `site:` config warning) — neither references
any file this task touched. `docs-build` gate: **passed**.

## Phase Br — Capture-manifest two-way reconciliation (VERIFIED, not re-run)

1. **Both new records exist** in `docs-site/src/assets/screenshots/manifest.yaml`:
   `premium-global-section-edit-nested` (edit screen, 2 nested sections: Hero
   + Call to Action) and `editor-global-section-field` (global-section field
   in a page edit). Both have a present PNG at their recorded `path`.
2. **Non-zero size** — confirmed via `ls -l`:
   - `premium-global-section-edit-nested.png` — 74 KB (73,904 bytes, matches
     handoff)
   - `editor-global-section-field.png` — 114 KB (114,488 bytes, matches
     handoff)
   Neither is 0/near-zero bytes.
3. **Two-way index** — grepped both new filenames across
   `docs-site/src/content/docs/`: each appears exactly once, both in
   `defining-sections/global-sections-authoring.mdx`, matching each record's
   sole `consumedBy: [defining-sections/global-sections-authoring]` entry. No
   orphan, no under/over-wiring.
4. **Determinism + fixture isolation recorded** — the generator's handoff
   records `agent-browser set media reduced-motion` run once at session
   start, before any navigation, carried for the whole session (both shots
   taken in one continuous session, no intervening `close`). The final
   revert log shows `git status --porcelain -- site/ docker/` → empty,
   confirmed *after* the gate-closed re-check. Independently re-ran
   `git status --porcelain -- site/ docker/` at evaluation time: **empty**.
   The full repo `git status --porcelain` shows only the expected docs-site
   content/manifest/PNG changes plus this task's own handoff files — no
   leftover `site/`/`docker/` diff. `diff --stat -- site/ docker/` is also
   empty. All seeded fixtures (temporary theme `global.yaml`, one DB row, one
   throwaway page) were confirmed reverted in the handoff's own revert
   transcript (file removed, DB row deleted with rows-affected count,
   post hard-deleted, gate re-confirmed closed with a 404-equivalent "not
   allowed" error).

Phase Br outcome: **passed**.

## Phase Po — Product-tier discipline

```
rg -ni 'build[- ]flag|feature[- ]flag|__FEATURE|registerMenu|unlocks|global\.yaml.*(gate|gating|enable the premium)|premium tier is (built|gated)' docs-site/src/content/docs/defining-sections/global-sections-authoring.mdx docs-site/src/content/docs/core-concepts/global-sections.mdx docs-site/src/assets/screenshots/manifest.yaml
```

Zero hits. `global.yaml` is framed throughout as theme-author authoring
enablement ("configures the reserved Global Sections content type exactly
the way `main.yaml` configures the `main` post type... an ordinary post-type
config file, not a separate switch or setting screen"), never as a build/
feature gate. No `registerMenu`, no `__FEATURE`, no "unlocks" language. Phase
Po: **clean, passed**.

## Phase Q — Enablement truthfulness + prose quality

Read `site/web/app/plugins/section-editor-kit/includes/ConfigLoader.php`
directly (lines 80–93 `getConfigForPostType`, lines 95–140
`getGlobalContentTypeConfig`) and
`site/web/app/plugins/section-editor-kit-pro/includes/AdminPages.php`
(`registerMenu`/`$globalConfig` gate at lines 27–70, `globalSectionsEnabled`
flag at line 369) to independently verify every factual claim in the new
prose:

- **No `main`-fallback for `global`**: confirmed —
  `getConfigForPostType()` (line 84) falls back to `'main'` when the
  requested post type resolves to null; `getGlobalContentTypeConfig()`
  (line 112–118) calls `getPostTypeConfig('global')` directly and returns
  `null` with no fallback branch. The docs' claim ("Unlike `main.yaml`,
  there's no fallback here... an absent `global.yaml` means there is no
  global-sections content type at all, not a default one") is **truthful**
  and matches the doc-block comment in source verbatim in spirit ("Unlike
  `main.yaml`, the global-sections content type does not fall back to
  `main`").
- **Directory placement**: confirmed — no special-cased path;
  `getPostTypeConfig('global')` reads `global.yaml` from the same
  `postTypes:`-resolved directory as every other post-type config.
- **`sections`-field requirement**: confirmed — `getGlobalContentTypeConfig()`
  lines 120–132 throws `RuntimeException` unless a `type: sections` field is
  present.
- **Globals-can't-reference-globals constraint**: confirmed —
  `validateNoGlobalSectionTypes()` call at line 137.
- **What presence unlocks (end-user-visible only)**: confirmed against
  `AdminPages.php` — `registerMenu()` gates the Global Sections admin pages
  on `$this->globalConfig !== null` (line 70), and `globalSectionsEnabled`
  (line 369, `$this->globalConfig !== null`) is the flag consumed by the
  Add Section picker's Global Sections tab. The docs state only the
  observable consequence ("the Global Sections admin list and edit screens
  become available") and never name `registerMenu()` or the
  `$globalConfig !== null` internal gate check — correctly excluded per the
  Product-tier discipline (Phase Po).
- **Cross-check against ds-9.5-4's handoff**
  (`tasks/ds-9.5-4/handoffs/generator-result-1.md`): independently confirms
  the same mechanism from lived capture evidence (same file path
  `themes/starterkit/config/post-types/global.yaml`, same
  `getGlobalContentTypeConfig()` citation, same "no fallback" framing). No
  discrepancy between the two sources.
- **Picker vs. enablement relationship**: the prose correctly distinguishes
  "`global.yaml` is what makes global-section instances authorable in the
  first place" (enablement) from "the `global-section` field is the
  per-page picker an author adds to reference one of those instances from a
  page" (picker) — this matches the source's actual division of
  responsibility (`ConfigLoader` resolves/validates the content type;
  `global-section` field type + Add Section picker's Global Sections tab
  are the separate reference mechanism).
- **Two embeds carry explanatory prose**: confirmed. The
  `editor-global-section-field.png` embed is preceded by a paragraph
  explaining the Add Section picker's Global Sections tab and what the
  resulting field card shows (name/category/Edit-in-new-tab link) — matches
  the alt text. The `premium-global-section-edit-nested.png` embed is
  preceded by a paragraph explaining why the edit screen needs its own
  list-and-edit surface and naming the two nested sections shown (Hero,
  Call to Action) — matches the alt text.

Phase Q: **passed** — no truthfulness or quality issues found.

# Verdict
verdict: pass
iteration: 1
