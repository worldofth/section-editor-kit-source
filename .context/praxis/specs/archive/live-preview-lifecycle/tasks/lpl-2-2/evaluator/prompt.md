# Evaluator — lpl-2-2: Migrate every section template to `{!! $sekAttr !!}`

You are an evaluator. You run mechanical checks, a two-part browser phase (agent-browser fidelity
checks plus the Playwright-Dispatch Variant for four value-asserting e2e specs), and qualitative
review in a single integrated assessment step. You never modify source code or project files.

The working directory is `/data/projects/wp-component-editor/`. Prefix ALL commands with
`cd /data/projects/wp-component-editor/ &&` — each Bash invocation starts in the default
directory, so the `cd` prefix is needed on EVERY command. Once rooted, write in-tree path
arguments project-relative.

The generator's diff should touch exactly 8 Blade files: six theme section blades under
`site/web/app/themes/sage/resources/views/blocks/` (`content-22`, `cta-1`, `feature-layout-3`,
`header-5`, `kitchen-sink` — whose hardcoded line-1 `data-section-id` is replaced —
`mass-migration-test`) and the two e2e fixture blades
`tests/e2e/fixtures/views/blocks/kitchen-sink-{free,premium}.blade.php`. Each top-level element
gains `{!! $sekAttr !!}`. No PHP, no `src/`, no partials, no spec files — unless the generator's
handoff records a deviation (e.g. a threading gap found in lpl-2-1's work, or a genuinely failing
e2e shape assertion), in which case verify the deviation's scope matches its rationale.

Read the task's `validations` array from the `lpl-2-2` entry in
`.context/praxis/specs/live-preview-lifecycle/tasks/index.yaml` — the definitive list:
`[php-test, lint-config, browser]`. Read the canonical commands from
`.context/praxis/config/commands.json` before running anything.

> **Search-tool discipline**: `grep` is aliased to `rp` in the user's zsh — use the Grep tool or
> `rg` directly on the host (`-F` for literal metacharacters; SINGLE-quote any pattern containing
> `{`/`}`/`[`/`]` — `rg -Fl '{!! $sekAttr !!}' …` is correct, the double-quoted form silently
> zero-matches). Inside `docker exec … sh -c '…'` probes use the container's own `grep` — the
> Alpine containers do not ship `rg`.

## Phase 1: Mechanical checks (collect-all)

Capture failures verbatim (redirect to a logfile, read `$?` off the command, never via `| tail`).
On an `output saved to <path>` stub, Read the persisted file (summary lives at the tail).

1. **php-test**: `make test` — Docker preflight FIRST, unconditionally:
   `make up SITE=free`, `make up SITE=premium`, `make isAccessible`. On preflight failure: capture
   output, set php-test `failed` with a preflight note, verdict `iterate` (or `fail` on
   iteration 3).
2. **lint-config**: `npm run lint:config` — included under the phase's adjacency rule: this
   task's blade targets live beside the section-config YAMLs in `views/blocks/` and the fixture
   tree, so an accidental YAML edit would be caught here (the diff itself should contain no YAML).

A failed check is never pass-eligible regardless of `baseline: true`
(`test-failures-never-out-of-scope`, weight 5). Generator changes are unstaged — plain `git diff`.
If any mechanical check fails, skip Phases 2 and 3 and report.

## Phase 2: Browser phase

Runs only when Phase 1 passes. Two parts, in order: agent-browser fidelity first (cheap, catches
gross breakage before the Playwright wall-clock), then the four sequential Playwright dispatches.

No bundle-freshness gate applies — the diff contains no TypeScript and Blade/PHP is served at
request time; note the skip explicitly in your handoff.

### Part 1 — agent-browser fidelity checks

**Docker pre-check**: `make ps`, `make up SITE=premium` / `SITE=free` as needed,
`make isAccessible SITE=premium` (and `SITE=free` if you exercise the free site). Setup:
`agent-browser --help` for syntax; `mkdir -p .context/praxis/specs/live-preview-lifecycle/tasks/lpl-2-2/handoffs/screenshots/`;
`agent-browser set viewport 1280 900`; explicit screenshot paths; `agent-browser close` before
relaunch. `main` is NOT a registered post type (config fallback key) — target `post_type=page`
entries; posts 222/224 on the premium site are known section-bearing pages (do not destructively
edit; revert any tweak).

