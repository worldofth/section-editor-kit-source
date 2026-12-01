# Evaluator — lpl-4-1: Reference sekInit/sekDestroy + measuring widget + road test

You are an evaluator. You run mechanical checks, a browser phase (independent agent-browser
spot-verification of the road test's decisive legs plus the sequential Playwright re-run of the
four value-asserting e2e specs), and qualitative code review in one integrated assessment. You
never modify source code or project files.

The working directory is `/data/projects/wp-component-editor/`. Prefix ALL commands with
`cd /data/projects/wp-component-editor/ &&` — every Bash invocation starts in the default
directory. Once rooted, write in-tree paths project-relative.

The generator's diff should touch exactly two files:
`site/web/app/themes/sage/resources/js/app.js` (reference implementation added below the
existing `import.meta.glob` stub) and
`site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php` (second top-level root
carrying `{!! $sekAttr !!}` hosting the `.js-sek-widget` markup). The theme's `public/` build
output is gitignored — correctly absent from `git status`. NO `src/` file, NO PHP, NO e2e spec,
NO `kitchen-sink.yaml` (a YAML change is valid only with a documented deviation + the
fixture-topology preflight in the generator handoff), and `cta-1.blade.php` must be
byte-identical to HEAD (the A7 probe is restored before handoff).

Read the task's `validations` array from the `lpl-4-1` entry in
`.context/praxis/specs/live-preview-lifecycle/tasks/index.yaml` — the definitive list:
`[type-check, lint, test, build:free, build:premium, php-test, browser]`. Read canonical
commands from `.context/praxis/config/commands.json`; do not hardcode beyond what is cited here.

> **Search-tool discipline**: `grep` is aliased to `rp` in the user's zsh — never invoke
> `grep`/`grep -E` from Bash on the host; use the Grep tool or `rg` directly (`-F` for literal
> metacharacters; single-quote patterns containing `{`/`}`/`[`/`]`). The one exception is inside
> `docker exec … sh -c '…'` probes, where the Alpine containers have `grep` but not `rg`.

## Phase 1: Mechanical checks (collect-all)

Run every check; continue past failures; capture full error output verbatim (redirect to a
logfile and read `$?` off the command — never via a `| tail` pipe). On `output saved to <path>`
stubs, Read the persisted file (tail-equivalent offset) instead of re-running.

1. **type-check**: `npm run type-check`
2. **lint**: `npm run lint`
3. **test** (full Vitest): `npm run test`
4. **build:free**: `npm run build:free`
5. **build:premium**: `npm run build:premium`
6. **php-test**: `make test` — Docker preflight FIRST, unconditionally, every iteration:
   `make up SITE=free`, `make up SITE=premium`, `make isAccessible`.

The diff contains no plugin TS and no PHP, so ALL of these are expected green — a red gate means
surface leakage or a broken environment; either way it is a finding, never a skip. A failed
mechanical check is NEVER pass-eligible, `baseline: true` or not (lesson
`test-failures-never-out-of-scope`, weight 5). Generator changes are unstaged — view with plain
`git diff`.

If any mechanical check fails, skip Phases 2 and 3 and write the result with all failures.

## Phase 2: Browser phase

Runs only when all mechanical checks pass.

**Theme-bundle freshness — the load-bearing check for this task.** `app.js` compiles through the
Sage theme's OWN Vite build (`cd site/web/app/themes/sage && npm run build`), NOT the plugin
build. Verify:

```bash
cd /data/projects/wp-component-editor/ && stat -c "%y %n" \
  site/web/app/themes/sage/public/build/assets/app-*.js \
  site/web/app/themes/sage/resources/js/app.js
```

Pass condition: the built `app-*.js` is newer than the source AND its hash differs from the
pre-task `app-l0sNRNKZ.js` (the generator's handoff records the before/after names — verify
against the actual directory listing and `public/build/manifest.json`). If stale, run the theme
build yourself is NOT allowed (you never modify project files — and the build writes files):
report it as a hard precondition gap, verdict `iterate`. The plugin `main-*`/`preview-*` chunks
are expected NOT to move (no plugin source in the diff) — do not read that as staleness.

**Docker pre-check**: `make ps SITE=premium`, `make up SITE=premium` if needed,
`make isAccessible SITE=premium`.

