## What was implemented

Authored the full top-level kit README in place of ms-6-1's placeholder
(`marketing-site/kit/README.md`), and wired both "Download the starter kit"
`<Button>` call sites (`StarterKitHero.astro`, `ConvertBand.astro`) to the
emitted ZIP's public path, replacing the `#` exemptions ms-3-3 left.

The README covers, in order: the two-theme-plus-separate-plugin framing up
front; the manual wp.org SEK-plugin prerequisite (with the placeholder URL
and an explicit "this is a placeholder, swap it" note); the Sage-vs-classic
choice narrative; per-theme install steps verified against each theme's own
`functions.php`/`package.json`/`style.css` (Sage needs a manual
`composer install` because `vendor/` is excluded from the ZIP even though
`public/build/` ships pre-built; classic runs as-is, no Composer, no build);
the demo-content importer pointer, verified against the live
`DemoImporter.php` + `AdminPages.php` registration (SEK's `Config Editor`
admin menu → `Sections` screen → `Demo content` panel → `Import demo
content` button) rather than inventing a menu path; and the MIT (kit) vs
GPL (plugin, separate, from wp.org) license split, mirroring the phrasing
already established in `src/pages/terms.astro`.

The register stays a developer's README: no manufactured social proof, no
claim that the kit bundles or auto-installs the plugin, plain install steps.

## Files changed

- `/data/projects/wp-component-editor/marketing-site/kit/README.md` — replaced ms-6-1's placeholder with the full authored README (this task's primary deliverable).
- `/data/projects/wp-component-editor/marketing-site/src/components/sections/StarterKitHero.astro` — set `<Button href="/downloads/starterkit-kit.zip">`, replaced the ms-3-3 "deferred to ms-6-1" exemption comment with a note that the href is now wired to the ms-6-1-emitted ZIP's public path.
- `/data/projects/wp-component-editor/marketing-site/src/components/sections/ConvertBand.astro` — same `href` wiring and comment update.

No other files touched (packaging script, theme sources, other pages, `BaseLayout`, `global.css`, and the article-hide flag were all left alone, per the task boundary).

## README content checklist (research §5 requirement → where satisfied)

| Requirement | Satisfied where |
|---|---|
| Sage-vs-classic choice narrative | "Pick a theme" section: what each theme is, Blade/Composer/Vite vs plain-PHP/no-Composer, framed as "pick the one that matches how you already build" — no hype, no "better" claim |
| Per-theme install steps, accurate to actual activation | "Install: `starterkit`" (copy folder → `composer install` → activate; notes `public/build/` ships pre-built so no `npm` step is required to run, npm tooling present only for customization) and "Install: `starterkit-classic`" (copy folder → activate; notes `public/css`/`public/js` ship pre-built, no Composer, no build) |
| Manual wp.org plugin prerequisite | "Before you start: install the SEK plugin" section, up front before the theme-picking section — states plainly that no theme in the kit renders anything until the plugin is installed and active separately |
| Demo-content importer pointer | "See the sections with real content" section — names the exact admin path (`Config Editor` menu → `Sections` screen → `Demo content` panel → `Import demo content` button), verified against `AdminPages.php`'s `registerMenu()`/`renderDemoContentPanel()` and `Strings.php`'s label strings, not invented; notes the demo images live in the plugin, not the kit |
| MIT (kit) vs GPL (plugin) license, kept distinct | "License" section — kit is MIT (can use/change/ship in client work commercially, keep notice), plugin is a separate GPL download from wp.org, kit does not bundle or install it |

## Banned-term + em-dash reconciliation table (README)

Ran the inventory-independent per-stem sweep (`rg -oi '\b<stem>[a-z]*\b' kit/README.md | sort -u`) for all 19 banned stems plus a `grep -nP '\x{2014}'` em-dash sweep. Every one of the 20 sweeps (19 terms + em dash) returned **zero matches** — disposition for all 20 is **Verified-absent**; no Reword or Keep-as-proper-noun entries were needed.