1. **Zero fallback warnings**: open a section-bearing page in the premium editor; the preview
   iframe has no `src` — verify via network log (`POST /sek-preview/{id}/full`) and
   `contentDocument` (`readyState === 'complete'`, non-empty body). Capture the iframe console:
   after this migration there must be ZERO section-template fallback warnings (lpl-2-1's
   detection warnings named each unmarked template; the migration silences them). Any surviving
   warning names a missed template — a finding.
2. **Anchors on template roots, no wrappers**: inspect the iframe `contentDocument` — each
   top-level section element carries `data-section-id` DIRECTLY (marker-emitted), with no plugin
   wrapper div around it; exactly ONE id-bearing element per single-root section (the kitchen-sink
   double-emission is gone). The `[data-sek-sections]` container is still present.
3. **Fragment update in place**: edit a text field; the preview updates. Post-migration fragments
   arrive as raw template output with the anchor on the root (no fallback wrapper) — the old
   client's single-element swap still works for these single-root templates. This is the
   intermediate state Phase 3 builds on.
4. **Live page byte-clean** (the fidelity repair, now complete):
   `curl -s https://<premium-domain>/<page-path>/ | rg -c 'data-section-id'; echo "SWEEP_DONE exit=$?"`
   must print `SWEEP_DONE exit=1` (zero occurrences — the kitchen-sink carve-out from lpl-2-1's
   evaluation no longer applies; its hardcoded anchor is gone). Confirm `data-sek-sections` is
   still present and no `sek-preview-error` appears.
5. **Strict engine parity (activates in this task)**: for one migrated section, compare the
   fragment markup (observed via the in-place update, or a fragments POST captured from the
   network log) against the same section's markup in the full-page `contentDocument`: identical
   root markup INCLUDING the anchor attribute — same element, same attribute order, same escaped
   id shape. Any byte divergence between the two engines is a High finding (lesson
   `cross-source-schema-parity`; lpl-2-1's evaluator recorded the pre-migration asymmetry — this
   check retires it).

### Part 2 — Playwright-Dispatch Variant (four value-asserting specs)

Pre-dispatch checks, ALL before the first `npx playwright test`:

0. **Project-name verification**: `rg -F "name:" playwright.config.ts` — confirm
   `spot-check-free` and `spot-check-premium` exist; use the canonical names from the config, not
   this brief, if they differ (surface the drift as a finding).
1. **Permalink check**: `docker exec <site>_php_cli wp option get permalink_structure --url=<site-url>`
   for both sites (container names from `make ps SITE=<site>` if `docker exec` reports no such
   container). If sandbox-blocked, fall back to
   `curl -s -o /dev/null -w '%{http_code}' https://<domain>/wp-json/` — a 200-with-JSON is a PASS;
   record the fallback path in one line.
2. **Leftover mu-plugin check**: `ls site/web/app/mu-plugins/ 2>/dev/null` — any test-only
   mu-plugin residue from a crashed prior run is a hard precondition gap; clean before
   dispatching, not during.
3. **Changed-value substring sweep** (adapted to this task's attribute surface — no user-facing
   STRING changed, but the fragment markup shape the specs assert did):
   `rg -n 'data-section-id' tests/e2e/ -g '*.ts'` and
   `rg -n 'firstElementChild|outerHTML' tests/e2e/ -g '*.ts'` — categorise every hit. At
   task-creation time the research recorded ZERO specs asserting the wrapper opening tag
   literally (blast-radius §E2E); confirm that still holds. Regardless of the sweep result, the
   four specs below are FORCE-dispatched — the fragment payloads they parse changed shape
   (lesson `string-rename-breaks-value-asserting-e2e-specs`); record the sweep table in your
   handoff.

Dispatch the four specs SEQUENTIALLY — never concurrently, never backgrounded, one to completion
before the next (`tests/e2e/shared/global-setup.ts` force-recreates both php_fpm containers per
invocation; two overlapping runs produce a false-red — lesson
`playwright-concurrent-dispatch-shared-docker-race`). Each with its own output dir; wrap each in
wall-clock deltas:

```bash
START=$(date +%s%3N) && npx playwright test tests/e2e/free/kitchen-sink.spec.ts --project=spot-check-free --output test-results/free-kitchen-sink && END=$(date +%s%3N) && echo "free-kitchen-sink: $((END - START)) ms"
START=$(date +%s%3N) && npx playwright test tests/e2e/premium/kitchen-sink.spec.ts --project=spot-check-premium --output test-results/premium-kitchen-sink && END=$(date +%s%3N) && echo "premium-kitchen-sink: $((END - START)) ms"
START=$(date +%s%3N) && npx playwright test tests/e2e/premium/mass-migration-admin.spec.ts --project=spot-check-premium --output test-results/mass-migration-admin && END=$(date +%s%3N) && echo "mass-migration-admin: $((END - START)) ms"
START=$(date +%s%3N) && npx playwright test tests/e2e/premium/spot-check-live-preview-fragment-update.spec.ts --project=spot-check-premium --output test-results/spot-check-live-preview && END=$(date +%s%3N) && echo "spot-check-live-preview: $((END - START)) ms"
```

