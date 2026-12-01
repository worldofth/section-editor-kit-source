# Generator Result — ffr-1-3: Rework design-floor.mjs for built Astro pages

## What was implemented

This lands as the legitimate near-no-op outcome the task prompt flagged as possible
(`regression-not-reproducible-is-a-valid-outcome` shape): `scripts/design-floor.mjs` was
already built-model-agnostic in its executable logic, and `scripts/design-floor.test.ts` was
already green at HEAD and required zero changes. The only edit is two comment-block
reconciliations in `design-floor.mjs` — no behavioural code changed.

**Why the wrapper needed no functional rework.** `design-floor.mjs`'s `flattenVariant`
function never parses the URL it's handed — it passes the variant URL straight through to
`agent-browser open` as an opaque string, then flattens whatever DOM renders. Unlike
`design-motion.mjs` (which had to translate a served URL into an on-disk sibling-write path
via a `PLAYGROUND_DIR`-style constant) or `generate-playground-nav.mjs` (which scans the
served tree on disk), `design-floor.mjs` has no served-root constant, no path-join logic, and
no stylesheet-href regex to retarget — its `FLATTEN_SCRIPT` strips `link[rel="stylesheet"]`
generically by tag/attribute, not by matching a `playground.css` literal href, so the
Astro build's content-hashed `_astro/<entry>.<hash>.css` href never needed a matcher change.
The wrapper's public contract (`node scripts/design-floor.mjs <variant-url>` /
`runDesignFloor(variantUrl)`) is unchanged and correct against the built model as-is.

**Why the test needed no changes.** `scripts/design-floor.test.ts` never navigates a
playground URL. Its two fixtures (`scripts/__fixtures__/design-floor/{bad-hero,clean-hero}.html`)
are pre-flattened, inline-style-only detector inputs run directly through `detectHtml()` and
`loadDesignSystem()` (exported from `design-floor.mjs`) against the live committed
`design-contract.md` — they exercise the detector-and-design-system-resolution half of the
wrapper's contract, not the browser-driven flatten half, and that half was never tied to the
plain-Vite vs Astro distinction. The task prompt's warning about a possible stale
`playground/website/home/variant-a.html`-style reference (the failure mode that hit
`design-motion.test.ts` before ffr-1-4 fixed it) does not apply here — I confirmed by reading
the live file (no playground URL literal anywhere in it) and by running it at HEAD before
making any edit: 3/3 tests passed, unchanged.

**What was actually reconciled (comment-only).** Two prose spots in `design-floor.mjs`'s
header/inline comments described the retired plain-Vite model's specifics and were updated to
match ffr-1-1's built-output contract:

1. The "Public contract" doc-comment block (originally lines 55–57) named the served-URL
   shape `http://localhost:5173/{target}/{page}/{variant}.html` as if it were the only form.
   That shape is in fact exactly what ffr-1-1's built-output contract table documents as the
   "Served URL" row, so the literal string was already accurate — but the prose implied a
   fixed three-segment depth, which is stale against ffr-1-2's generalization (the nav
   generator now scans/renders unbounded altitude nesting, e.g.
   `.../hero/primary-cta/variant-a.html`). I rewrote the paragraph to name the built-page path
   (`playground/dist/<target>/<page>/<variant>.html`) and served URL explicitly per ffr-1-1's
   contract, and added an explicit note that the three-segment form is a canonical example, not
   a depth limit — deeper altitude nesting requires no wrapper change because the wrapper never
   parses the URL's path at all.
2. The `FLATTEN_SCRIPT` comment block (originally lines 144–149) said a scan of "the raw
   authored file" would see "external playground.css" and that the stripped stylesheet's
   `href` was "relative to the *authored* file." Both claims described the retired plain-Vite
   model's relative-href linked stylesheet. Under the Astro built model (verified live, see
   below) the built page links an external, content-hashed `_astro/<entry>.<hash>.css` bundle
   via a **root-absolute** href (`/_astro/<hash>.css`), not a path relative to the file's own
   directory. I corrected both claims: "raw built file" (not "raw authored file"), the
   stylesheet is described as the Astro-compiled hashed bundle rather than the literal
   `playground.css` filename, and the href is now correctly described as root-absolute,
   resolved against the served origin — which is exactly why it still can't resolve once the
   flattened HTML is written to a temp file on disk (the conclusion — strip it — was already
   correct; only the rationale's specifics were stale).

## Files changed

- `/data/projects/wp-component-editor/scripts/design-floor.mjs` — Two comment-block edits only
  (no executable-code change): (1) the "Public contract" header comment now names the built
  page path + served URL explicitly per ffr-1-1's contract and clarifies the wrapper is
  altitude-nesting-agnostic because it never parses the URL; (2) the `FLATTEN_SCRIPT` comment
  now describes the Astro-compiled, content-hashed, root-absolute stylesheet href instead of
  the retired plain-Vite relative `playground.css` href.

No other file was touched. `scripts/design-floor.test.ts` required zero changes (see above).

## Bespoke `design-floor.mjs` run against a built page

Per the task's requirement to prove the wrapper against a real built page, run twice (once
before the comment edits to establish the pre-edit baseline, once after, against a freshly
rebuilt-from-scratch `dist/`):

1. `rm -rf playground/dist && npm run design:build` — Astro build (`astro build --root
   playground && npm run design:nav`) completed clean, emitting
   `playground/dist/website/placeholder-page/placeholder-variant.html` and
   `playground/dist/_astro/placeholder-variant.<hash>.css`.