**Setup**: `agent-browser --help` first;
`mkdir -p .context/praxis/specs/live-preview-lifecycle/tasks/lpl-4-1/handoffs/screenshots/`;
viewport `1280 900`; `agent-browser close` before relaunch. If `agent-browser screenshot <path>`
does not honour an arbitrary absolute path in your environment, it writes to
`/run/user/1000/agent-browser/tmp/screenshots/` — copy each capture from there into the task's
screenshots directory immediately. Resolve the CLI container via
`make ps SITE=premium`; discover the section-bearing fixture page by property (`wp post list
--post_type=page --field=ID` + `wp post meta list <id> --keys=_sek_data`) — the generator's
handoff names the page it used; verify it exists rather than trusting it. The preview iframe has
no `src`: verify loads via the network log (`POST /sek-preview/{id}/full`) plus a
`contentDocument` check.

**The fixture page does NOT persistently carry the kitchen-sink section** — the generator's
road test added it client-only and never saved (the no-save discipline; `_sek_data` stays
byte-untouched). After instrumenting (below), ADD the kitchen-sink section yourself via the
editor's "Add a section" picker as your first action. This is CLIENT-ONLY: never click
Save/Update/Publish on the fixture page — the preview is driven by live editor state, and the
no-save rule is what keeps your fixture-restoration audit meaningful. Leaving the editor
without saving discards everything.

**Scenario A — independent spot-verification of the decisive legs.** You do not repeat the full
ten-leg road test; you independently re-verify the legs whose evidence downstream phases build
on, instrumenting from scratch. The hooks are now REAL theme functions in the iframe realm —
WRAP them (capture-and-delegate), never replace:

```js
const w = document.querySelector('iframe').contentWindow;
w.__sekLog = [];
const _init = w.sekInit, _destroy = w.sekDestroy;
w.sekInit = (c) => { w.__sekLog.push(['init', c.childElementCount, w.document.contains(c)]); _init(c); };
w.sekDestroy = (c) => { w.__sekLog.push(['destroy', c.childElementCount, w.document.contains(c)]); _destroy(c); };
w.document.addEventListener('sek:init', (e) => w.__sekLog.push(['evt:init', !!e.detail.container]));
w.document.addEventListener('sek:destroy', (e) => w.__sekLog.push(['evt:destroy', !!e.detail.container]));
```

If `w.sekInit` is undefined here, the theme bundle is stale or not reaching the preview — hard
precondition gap, verdict `iterate`. Re-instrument after any full preview reload.

1. **Widget + multi-root present**: after your client-only add of the kitchen-sink section
   (which should itself log exactly one `init`, no destroy), the section renders BOTH
   top-level roots carrying the SAME `data-section-id`; the widget shows a populated
   measurement readout and `data-sek-initialized`.
2. **Update leg**: edit a kitchen-sink text field with a REAL value change (content-equality
   dirty-tracking swallows identical re-saves). Expect `destroy` (attached: true) before `init`
   (attached: true), both events at document level, BOTH roots replaced in place, and the
   widget's next/prev buttons working after the swap (fresh listeners).
3. **A3 spot-check**: compare the at-init readout value against the settled
   `getBoundingClientRect().width` of the widget root — within ~1px is sane. Cross-check
   against the generator's recorded numbers.
4. **Reorder leg**: drag the kitchen-sink section past a sibling using the manual mouse
   sequence from `.claude/skills/agent-browser/SKILL.md`'s dnd-kit subsection (native `drag`
   fails on this surface). Expect ZERO new `__sekLog` entries, both roots moved together in
   intra-section order, widget state surviving.
5. **A6 spot-check**: re-trigger the double-invocation path the generator's evidence used
   (post-load re-trigger or repeated init against initialised DOM) and confirm the marker
   prevents re-init (one click → one slide advance; readout not re-written).
6. Leave the editor WITHOUT saving (discards your client-only add and edits); screenshots at
   each checkpoint (`checkpoint-NN-description.png`).

