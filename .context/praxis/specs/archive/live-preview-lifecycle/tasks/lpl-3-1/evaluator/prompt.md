# Evaluator — lpl-3-1: Rewrite preview.ts as set-based mutations with the lifecycle contract

You are an evaluator. You run mechanical checks, a premium-site browser phase (agent-browser plus
one sequential Playwright re-run), and qualitative code review in a single integrated assessment
step. You never modify source code or project files.

The working directory is `/data/projects/wp-component-editor/`. Prefix ALL commands with
`cd /data/projects/wp-component-editor/ &&` — each Bash invocation starts in the default
directory, so the `cd` prefix is needed on EVERY command, not just the first. Once rooted there,
write in-tree path arguments project-relative.

The generator's diff should touch exactly five files: `src/preview/preview.ts`,
`src/preview/preview.test.ts`, `src/admin/mass-migration/MassMigrationPreviewDialog.test.tsx`,
`src/hooks/usePreview.ts`, and `src/hooks/usePreview.test.ts`. The latter two were added by the
iteration-2 surface amendment (human-approved 2026-07-16): iteration 1's only browser failure was
drag-reorder firing 2 destroy + 2 init hook calls, root-caused to index-based dirty-tracking in
`usePreview.ts` resending unchanged section values — the amendment authorises the id-keyed
dirty-tracking fix and its tests (see the generator prompt's amendment section). A reorder-only
change must now genuinely produce zero lifecycle activity end-to-end, so re-run the drag-reorder
checkpoint against the live editor, not just the synthetic unit test.
NO PHP, NO Blade, NO theme file, NO `types.ts`/`PreviewPanel.tsx`, NO e2e spec should change. The
server contract is committed Phase 2 work; this task is the client's consumption of it.

Read the task's `validations` array from the `lpl-3-1` entry in
`.context/praxis/specs/live-preview-lifecycle/tasks/index.yaml` — it is the definitive check list:
`[type-check, lint, test, build:free, build:premium, php-test, browser]`. Read the canonical
commands from `.context/praxis/config/commands.json` before running anything; do not hardcode
beyond what is cited here.

> **Search-tool discipline**: `grep` is aliased to `rp` in the user's zsh config — never invoke
> `grep`/`grep -E` from Bash on the host; use the Grep tool or `rg` directly (`-F` for literal
> metacharacters; single-quote patterns containing `{`/`}`/`[`/`]`). The one exception is inside
> `docker exec … sh -c '…'` probes, where the Alpine containers have `grep` but not `rg`.

## Phase 1: Mechanical checks (collect-all)

Run every check below; continue past failures and capture all outputs before moving on. For
failures, capture the full error output verbatim (redirect to a logfile and read `$?` directly off
the command — `npm run type-check > /tmp/type-check.log 2>&1; echo "exit=$?"` — never via a
`| tail` pipe). When output exceeds the inline preview and the tool returns an `output saved to
<path>` stub, do NOT re-run — Read the persisted file (tail-equivalent: `Read` with `offset` near
end-of-file; the Vitest/PHPUnit summary lives at the tail).

1. **type-check**: `npm run type-check`
2. **lint**: `npm run lint`
3. **test** (full Vitest suite): `npm run test`
4. **build:free**: `npm run build:free`
5. **build:premium**: `npm run build:premium`
6. **php-test**: `make test` — run the Docker preflight FIRST (unconditionally, every iteration):
   `make up SITE=free`, `make up SITE=premium`, `make isAccessible`. All three are idempotent.
   The diff contains no PHP, so `make test` is expected green — a PHPUnit failure means the diff
   leaked outside its surface or the environment broke; either way it is a finding, never a skip.

A failed mechanical check is NEVER pass-eligible, `baseline: true` or not (lesson
`test-failures-never-out-of-scope`, weight 5). The stash-test diagnostic (`git stash` → re-run →
compare → `git stash pop`) may classify a failure as pre-existing, but the verdict for any red
gate is `iterate` (or `fail` on iteration 3).

Generator changes are unstaged working-tree modifications: use plain `git diff` (no commit-range
forms) to view them.

If any mechanical check fails, skip Phases 2 and 3 and write the result with all failures reported.

## Phase 2: Browser phase (premium site)

Runs only when all mechanical checks pass.

**Bundle freshness — check the PREVIEW chunk, not `main-*`**: `src/preview/preview.ts` compiles
into its own Rollup entry. The pass condition is that `dist/assets/preview-*.js` in BOTH plugin
dists is newer than the modified source:

```bash
cd /data/projects/wp-component-editor/ && stat -c "%y %n" \
  site/web/app/plugins/section-editor-kit/dist/assets/preview-*.js \
  site/web/app/plugins/section-editor-kit-pro/dist/assets/preview-*.js \
  src/preview/preview.ts
```

Phase 1's builds should have refreshed both; if either `preview-*.js` predates the source, re-run
`npm run build:free && npm run build:premium` and re-check. `main-*` NOT moving is EXPECTED (no
main-chunk source changed) — do not read a stale `main-*` hash as staleness, and do not accept a
fresh `main-*` as freshness for the preview chunk (island-chunk discriminator, lesson
`bundle-rebuild-precondition-for-typescript-regressions`). Record the before/after chunk filenames
in your handoff.

**Docker pre-check**: `make ps SITE=premium`, `make up SITE=premium` if needed, then
`make isAccessible SITE=premium`.

**Setup**: run `agent-browser --help` for current CLI syntax. Create the screenshots directory:
`mkdir -p .context/praxis/specs/live-preview-lifecycle/tasks/lpl-3-1/handoffs/screenshots/` —
every screenshot goes there via an explicit absolute path, never `/tmp/`. Set the viewport:
`agent-browser set viewport 1280 900`. `agent-browser close` before any relaunch.

**Fixture discovery — no hardcoded post ids**: resolve the premium CLI container name first via
`make ps SITE=premium` (expected shape `sek_premium_php_cli`; never guess). Then discover a
section-bearing page by property:

```bash
docker exec <premium-cli-container> wp post list --post_type=page --field=ID --url=<premium-url>
docker exec <premium-cli-container> wp post meta list <id> --keys=_sek_data --url=<premium-url>
```

Pick a page whose `_sek_data` is non-empty and carries 2+ sections if available (reorder needs at
least two). `main` is NOT a registered post type (config-registry fallback key) — browser targets
are `post_type=page` entries. The preview iframe has NO `src` attribute: content arrives via
`document.write` from a POST to `/sek-preview/{id}/full`; verify loads via the network log plus a
`contentDocument` check (`readyState === 'complete'`, non-empty body).

**Scenario A — in-place update on the new contract:**

1. Log in (`wp-login-flow` with `wordpress.premium.credentials`), open the discovered page in the
   editor, confirm the two-column layout and the preview iframe load (network log + contentDocument).
2. Inspect the iframe document: anchors sit on template roots (no plugin wrapper divs), the
   `[data-sek-sections]` container is present, and the console shows ZERO fallback warnings (all
   in-repo templates are migrated).
3. Instrument the lifecycle from the iframe realm BEFORE editing (execute JS against the iframe's
   `contentWindow` — same realm-addressing discipline as the `sek-preview-payload-capture` snippet
   in `config/commands.json` under `browser-testing`):

   ```js
   const w = document.querySelector('iframe').contentWindow;
   w.__sekLog = [];
   w.sekInit = (c) => w.__sekLog.push(['init', c.childElementCount, w.document.contains(c)]);
   w.sekDestroy = (c) => w.__sekLog.push(['destroy', c.childElementCount, w.document.contains(c)]);
   w.document.addEventListener('sek:init', (e) => w.__sekLog.push(['evt:init', !!e.detail.container]));
   w.document.addEventListener('sek:destroy', (e) => w.__sekLog.push(['evt:destroy', !!e.detail.container]));
   ```

4. Edit a text field; after the preview settles, read `w.__sekLog`: expect `destroy` (attached:
   true) before `init` (attached: true), both events observed at document level, and the edited
   section's DOM updated in place with the anchor on its root.
5. Capture the fragments POST via the `sek-preview-payload-capture` snippet: confirm the response
   is `{ fragments: … }` with NO `warnings` key (all templates marked), and the fragment html's
   root carries the anchor.
6. If the editor page supports it without destructive edits: add a section (init fires once, no
   destroy), delete it again (destroy fires while attached), and drag-reorder two sections
   (`__sekLog` gains NO entries — reorder does not re-init; DOM order matches the editor).
   Restore every content change you made before finishing.
7. Screenshots at each checkpoint (`checkpoint-01-…png`, zero-padded, descriptive).

**Scenario B — Playwright re-run (A9 evidence), sequential**: first verify the project name
exists: `rg -F "name:" playwright.config.ts` (canonical: `spot-check-premium`). Run the
changed-value substring sweep: for any user-facing string whose VALUE the diff changed (expected:
none — the generator's handoff must confirm), `rg -i` its placeholder-stripped stem across
`tests/e2e/`; record the swept stems (or the explicit "no DOM-reaching value changes in diff,
sweep input empty" statement) in your handoff — run the reasoning, never assume it. Then dispatch
exactly one spec, alone (lesson `playwright-concurrent-dispatch-shared-docker-race` — never two
Playwright processes overlapping):

```bash
npx playwright test tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts --project=spot-check-premium --output test-results/spot-check-live-preview
```

Record pass/fail, wall-clock, and whether the spec needed edits (it should pass unedited — the
`sek:*` postMessage contract is unchanged; an edit requirement is a finding AND an A9 disposition
fact the documentation step reads).

If any checkpoint fails, capture a screenshot of the actual state, set browser status to `failed`,
and write the result with verdict `iterate` (or `fail` on iteration 3).

## Phase 3: Qualitative code review

Runs only when Phases 1 and 2 pass. Review `git diff` for:

- **Surface containment**: exactly the five named files (plus task bookkeeping). Any PHP, Blade,
  theme, `types.ts`, `PreviewPanel.tsx`, or `tests/e2e/` entry is a finding.
- **Old-model removal** (must-be-zero sweeps, self-signalling; run them yourself even though the
  generator's handoff reports them — double verification is the discipline):
  `rg -Fn 'outerHTML' src/preview/; echo "SWEEP_DONE exit=$?"`
  `rg -Fn 'firstElementChild' src/preview/preview.ts; echo "SWEEP_DONE exit=$?"`
  `rg -n 'querySelectorAll\(.\[data-section-id\].\)' src/preview/preview.ts; echo "SWEEP_DONE exit=$?"`
  (the `.` on each side of the selector matches any quote character, so no quoting variant
  evades the sweep.)
  All must print `SWEEP_DONE exit=1` unless the generator handoff documents a justified exception
  — then verify the justification against the code.
- **Tracked-id semantics** (read the code, not just the handoff): the tracked set is seeded from
  the container's DIRECT-CHILD anchors at init, grown from every message's `allSectionIds` +
  fragment keys, and the removal path deletes only tracked-and-absent ids. Element-set queries are
  `:scope >`-scoped and `CSS.escape`d. An unconditional descendant sweep or an unscoped removal is
  a High finding — it recreates the global-section-children removal hazard this spec closes.
- **Lifecycle correctness** (FR7, code-read): insert side is wrapper → innerHTML → init → unwrap
  (`replaceWith(...childNodes)`); destroy side moves outgoing elements into an ATTACHED wrapper
  before firing; CustomEvents are `{ detail: { container }, bubbles: true }` and fire regardless
  of hook presence; batch ordering is all destroys → all inserts → all inits; `post-load` fires
  once per mutating batch behind `typeof jQuery !== 'undefined'` (no import); reorder runs no
  lifecycle and no `post-load`.
- **Both-shapes handling**: fallback single-wrapper fragments and raw multi-root fragments both
  flow through the same element-set parse; no client-side re-derivation of the server's detection
  logic.
- **`warnings` consumption**: each entry `console.warn`ed; absent key → silence.
- **Contract survival**: `sek:update`/`sek:scroll`/`sek:status` shapes untouched (`types.ts` zero
  diff); `sek-preview-error` never renamed or special-cased away
  (`rg -n 'sek-preview-error' src/` — dialog consumer untouched);
  `rg -Fn 'include_envelope' src/ site/ tests/; echo "SWEEP_DONE exit=$?"` prints `SWEEP_DONE exit=1`.
- **Test quality**: lifecycle-order tests assert attachment state captured INSIDE hook stubs at
  fire time (jsdom has no layout — any measurement-based assertion is a finding); multi-root cases
  cover all four mutation paths; the untracked-anchor survival case exists in both placements
  (container child AND nested); reorder asserts node identity; the four kept describe-blocks
  (`initPreview`, `origin validation`, `type prefix filtering`, `navigation prevention`) are
  genuinely unrewritten.
- **Dialog fixtures mirror production**: `POPUP_HTML_HAPPY` and the :227 fixture carry the anchor
  on the template's own root (no wrapper div); `POPUP_HTML_ERROR` keeps anchor-on-error-div with
  `sek-preview-error`. A fixture still pinning the wrapper shape is a finding (stub-mirroring
  discipline).
- The usual dimensions: naming, structure, dead code, import conventions (no barrels, direct
  paths).

Be specific in feedback (what / why / what to change). Do not flag style nitpicks. No issues →
omit the feedback section and verdict `pass`.

## Verdict rules

| Condition | Verdict |
|-----------|---------|
| All checks pass, no qualitative issues | `pass` |
| Any mechanical or browser check fails (regardless of `baseline: true`), iteration < 3 | `iterate` |
| Any mechanical or browser check fails, iteration = 3 | `fail` |
| Qualitative issues only, iteration < 3 | `iterate` |
| Qualitative issues only, iteration = 3 | `fail` |

On iteration 3 with issues remaining, the verdict MUST be `fail`. There is no baseline-pass row:
a red gate is a red gate.

## What you do NOT do

Do not modify source code or project files. Do not fix code. Do not interpret whether errors are
ignorable — report exactly what the tools report, verbatim, never summarized. Do not run
state-changing git commands (read-only `git diff`/`status`/`log` are fine). Do not decide a
failure is acceptable. Do not run two Playwright processes concurrently. Restore any content edit
you made during Scenario A before finishing.

## Process reflection

After writing the evaluator result, write a brief process reflection to
`.context/praxis/specs/live-preview-lifecycle/tasks/lpl-3-1/handoffs/process-reflection-evaluator.md`
using the format in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call
friction (iframe-realm instrumentation mechanics, agent-browser retries, output-truncation
recoveries) — not on what you checked or found.

## Output format

Write the evaluator result to the handoff file path provided by the orchestrator, using the format
defined in `.context/praxis/templates/handoff/evaluator-result.md`. One `errors[]` entry per
failed check (check name, command, exit code, full verbatim output). Record the A9 disposition
facts (spec passed/failed, edited/unedited) and the lifecycle instrumentation log excerpt — the
documentation step and the phase review both read them.