| Stem | Hits | Disposition |
|---|---|---|
| solution | 0 | Verified-absent |
| page builder | 0 | Verified-absent |
| component | 0 | Verified-absent |
| block | 0 | Verified-absent |
| custom | 0 | Verified-absent |
| content type | 0 | Verified-absent |
| seamless | 0 | Verified-absent |
| frictionless | 0 | Verified-absent |
| effortless | 0 | Verified-absent |
| easy | 0 | Verified-absent |
| simple | 0 | Verified-absent |
| powerful | 0 | Verified-absent |
| robust | 0 | Verified-absent |
| disrupt | 0 | Verified-absent |
| revolutionary | 0 | Verified-absent |
| game-changing | 0 | Verified-absent |
| innovative | 0 | Verified-absent |
| smart | 0 | Verified-absent |
| clever | 0 | Verified-absent |
| em dash (U+2014) | 0 | Verified-absent (three-beat punctuation rendered via ASCII ` - `, colons, and parentheses throughout, matching the existing marketing-site prose convention, e.g. `StarterKitHero.astro`'s own copy) |

The README was authored directly against the terminology bank and do/don't
pairs rather than written first and swept after, which is why the sweep
landed at zero rather than surfacing reword candidates — but the sweep was
still run in full per the task's completeness-contract discipline, not
skipped on the assumption of a clean result.

## CTA wiring confirmation

- `StarterKitHero.astro`: `<Button href="/downloads/starterkit-kit.zip">Download the starter kit</Button>` — confirmed via `agent-browser eval` against the live preview-built page, `href` resolves to `/downloads/starterkit-kit.zip`.
- `ConvertBand.astro`: same `href`, same confirmation (both anchors returned by one `querySelectorAll('a')` filter on the rendered `/starter-kit` page: `["/downloads/starterkit-kit.zip","/downloads/starterkit-kit.zip"]`).
- Both ms-3-3 "deferred to ms-6-1" exemption comments replaced with ms-6-2 wiring notes (no stale "deferred" language left in either file).
- The ZIP was re-injected with the full README: ran `rm -rf dist public/downloads && npm run build`, which regenerated `public/downloads/starterkit-kit.zip` (and `dist/downloads/starterkit-kit.zip`) via `scripts/build-kit-zip.mjs`'s `astro:build:start` hook. `diff <(unzip -p public/downloads/starterkit-kit.zip README.md) kit/README.md` returned no differences — the ZIP's root `README.md` is byte-identical to the newly authored file.
- `curl http://localhost:4321/downloads/starterkit-kit.zip` (via `npm run preview`) returned HTTP 200, 247303 bytes, confirming the built ZIP is genuinely fetchable at its served path, not just present on disk.

## wp.org-URL manual-swap coordination note

The README's wp.org URL (`https://wordpress-org.example.invalid`) is the
exact literal `urls.ts`'s `wpOrgUrl` carries as its fallback. Because the
README is a static Markdown file copied verbatim into the ZIP by
`scripts/build-kit-zip.mjs` (no Astro/Vite build step touches it), it
**cannot** import `src/config/urls.ts` or read `import.meta.env.WP_ORG_URL`
at build time — the two swap points (the live site's `urls.ts` env var and
this static README's literal) do not thread through the same mechanism and
must be updated as two separate manual edits when the plugin is published
on wp.org. The README names this explicitly ("This URL is a placeholder:
swap it for the real WordPress.org listing once the plugin is published
there.") so the swap is visible to whoever does it, but there is no
mechanism enforcing the two literals stay in sync beyond that prose note.
Recorded here per the task's coordination-note requirement; no code change
addresses this (none is possible without giving the static README a build
step of its own, which is out of this task's scope).

## Deviations

None. Followed the task prompt's default shape throughout:

- README authored to every research §5 item, register kept to "a
  developer's README, not marketing copy" as directed.
- CTA wiring used the simplest shape the prompt names as the default: the
  relative ZIP path inlined directly on each `<Button href="...">` call
  site. No new config module export was added (the prompt offered this as
  optional, judged unnecessary for two call sites) and `Button.astro` was
  left completely unmodified (no `download` attribute added — a plain
  anchor to a `.zip` already triggers a download, confirmed by the browser
  check downloading successfully without any `download` attribute present).

## Lessons applied

- **`enumerate-then-reconcile-for-completeness-contracts`** (weight 3): ran the full 19-stem banned-term sweep plus the em-dash sweep as 20 independent, inventory-independent `rg`/`grep` passes over the authored README (not a single combined pass, and not skipped because the prose "felt" clean), and recorded every one of the 20 reconciliations in the table above, all landing at `Verified-absent`.
- **`handoff-runtime-read`** (weight 5): read every file in the task's runtime-read list live rather than trusting the prompt's excerpts — `ms-6-1`'s generator-result handoff for the exact placeholder/ZIP paths, both themes' live `functions.php`/`package.json`/`.sek.yml`/`style.css`, the live `DemoImporter.php` and `AdminPages.php` (to get the admin-menu path right rather than inventing it), the live `voice.yaml`/`voice-rulebook.md`, and the live `StarterKitHero.astro`/`ConvertBand.astro`/`Button.astro` before editing any of them.
- **`test-failures-never-out-of-scope`** (weight 5): `type-check`, `test` (voice gate), and `build` all confirmed green after the edits; the browser CTA check was run to completion (not skipped) with a port-keyed teardown.
- **`live-user-reproductions-belong-to-agent-browser-not-playwright`**: the CTA-resolves check was run directly with `agent-browser` against the `npm run preview` server, not drafted as a Playwright spec.

## Coordination notes

None beyond the wp.org-URL manual-swap note above. This task is the sole
consumer of ms-6-1's packaging contract (the ZIP's public path and the
pinned README path); no sibling-owned file outside this task's own scope
(the packaging script, the theme sources) was touched.

## Verify summary

- `npm run type-check`: 42 files, 0 errors / 0 warnings / 0 hints.
- `npm run test`: 2 files, 52 tests, all passed (voice gate green — the two `Button.astro` call-site edits are inside the gate's scanned `src/components` root and did not trip it).
- `npm run build`: succeeded; `build-kit-zip` hook logged `starterkit (Sage): 70 tracked, 0 hard-excluded, +7 pre-built public/build/ → 77 files`, `starterkit-classic: 50 tracked, 0 hard-excluded → 50 files`, total size 241.5 KB, committed theme trees confirmed byte-clean; 7 pages built.
- Browser: `agent-browser` against `npm run preview` on port 4321 confirmed both anchors' `href="/downloads/starterkit-kit.zip"`, confirmed `curl .../downloads/starterkit-kit.zip` → HTTP 200 (247303 bytes), screenshot saved, `agent-browser close` run, preview server torn down by its port (4321) and teardown confirmed by a post-kill connection-refused probe.
- `git status --porcelain`: exactly the three expected files (`kit/README.md`, `StarterKitHero.astro`, `ConvertBand.astro`); the gitignored ZIP/dist outputs do not appear.