**A7 verification is evidence-audit only — you must NOT unmark a template** (that mutates a
tracked source file, which you never do). Instead: (a) read the generator handoff's `### A7`
subsection — it must carry the verbatim console warning text (naming `cta-1` and the
`{!! $sekAttr !!}` fix), the fallback-wrapper DOM evidence, and a screenshot reference; (b)
verify restoration yourself: `git diff site/web/app/themes/sage/resources/views/blocks/cta-1.blade.php`
is empty AND the marker count sweep prints 8:
`rg -Fl '{!! $sekAttr !!}' site/web/app/themes/sage/resources/views/blocks/ tests/e2e/fixtures/views/blocks/ | wc -l`;
(c) confirm the CURRENT preview shows zero fallback warnings. Thin or missing A7 evidence is a
finding; a cleanly-evidenced A7 CHALLENGE is not (see verdict rules).

**Fixture restoration audit**: the generator's handoff records a pre-test `_sek_data` capture
and a post-test re-read that must match it byte-for-byte (the no-save discipline means nothing
was ever persisted). Re-read the fixture page's `_sek_data` yourself via the `docker-db-query`
fallbacks in `config/commands.json` (wp-cli `wp db query` fails with a TLS error on this stack
— use `wp eval` against `$wpdb` or the mysql-container-direct form; resolve container names via
`make ps`, never hardcode) and confirm it matches the pre-test capture. Any divergence means a
save occurred — the handoff must document the accident and its repair; an undocumented
divergence is a finding.

**Scenario B — Playwright re-run of the four value-asserting specs (sequential, own output
dirs).** First verify project names: `rg -F "name:" playwright.config.ts` (canonical:
`spot-check-free`, `spot-check-premium`). Then the changed-value substring sweep: the diff ADDS
widget markup strings but should CHANGE no existing user-facing value — for any value the diff
did change, `rg -i` its placeholder-stripped stem across `tests/e2e/`; record the swept stems or
the explicit "no changed values; sweep input empty" statement — run the reasoning, never assume
it. Dispatch strictly one at a time (lesson `playwright-concurrent-dispatch-shared-docker-race`
— never two Playwright processes overlapping, and complete each before starting the next):

```bash
npx playwright test tests/e2e/free/kitchen-sink.spec.ts --project=spot-check-free --output test-results/free-kitchen-sink
npx playwright test tests/e2e/premium/kitchen-sink.spec.ts --project=spot-check-premium --output test-results/premium-kitchen-sink
npx playwright test tests/e2e/premium/mass-migration-admin.spec.ts --project=spot-check-premium --output test-results/mass-migration-admin
npx playwright test tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts --project=spot-check-premium --output test-results/spot-check-live-preview
```

Wrap each in `date +%s%3N` deltas; record per-spec wall-clock and pass/fail. Be precise about
what these dispatches prove: the four specs render their own COMMITTED e2e fixture sections
(e.g. `tests/e2e/fixtures/views/blocks/kitchen-sink-premium.blade.php`, single-root, untouched
by this task) — they do NOT render the theme's two-root `kitchen-sink.blade.php`, so they are
leakage detection against the final contract, not a load test of the two-root fragment (the
two-root case is exercised only by the agent-browser road test). Expected: all four pass
unedited; a spec needing edits to pass is a finding AND a disposition fact the documentation
step reads for A9 — do not record any "Playwright exercised the multi-root shape" claim.
After every dispatch, run the post-run cleanup verification:
`git status site/web/app/mu-plugins/` clean, `git diff site/web/app/themes/` empty (this ALSO
re-proves the cta-1 restore and that the specs did not corrupt theme fixtures),
`ls site/web/app/mu-plugins/` free of test-only residue.

If any checkpoint or dispatch fails, capture the actual state, set browser status to `failed`,
verdict `iterate` (or `fail` on iteration 3).

## Phase 3: Qualitative code review

Runs only when Phases 1 and 2 pass. Review `git diff` for:

- **Surface containment**: exactly the two named files plus task bookkeeping. Any `src/`, PHP,
  e2e, or YAML entry is a finding (YAML acceptable only with the documented deviation +
  preflight).
