# Evaluator Result: pds-4-3 (revise round)

## For the maker

Only screenshot-1 changed, as you asked. It is retaken from a fresh install on the pds-4-3a code: the Backdrop Image field now shows the fjord thumbnail with Change and Remove, and the preview and framing match the approved original (crop is taller, 1062x1740, because the field is taller). Every other asset is byte-identical to what you approved, and the generated PNGs still match a fresh render. The free site is back to its recorded state.

status:
  typecheck: not-applicable
  lint: not-applicable   # no linted file changed since evaluator-result-1 (script byte-unchanged; node --check exit 0)
  test: not-applicable
  build: not-applicable
  browser: passed   # capture evidence verified, not re-run
  overall: passed

verdict: pass
iteration: 1   # no earlier iterate/fail verdicts; a pass followed by a maker revise is not a failure

## Revise-note check

Note 1 (retake screenshot-1, Backdrop Image shows image, change nothing else): answered. Viewed the file: Hero expanded, Backdrop Image shows thumbnail with Change/Remove, preview shows hero and feature-highlights heading, caption holds.

## Tree comparison against evaluator-result-1 Phase 0 list

Sorted diff of current `find wporg-assets -type f | sort | xargs sha256sum` vs the list in evaluator-result-1 (exit 1, one differing file only):

```
< 9ef1c39194e380b4bc27fb545ffe8540a023910573dd48d79a2f6617bcb8ecd7  wporg-assets/screenshot-1.png
> 0a6a263dd6227573951b5673a71ddf3f08e3aa62a40ef3d8543f7db4cc28d1cb  wporg-assets/screenshot-1.png
```

The other 16 files (4 PNGs, screenshots 2-4, README, SVGs, alt icon + preview, fonts) are identical. Updated full hash of the changed file is above; all other hashes remain as in evaluator-result-1.

## Checks

- `npm run check:wporg-assets` exit 0: fresh: 4 PNG(s) match a fresh render byte for byte.
- `node --check scripts/build-wporg-assets.mjs` exit 0.
- `file`: icons 128x128, 256x256; banners 772x250, 1544x500; screenshots 1062x1740, 1440x900, 1440x1725, 1382x1934.
- Docs addendum unchanged: docs-site status is the same three entries; docs shot sha256 8f491c34...3f01 equals the generator's recorded hash. Docs gates and Phase T idempotence/T2/T3 not re-run (no SVG, script or docs file changed; generator re-ran freshness and dimension gate proofs, check exit 0 confirmed here).
- Scope: root `git status --porcelain` is the same set as before (commands.json, package*.json, script, wporg-assets/, handoffs); `git status -- site` has no plugin changes; themes dir clean (0 lines).
- readme screenshots lines 1-4 map to screenshot-1..4, no gaps or orphans (unchanged from result 1; all non-zero).
- Independent state check on the free site: active theme starterkit-classic; twentytwentyone absent from theme list; sek_starter_install ABSENT, sek_starter_demo_page_id ABSENT; sek_* options only sek_demo_content_page_id and sek_demo_content_version; pages=10, attachments=12, max ID 42, _sek_demo_content 1=16, options_total (non-transient) 140. All equal the recorded before.
- No secrets in screenshot-1 (admin-free crop, permalink on dev domain only).

## Findings

None.

verdict: pass