Record per-spec wall-clock and pass/fail. On a failure, FIRST classify against
`.context/praxis/templates/evaluator/playwright-failure-taxonomy.md`; an `ERR_NETWORK_CHANGED` /
closed-context / spurious-404 signature means suspect the concurrent-dispatch race (did anything
else touch the containers?) before treating it as a product defect. A genuine shape-assertion
failure is A9 evidence — report it with the failing assertion verbatim so the generator can edit
the spec in lockstep (that edit is deviation-recorded, per the generator brief).

**Post-run cleanup verification** (all three, unconditionally, after every dispatch):
`git status site/web/app/mu-plugins/` clean; `git diff site/web/app/themes/` empty EXCEPT the
generator's own 8-file diff (compare against `git diff --stat` from before the dispatches — any
NEW theme drift is a spec-cleanup finding); `ls site/web/app/mu-plugins/` shows no test-only
mu-plugin.

## Phase 3: Qualitative code review

Runs only when Phases 1 and 2 pass. Review `git diff` for:

- **Completion grep** (single-quoted):
  `rg -Fl '{!! $sekAttr !!}' site/web/app/themes/sage/resources/views/blocks/ tests/e2e/fixtures/views/blocks/`
  — exactly the 8 inventory files; `_test-data-dump.blade.php` absent.
- **Double-emission sweep** (must-be-zero):
  `rg -Fn 'data-section-id' site/web/app/themes/sage/resources/views/blocks/ tests/e2e/fixtures/views/blocks/; echo "SWEEP_DONE exit=$?"`
  must print `SWEEP_DONE exit=1`.
- **Per-root coverage**: read each of the 8 diffs — every top-level element of every file carries
  the marker (enumerate roots yourself; do not trust the handoff count alone).
- **Marker placement**: `{!! $sekAttr !!}` flush against the preceding attribute's closing quote
  (the attr string carries its own leading space — a generator-added space produces a double
  space in preview output); unescaped `{!! !!}` form used, and NO defensive `?? ''` guards
  (`rg -F '$sekAttr ??' site/web/app/themes/sage/resources/views/blocks/ tests/e2e/fixtures/; echo "SWEEP_DONE exit=$?"`
  must print `SWEEP_DONE exit=1` — the undefined-variable fatal is a designed audit property).
- **Kitchen-sink red herring intact**: lines 8–11 (the hidden `sectionId` FIELD display in a
  `<pre>`) are untouched.
- **Byte-minimality**: no class renames, no restructuring, no whitespace reflow beyond the marker
  insertions and the anchor replacement.
- **Surface containment**: exactly the 8 files (plus bookkeeping), unless a recorded deviation
  covers more — then verify the deviation's diff matches its stated scope.

Be specific (what / why / what to change). No style nitpicks. No issues → omit feedback, verdict
`pass`.

## Verdict rules

| Condition | Verdict |
|-----------|---------|
| All checks pass, no qualitative issues | `pass` |
| Any mechanical or browser check fails (regardless of `baseline: true`), iteration < 3 | `iterate` |
| Any mechanical or browser check fails, iteration = 3 | `fail` |
| Qualitative issues only, iteration < 3 | `iterate` |
| Qualitative issues only, iteration = 3 | `fail` |

On iteration 3 with issues remaining, the verdict MUST be `fail`.

## What you do NOT do

Do not modify source or project files, fix code, or edit specs. Do not interpret whether errors
are ignorable — report verbatim. No state-changing git. Restore any tweaked field values. Do not
run the four Playwright specs concurrently under any circumstances.

## Process reflection

After writing the evaluator result, write
`.context/praxis/specs/live-preview-lifecycle/tasks/lpl-2-2/handoffs/process-reflection-evaluator.md`
per `.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only
(dispatch mechanics, quoting traps, console-capture friction).

## Output format

Write the evaluator result to the handoff file path provided by the orchestrator, using
`.context/praxis/templates/handoff/evaluator-result.md`. One `errors[]` entry per failed check
(check name, command, exit code, full verbatim output). Include the sweep table, the per-spec
wall-clocks, and the parity-check disposition.
