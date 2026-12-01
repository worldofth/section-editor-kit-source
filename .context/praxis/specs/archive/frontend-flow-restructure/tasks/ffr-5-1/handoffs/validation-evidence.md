# ffr-5-1 — Wireframe render road-test (the `[browser]` gate)

**Task validation:** `[browser]` — a live `agent-browser` render spot-check proving that a wireframe
variant renders **grayscale/neutral** into the Astro playground and is captured **deterministically**.

**Execution discipline:** Run **main-thread, in this generator's own shell/tool context, with NO nested
subagent dispatch** (lesson `conversational-skill-validation-discipline`: the SKILL's behavioural
validation runs main-thread; this generator IS that runtime for the road-test). No `Agent`/`Task` call
appears anywhere in this record. `agent-browser` was available in the dispatch environment
(`agent-browser 0.9.1`), so the road-test ran here in full — no fall-back to the orchestrator was needed.

**Throwaway fixture (changed no real subject state, no framework infra):**
- Source `.astro`: `playground/src/pages/zzz-ffr51-rt/rtpage/wire-a.astro` (distinctive throwaway target
  `zzz-ffr51-rt`, no leading-underscore segment so Astro routes it; imports `playground.css`; static
  subset — plain `class="..."`, no `className`/`class:list`/`{expr}`/`client:*`; **plain grayscale
  Tailwind utilities only**, no `--sek-*` colour family, so neutrality is unambiguous).
- Built to: `playground/dist/zzz-ffr51-rt/rtpage/wire-a.html` via `npm run design:build`
  (`build.format: 'file'` direct-URL mapping).
- Served at: `http://localhost:5173/zzz-ffr51-rt/rtpage/wire-a.html`.

---

## (1) Render script served and the server was listening

Build (`npm run design:build` = `astro build --root playground && npm run design:nav`) — verbatim tail:

```
13:20:42   ├─ /website/placeholder-page/placeholder-variant.html (+11ms)
13:20:42   ├─ /zzz-ffr51-rt/rtpage/wire-a.html (+2ms)
13:20:42 ✓ Completed in 29ms.
13:20:42 [build] ✓ Completed in 568ms.
13:20:42 [build] 2 page(s) built in 717ms
13:20:42 [build] Complete!
> section-editor-kit@0.0.0 design:nav
> node scripts/generate-playground-nav.mjs
Generated .../playground/dist/index.html — 2 target(s), 2 variant(s).
```

Built variant present on disk:

```
.rw-r--r-- 1.3k tom 18 Aug 13:20 playground/dist/zzz-ffr51-rt/rtpage/wire-a.html
```

Server (`npm run design:preview` = `astro preview --root playground`, backgrounded) confirmed listening by
port probe (curl, not pgrep):

```
server up (HTTP 200) after ~1 probes
final probe:
200
```

## (2) Direct-URL navigation to the throwaway variant (not a click-scrape)

```
$ agent-browser set viewport 1280 800
✓ Done
$ agent-browser open "http://localhost:5173/zzz-ffr51-rt/rtpage/wire-a.html"
✓ ffr-5-1 road-test — grayscale wireframe A
  http://localhost:5173/zzz-ffr51-rt/rtpage/wire-a.html
$ agent-browser snapshot -i           # house pattern: snapshot -i before any @ref
(no interactive elements)
```

Navigation is by direct URL per the composition-model served-surface contract — not a click or a scrape.
`snapshot -i` reports `(no interactive elements)`, consistent with a grayscale wireframe carrying no real
controls (the CTA is a neutral `<span>` placeholder).

## (3) The variant rendered as grayscale / neutral

Screenshot captured to an ABSOLUTE path (relative paths are silently misparsed by the CLI as a selector):

```
$ agent-browser screenshot "/data/.../ffr-5-1/handoffs/screenshots/wire-a.png"
✓ Screenshot saved to .../handoffs/screenshots/wire-a.png
.rw-r--r-- 31k tom 18 Aug 13:21 wire-a.png
```

Screenshot saved at `handoffs/screenshots/wire-a.png` — a single-column headline block, a three-block
proof-point grid, and a grayscale CTA section; no colour anywhere (verified visually by the generator).

Neutrality confirmed programmatically via computed styles (`agent-browser eval`) — every resolved colour
is r=g=b grayscale, and no `--sek-*` colour-family token resolves on the variant:

```json
{"nonGrayCount":0,"nonGraySamples":[],"grayCount":34,"sekPrimaryTokenDefined":false,"sekPrimaryValue":"","note":"nonGrayCount 0 => every resolved color is r=g=b grayscale"}
```

- `nonGrayCount: 0` — across every `body *` element's `color` / `backgroundColor` / `borderTopColor`,
  every resolved colour satisfies r=g=b (pure grayscale). Zero non-grayscale colours resolved.
- `sekPrimaryTokenDefined: false` — the brand `--sek-primary` colour-family token does not resolve into a
  compositional role on this variant. This is the `restrained` level of `color-strategy` (neutral only,
  no primary/secondary/tertiary family) taken to its unambiguous grayscale floor.

## (4) Determinism — same capture taken twice is byte-identical

Two successive captures of the unchanged variant, md5 compared (per the spec's determinism envelope;
`determinism.css` zeroes animation/transition and a wireframe carries no motion regardless):

```
4112aa3525a204c86c7ce237f322856f  det-1.png
4112aa3525a204c86c7ce237f322856f  det-2.png
DETERMINISTIC: byte-identical (md5 equal)
```

## (5) Cleanup — throwaway variant/subtree removed, confirmed with an ls that errors

```
$ agent-browser close
✓ Browser closed
$ rm -rf playground/src/pages/zzz-ffr51-rt
$ npm run design:build            # rebuild so dist/ no longer carries the throwaway
Generated .../playground/dist/index.html — 1 target(s), 1 variant(s).
$ ls playground/src/pages/zzz-ffr51-rt   # errors → gone
"playground/src/pages/zzz-ffr51-rt": No such file or directory (os error 2)
src: confirmed gone
$ ls playground/dist/zzz-ffr51-rt        # errors → gone
"playground/dist/zzz-ffr51-rt": No such file or directory (os error 2)
dist: confirmed gone
```

Preview server stopped and confirmed by port probe (curl → connection refused, not pgrep):

```
$ curl -s -o /dev/null -w "port5173=%{http_code}\n" http://localhost:5173/
port5173=000
exit=7            # curl exit 7 = connection refused → server stopped
```

`git status` after the road-test shows only the four in-scope framework deliverables changed — no source
or infra residue (`playground/dist/` is gitignored and was rebuilt back to the single real
`website` target/variant):

```
 M .frameworks/frontend/routes.md
 M .frameworks/frontend/routes/wireframe/SKILL.md
 D .frameworks/frontend/templates/page-scaffold.md
 M .frameworks/frontend/templates/priority-guide.md
```

---

## Verdict

All five road-test properties hold: the render script served and the server listened (1); the variant
was reached by direct URL, not a scrape (2); it rendered grayscale/neutral with zero non-grayscale
colours and no `--sek-*` colour-family token resolved (3); two successive captures were byte-identical by
md5 (4); and the throwaway fixture was removed from both trees with the confirming `ls` erroring, the
server stopped by port probe, and `git status` clean of residue (5). The rewritten `wireframe` route's
core claim — that it renders neutral-token grayscale layout variants into the Astro playground,
deterministically — is proven live.