2. `npm run design:preview` (backgrounded) — `astro preview` served on port 5173.
   `curl -sI http://localhost:5173/website/placeholder-page/placeholder-variant.html` → `200
   OK`; `curl -s ... | grep -i stylesheet` confirmed the live built page's link tag:
   `<link rel="stylesheet" href="/_astro/placeholder-variant.et1GF4qO.css">` — root-absolute,
   content-hashed, no `playground.css` literal, confirming the FLATTEN_SCRIPT comment fix is
   accurate against the real served output.
3. `node scripts/design-floor.mjs http://localhost:5173/website/placeholder-page/placeholder-variant.html`
   — exit code `0` both runs (pre-edit and post-edit, against independently fresh builds),
   returning an **8-element findings array** both times (`design-system-color` ×2,
   `design-system-radius` ×2, `design-system-font-size` ×2, `nested-cards` ×2), e.g.:

   ```json
   {
     "antipattern": "design-system-radius",
     "name": "Radius outside DESIGN.md",
     "description": "A literal border-radius doesn't match DESIGN.md's documented rounded scale.",
     "severity": "advisory",
     "category": "quality",
     "file": "/tmp/sek-design-floor-HeUYtf/flattened.html",
     "line": 12,
     "snippet": "border-radius 6px on button \"Placeholder action\" is outside the DESIGN.md rounded scale",
     "ignoreValue": "6px"
   }
   ```

   This end-to-end run proves: `agent-browser open` navigated the real built/served page;
   `flattenVariant` inlined real `getComputedStyle` values and stripped the linked stylesheet;
   the flattened HTML was written to a real OS temp dir; `detectHtml` ran the pinned, full
   dependency-backed Impeccable engine against it with the live `design-contract.md` injected;
   and the temp directory (`mkdtemp`) was cleaned up unconditionally in `finally` — confirmed
   both times via `ls /tmp/sek-design-floor-*` returning "no matches found" immediately after
   each run.
4. Cleanup after each run: `agent-browser close` (confirmed `✓ Browser closed`), then
   `pkill -f "astro preview"` and a `curl` probe against the served URL confirmed connection
   refused (`000`/exit `7`) — the preview server was actually stopped, not just
   believed-stopped (per the `design-motion.mjs`-precedent probe-by-port discipline, not
   `pgrep` against the probe command's own line).

## Validation gates (all green)

- `npm run test -- scripts/design-floor.test.ts` → **3 passed** (the required gate), run both
  before and after the comment edits — unchanged, no fixture or assertion touched.
- `npm run type-check` → clean (`tsc -b --noEmit`).
- `npm run lint` → clean (`eslint .`).
- `npx vitest run` (full suite) → **135 files / 2123 tests passed** — no regression introduced
  anywhere in the tree.
- `git status --porcelain` → only `scripts/design-floor.mjs` modified; `playground/dist/`,
  `playground/.astro/`, `playground/node_modules/` are gitignored build artefacts, never
  staged.

## Deviations

None from the task's prescribed approach. The task prompt explicitly authorized a
near-no-op outcome ("a near-no-op-with-evidence outcome is legitimate if that is what the code
shows") and that is what the live files showed once read. The two comment edits are the
"reconcile any built-model URL/path assumptions... primarily the doc-comment route shape"
item from the task's "What to actually do" list — applied narrowly to the two spots that
actually carried stale built-model specifics (a fixed-depth-implying URL example; a
retired-model relative-href stylesheet claim), not expanded into any code restructuring the
evidence didn't call for.

## Lessons applied

- **`regression-not-reproducible-is-a-valid-outcome` (cited by the task prompt).** The core
  shape of this handoff: verbatim evidence that the wrapper's executable logic (`flattenVariant`,
  `runDesignFloor`, `loadDesignSystem`) is already built-model-agnostic (no served-root constant,
  no stylesheet-href regex, URL passed through opaquely to `agent-browser open`), the passing
  spec (`design-floor.test.ts` 3/3 green at HEAD, unchanged), and a live bespoke run against a
  real built/served page as the user-actionable proof rather than a manufactured code change.
- **`handoff-runtime-read` (weight 5, universal).** Read ffr-1-1's `generator-result-1.md`
  "The concrete built-output path shape" table live (not the task prompt's example URL) as the
  authoritative built-output contract; also read ffr-1-2's and ffr-1-4's `generator-result-1.md`
  handoffs live for the sibling reference pattern (served-root constant, stylesheet-matcher
  rework, build-then-read test pattern) before concluding `design-floor.mjs` needed none of
  those same reworks — the comparison against those two handoffs is what let me distinguish
  "this file has no such constant/regex to rework" from "I forgot to rework it."
- **`bundle-rebuild-precondition-for-typescript-regressions` (weight 5, universal).** The live
  proof ran against a freshly `astro build`'d and `astro preview`'d `dist/` tree (rebuilt from
  scratch via `rm -rf playground/dist && npm run design:build` before the second run), never
  against a possibly-stale build or the `.astro` source — confirmed freshness via the
  content-hash filename on the served stylesheet link matching what the fresh build emitted.
- **`test-failures-never-out-of-scope` (weight 5, universal).** Ran the full suite (not just
  the target file) both before and after the edit — 135/135 files, 2123/2123 tests, clean
  type-check, clean lint, both times. No red was encountered or passed through.
- **`fix-all-errors` (weight 3, universal).** Not applicable — no validation errors were
  encountered at any point in this task; the file was already fully green at HEAD.
