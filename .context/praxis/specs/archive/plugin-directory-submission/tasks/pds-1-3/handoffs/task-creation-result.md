# Task Creation Result — pds-1-3

## Task overview

pds-1-3 replaces the Google Fonts CDN stylesheet that both plugins enqueue under the `sek-fonts` handle with self-hosted woff2 files shipped in the free plugin's `assets/fonts/`. Pro switches to the same local stylesheet in the same task (maker decision D6c), so neither plugin calls a third-party font CDN. The handle, the screen gating and the rendered look are unchanged.

## Template catalogue patterns referenced

The generator adapts `generator/general.md` (a PHP enqueue change plus static assets, no JSX), using its "verifying framework specifics" discipline for the Fontsource versions and file names. The evaluator adapts `evaluator/php-evaluator.md`: `php-test` with `--testdox` per file in both suites, plus its browser patterns. The documentation step uses `documentation/standard.md`.

## Validations rationale

`[php-test, browser]`, both present in `commands.json`. Both plugins' `AssetLoader` and their enqueue tests change, so both suites must pass, and the new registered-`src` and file-existence tests must be confirmed by name. Browser validation is warranted because the realistic failure is invisible to PHPUnit: the stylesheet enqueues correctly but the faces never match, and a fallback font renders with no error. Type-check, lint and build are stripped, since no TypeScript changes.

## Prompt design choices

Task-creation verification surfaced the load-bearing detail the plan did not name. The brand tokens and `admin-chrome.css` reference the families as `Manrope`, `Bitter` and `Roboto Mono`, while Fontsource's own CSS names them `… Variable`. The prompt pins the family names and explains why a mismatch fails silently. Licences are read from each package rather than presumed OFL (Roboto Mono in particular must be checked). With the maker's approval, the browser proof uses `document.fonts` loaded faces plus resource timing instead of `getComputedStyle`, which reports the declared stack regardless of what loaded. A premium-site row on a pro-owned screen (`sek-pro-section-usage`) is added, because pro's enqueue also changes and only pro enqueues there. The paired positive/negative tests and the `setUp()` dequeue guard are kept untouched (lesson `negative-enqueue-assertion-discipline`), and a source assertion is added in both suites.

## Concerns and risks

The editor-screen browser row assumes the free site's active theme gives pages a SEK editor. The evaluator may use an existing SEK page if `new-page-url` does not show the editor. Fontsource's variable packages may lay out files differently from what the prompt describes, so the generator is told to read the package CSS for exact file names and `unicode-range` rather than guessing. Because `SEK_VERSION` is still `1.1.0` until pds-4-2's version bump, browser caching during the evaluator's run is irrelevant (a fresh session).

## Post-review revision (create-next-tasks phase review, REQUEST_CHANGES: fix all)

The review caught a vacuous-test hazard. `setUp()` only dequeues `sek-fonts`, but the style registration persists across the run, so in the premium suite the free plugin's earlier registration could satisfy the new pro `src` assertion even if pro still pointed at googleapis. Each new `src` test now calls `wp_deregister_style('sek-fonts')` before its own enqueue (the implementation note in `negative-enqueue-assertion-discipline`), and the evaluator treats a missing deregister as High. The generator also gains a Step 0 that reads and resolves the baseline rows dispositioned `fix:pds-1-3`, and `test-failures-never-out-of-scope` joins the lessons array. The documentation note's next_task rationale was updated for pds-1-4's widened dependencies.

## Second post-review revision (create-next-tasks re-review, REQUEST_CHANGES: fix all)

Second re-review fix: dependencies set to `[pds-1-1]`, because Step 0 reads `pcp-baseline.md` and must not run before it exists.