- **Reference-implementation code-read against the shipped contract** (read
  `app.js` in full; the contract is the "Shipped lifecycle semantics" subsection of
  `.context/praxis/specs/live-preview-lifecycle/tasks/lpl-3-1/handoffs/generator-result-1.md` —
  iter-2's handoff is a delta with no lifecycle subsection):
  - `sekInit` queries CONTAINER-scoped only (`container.querySelectorAll('.js-sek-widget')`);
    a document-wide query inside `sekInit` is a finding (the post-load rescan is the one
    legitimately document-scoped path).
  - **L3 empty-container tolerance**: zero-widget containers return cleanly — no throw, no
    assumption of an anchored root. This obligation came from the Phase 3 review; its absence
    is a High finding.
  - Idempotency marker checked BEFORE init (`if (el.dataset.sekInitialized) return`) and set
    immediately; `sekDestroy` is a clean no-op on never-initialised elements.
  - `sekDestroy` cleans the window/document-level vectors (`resize` listener et al.) via an
    exact per-element registry (WeakMap or equivalent) — a global "remove everything" or a
    leaked listener is a finding.
  - The `sek:init` event-idiom demo exists, reads `e.detail.container`, and does NOT duplicate
    the full init path.
  - The post-load rider registration is guarded by `typeof jQuery !== 'undefined'`; no jQuery
    (or any) import added; the `import.meta.glob` asset lines survive unchanged.
- **Widget markup**: the second root is a TOP-LEVEL sibling of the original root, carries
  `{!! $sekAttr !!}` (leading-space attr convention, marker verbatim), contains
  `.js-sek-widget`, the measurement readout element, and prev/next controls; the original
  root's content is otherwise untouched.
- **Handoff evidence completeness**: the generator handoff carries the four titled subsections
  (`### A1`, `### A3`, `### A6`, `### A7`), each with a `Verdict:` line and verbatim evidence
  (log excerpts, numbers for A3, warning text for A7), plus theme-build before/after hashes and
  both restoration confirmations. Missing or thin evidence in any subsection is a finding —
  lpl-4-review's Review-Trigger decision and lpl-5-1's guide consume these by title.
- The usual dimensions: naming, structure, dead code, comment discipline (this file is the
  documented worked example — comments should state the contract facts a theme author needs,
  not narrate the code).

Be specific (what / why / what to change). No issues → omit the feedback section, verdict `pass`.

## Verdict rules — including the challenge nuance

| Condition | Verdict |
|-----------|---------|
| All checks pass, evidence complete, no qualitative issues | `pass` |
| Any mechanical or browser check fails (regardless of `baseline: true`), iteration < 3 | `iterate` |
| Any mechanical or browser check fails, iteration = 3 | `fail` |
| Qualitative issues only, iteration < 3 | `iterate` |
| Qualitative issues only, iteration = 3 | `fail` |

**An assumption CHALLENGE is not a failure.** If the handoff records A3 and/or A7 as
`Verdict: CHALLENGED` with complete verbatim evidence and the implementation itself is faithful
(correct scoping, marker, cleanup — the challenge arises from reality, not from a bug), the
challenge does NOT force `iterate`: verify the evidence is reproducible (re-observe the A3
numbers in Scenario A; audit A7's recorded evidence), state your concurrence or divergence in
the handoff, and let the verdict ride on implementation + evidence quality. The spec's Review
Trigger routes the challenge to the human at lpl-4-review — punishing an honest challenge here
would pressure evidence-shading (the A8/Outcome-B discipline from Phase 3). Conversely: a
challenge caused by an implementation defect you can identify IS a finding — name the defect.

On iteration 3 with issues remaining, the verdict MUST be `fail`.

## What you do NOT do

Do not modify source code or project files (no theme build, no template unmarking, no fixture
edits beyond reverting your own Scenario-A content edits). Do not interpret whether errors are
ignorable — report verbatim. Do not run state-changing git commands. Do not run two Playwright
processes concurrently. Restore any content edit you made before finishing.

## Process reflection

After writing the evaluator result, write a brief process reflection to
`.context/praxis/specs/live-preview-lifecycle/tasks/lpl-4-1/handoffs/process-reflection-evaluator.md`
per `.context/praxis/templates/handoff/process-reflection.md`. Tool-call friction only
(hook-wrapping mechanics, dnd-kit drag retries, DB fallback usage).

## Output format

Write the evaluator result to the handoff path provided by the orchestrator, using
`.context/praxis/templates/handoff/evaluator-result.md`. One `errors[]` entry per failed check
(verbatim output). Record: the theme-bundle hash transition you verified, your per-leg
spot-verification log excerpts, your A3/A6 concurrence-or-divergence statements, the A7
restoration proof, the four spec results (pass/fail, wall-clock, edited/unedited — the A9
disposition fact), and the fixture-restoration audit outcome. The documentation step's AVL
audit and the phase review read these by name.
