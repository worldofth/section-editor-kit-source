# ffr-6-1 — Live `agent-browser` render road-test (the `[browser]` gate)

Run **main-thread, no nested subagent dispatch** (lesson `conversational-skill-validation-discipline`: a route SKILL's behavioural validation runs in the runtime thread; the generator IS that runtime here). This is a spot-check of the **reworked design substrate on Astro built output**, not a full N-variant fan-out. A throwaway target/page/variant fixture and a throwaway subject subtree were used and cleaned up; no real subject state and no framework infra changed.

Tooling confirmed: `agent-browser` at `/home/tom/.nvm/versions/node/v24.9.0/bin/agent-browser`; `astro v6.4.8`.

## (1) Throwaway `.astro` variant authored under the Astro tree, builds and serves

Fixture authored at `playground/src/pages/rt-throwaway/rtpage/rtvar.astro` — a complete standalone `.astro` page in the composition-model static subset: plain `class="..."`, one real `<slot>` via `PlaceholderCard.astro`, no `className`/`class:list`/`{expr}`/`client:*`, importing `playground.css` in its frontmatter. The direction-contract lives as a comment block in the frontmatter fence.

`npm run design:build` (astro build + `design:nav`):

```
14:49:45   ├─ /rt-throwaway/rtpage/rtvar.html (+12ms)
14:49:45   ├─ /website/placeholder-page/placeholder-variant.html (+3ms)
14:49:45 [build] 2 page(s) built in 682ms
> node scripts/generate-playground-nav.mjs
Generated .../playground/dist/index.html — 2 target(s), 2 variant(s).
```

Built file present: `playground/dist/rt-throwaway/rtpage/rtvar.html` (780 bytes). Nav scanner picked the throwaway up (2 targets / 2 variants). Served via `npm run design:preview` (astro preview, port 5173); `curl` to the built URL succeeded ("server up after 1 tries").

## (2) Direct-URL navigation to the built variant, token/determinism layer applied

`curl -s http://localhost:5173/rt-throwaway/rtpage/rtvar.html` (780 bytes) — direct-URL contract, not a click-scrape:

```
stylesheet <link> emitted by Astro: <link rel="stylesheet" href="/_astro/PlaceholderCard.BDz8_2Vf.css">
direction-contract leaked into built HTML? 0 — not leaked (PASS)
client script tags: 0 — zero client JS (PASS)
```

The Astro-emitted first-paint `<link>` threads the `playground.css` → `determinism.css` + `tokens.generated.css` chain into the built page. The frontmatter direction-contract comment does NOT reach the built HTML (confirming it cannot dilute the authoring guardrails), and the static subset ships zero client JS.

`agent-browser` drive (house patterns: `snapshot -i` before any `@ref`; screenshots at ABSOLUTE paths):

```
agent-browser set viewport 1280 800   → ✓ Done
agent-browser open <url>              → ✓ rt-throwaway — rtvar
agent-browser snapshot -i             → - button "Primary action" [ref=e1]
```

## (3) Reworked gate scripts run against BUILT output

`node scripts/design-floor.mjs http://localhost:5173/rt-throwaway/rtpage/rtvar.html` — returned a findings **array** (FLOOR-EXIT: 0). The wrapper flattened the built page's computed DOM (`/tmp/sek-design-floor-*/flattened.html`) and ran the pinned detector. Surfaced faithfully — two `nested-cards` warnings (an artefact of the throwaway placing `PlaceholderCard` inside `<body>`), each with `antipattern`/`name`/`description`/`severity`/`category`/`file`/`line`/`snippet`:

```json
{ "antipattern": "nested-cards", "name": "Nested cards", "severity": "warning",
  "category": "slop", "line": 0, "snippet": "Card inside card (h1)" }
```

`node scripts/design-motion.mjs http://localhost:5173/rt-throwaway/rtpage/rtvar.html` — returned a motion **manifest** (JSON). Surfaced faithfully:

```json
{
  "variantUrl": "http://localhost:5173/rt-throwaway/rtpage/rtvar.html",
  "animations": [], "animatedElementCount": 0, "longestDurationMs": 0,
  "infiniteCount": 0, "reducedMotionRespected": true, "findings": [],
  "capEvaluation": { "ladderDurationCeilingMs": 1500, "overLadderDurations": [],
    "offLadderEasings": [], "offLadderStaggers": [],
    "orchestrationCounts": { "animatedElementCount": 0, "infiniteCount": 0, "longestDurationMs": 0 } },
  "limitations": [ "getAnimations() sees only active WAAPI/CSS animations; rAF/canvas motion is invisible",
    "a load-triggered, finite ... no-fill animation that finishes before the capture read is invisible ...",
    ... ]
}
```

The `animations` array is empty (the throwaway authors no motion — a genuinely `restrained` motion budget), `reducedMotionRespected: true`, and the `limitations` caveat array is present (the caveat the adversarial reviewer honours). The motion pass ran OUTSIDE the determinism envelope; the floor ran INSIDE it — both as the reworked scripts prescribe, both against built output.

## (4) Determinism — same screenshot twice is byte-identical

Two captures of the unchanged built variant at absolute paths under `handoffs/screenshots/`:

```
c2ceb4bc52d2ff2a2b6cec6b7c6a9e40  handoffs/screenshots/rtvar-cap1.png
c2ceb4bc52d2ff2a2b6cec6b7c6a9e40  handoffs/screenshots/rtvar-cap2.png
```

Identical md5 — the determinism envelope holds on the built Astro output (spec determinism assumption).

## (5) Altitude-pin + `render-link` binding round-trip

Throwaway pin durable half written under the altitude `design/` folder at `.context/frontend/subjects/rt-throwaway-subject/targets/rt-throwaway/pages/rtpage/design/rtpage-page-01/meta.yaml`, all eight keys populated, `render-link: "pages/rt-throwaway/rtpage/rtvar.astro"`. Binding resolved:

```
render-link value: pages/rt-throwaway/rtpage/rtvar.astro
RESOLVES -> playground/src/pages/rt-throwaway/rtpage/rtvar.astro  (rendered .astro half exists) — round-trip PASS
```

The durable `.context/` half's `render-link` (relative to the playground `src/` root) points at a file that exists in the Astro tree — the two-tree link binds.

## (6) Cleanup

```
agent-browser close                              → ✓ Browser closed
rm -rf playground/src/pages/rt-throwaway         (separate statement)
rm -rf .context/frontend/subjects/rt-throwaway-subject   (separate statement)
npm run design:build                             → 1 page(s) built; index.html — 1 target(s), 1 variant(s)
ls playground/src/pages/rt-throwaway   → No such file or directory (os error 2)
ls playground/dist/rt-throwaway        → No such file or directory (os error 2)
ls .context/frontend/subjects/rt-throwaway-subject → No such file or directory (os error 2)
```

All three `ls` calls ERROR (throwaway removed from source, from the rebuilt `dist/`, and from `.context/`). `rm` kept as separate statements so a failed removal can't abort the rest.

Server stopped, confirmed by probing the port (NOT by `pgrep` — a `pgrep` match would be the probe command's own line):

```
curl -sf http://localhost:5173/  → connection refused — server stopped (PASS)
```

Final `git status --short`: only the five in-scope files are modified; the sole untracked additions are the two road-test screenshots under `handoffs/screenshots/`. No throwaway residue; `playground/dist/` is gitignored.

**Outcome: PASS.** The reworked mechanics work end-to-end on Astro built output — author `.astro` → `design:build` → `design:preview` → direct-URL nav with token/determinism layer → floor (findings array) + motion (manifest) against built output → byte-identical determinism → altitude-pin + `render-link` round-trip → clean removal + port-probed server stop.
