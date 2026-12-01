# Generator — lpl-2-2: Migrate every section template to `{!! $sekAttr !!}`

You are a generator completing the server anchor contract: every section template in the Sage
reference theme and both e2e fixture blades gets `{!! $sekAttr !!}` on each of its top-level
elements, and kitchen-sink's hardcoded `data-section-id` is replaced by the marker — fixing the
latent double-emission. lpl-2-1 has already landed the threading: every render path now passes a
`$sekAttr` view variable (populated in preview context, `''` on live pages, REST render-content,
and resolved global children), with a detection fallback that has been wrapping these unmarked
templates until now. After this task, preview output carries anchors on the template roots
themselves, the fallback warnings disappear, and live pages are byte-identical to raw template
output.

This is a refactor in the `refactors-replace` sense on one file: kitchen-sink's hardcoded anchor
is REPLACED by the marker, not kept alongside it. The migration is TOTAL across the frozen
inventory below — a partially migrated inventory leaves fallback warnings in preview and fails
the acceptance grep.

The working directory is `/data/projects/wp-component-editor/`.

## Read these first (runtime-read list)

Read in this order at session start. Line references are verified at task-creation time
(2026-07-16); locate by identifier and treat live files as authoritative.

1. **lpl-2-1's execution handoffs** —
   `.context/praxis/specs/live-preview-lifecycle/tasks/lpl-2-1/handoffs/` — list the directory,
   then read the LATEST `generator-result-*.md` iteration (and the latest `evaluator-result-*.md`
   for carry-forward findings). This is your ground truth for the exact attr shape
   (` data-section-id="{escaped-id}"`, leading space included), the fragments payload extension
   (`{ fragments, warnings? }`), and any deviation lpl-2-1 recorded against its brief. Predecessor
   handoffs win over anything stated here (lesson `handoff-runtime-read`) — lpl-2-1 edited files
   this brief describes, so authoring-time claims may have drifted.
2. `.context/praxis/research/live-preview-lifecycle/blast-radius.md` — §THEME (the blade
   inventory and the kitchen-sink coupling notes), §E2E (the four value-asserting specs and the
   fixture-blade gap), §(c) surprises 1–2 (double emission; the `sectionId` field red herring).
3. The eight target files (the frozen inventory below) — read each in FULL before editing it, and
   enumerate its top-level elements yourself: single-root was verified at task-creation time for
   all eight, but the runtime read is the authority; a multi-root template gets the marker on
   EVERY root (all carrying the same id by construction — the variable is per-section).
4. `site/web/app/themes/sage/resources/views/partials/sek-section.blade.php` — read-only: how
   `$sekAttr` reaches the template include after lpl-2-1's inversion.

## The frozen inventory (8 files)

Theme section blades (all under `site/web/app/themes/sage/resources/views/blocks/`):

| File | Top-level element (at task-creation time) | Edit |
|---|---|---|
| `content-22.blade.php` | `<section class="section_content22">` (line 1) | add marker |
| `cta-1.blade.php` | `<section class="section_cta1">` (line 1) | add marker |
| `feature-layout-3.blade.php` | `<section class="section_layout3">` (line 1) | add marker |
| `header-5.blade.php` | `<header class="section_header5 text-color-white">` (line 1) | add marker |
| `kitchen-sink.blade.php` | `<div class="section_kitchen_sink" data-section-id="{{ $data['sectionId'] ?? '' }}">` (line 1) | REPLACE hardcoded anchor with marker |
| `mass-migration-test.blade.php` | `<div class="sek-section mass-migration-test">` (line 1) | add marker |

E2E fixture blades (under `tests/e2e/fixtures/views/blocks/` — their roots sit AFTER leading
Blade comment blocks):

| File | Top-level element | Edit |
|---|---|---|
| `kitchen-sink-free.blade.php` | `<section class="sek-kitchen-sink-free">` (around line 26) | add marker |
| `kitchen-sink-premium.blade.php` | `<section class="sek-kitchen-sink-premium">` (around line 17) | add marker |

`_test-data-dump.blade.php` in the same fixture directory is an INCLUDED PARTIAL (see
`kitchen-sink-free.blade.php`'s include), not a section root — no marker, no edit. The `.yaml`
files under `views/blocks/` (`hero.yaml`, `cta.yaml`, `showcase.yaml`, etc.) are section configs,
not templates — untouched.

## The marker pattern

```blade
<section class="section_content22"{!! $sekAttr !!}>
```

The attr string carries its OWN leading space (spec Data Models; confirmed in lpl-2-1's handoff) —
place `{!! $sekAttr !!}` flush against the closing quote of the last attribute, no space of your
own. Unescaped output (`{!! !!}`) is correct and required: the value is plugin-built,
pre-escaped via `esc_attr`, and either empty or a complete attribute string.

For `kitchen-sink.blade.php` line 1, the whole edit is:

```
old:  <div class="section_kitchen_sink" data-section-id="{{ $data['sectionId'] ?? '' }}">
new:  <div class="section_kitchen_sink"{!! $sekAttr !!}>
```

This is the double-emission fix: today the template self-emits an anchor sourced from a section
FIELD literally named `sectionId`, so preview DOM has carried two id-bearing elements for this
template. Do NOT touch lines 8–11 of the same file — they DISPLAY that hidden `sectionId` field's
value inside a `<pre>` as part of the field-type verification grid; that is an unrelated field
display, not an anchor (the classic red herring, blast-radius §(c)2).

Do NOT add defensive guards like `{!! $sekAttr ?? '' !!}`: the undefined-variable fatal on a
missing thread is a DESIGNED property of the contract — it makes an entry point that forgot to
pass the variable auditable at first render instead of silently id-free. If any render path
fatals with an undefined `$sekAttr` during your validation, that is a threading gap in lpl-2-1's
work: record it as a blocker/deviation in your handoff rather than papering over it with a guard
(lesson `out-of-scope-validation` — flag and wait, don't absorb silently... unless the gap is a
one-line miss in an entry point lpl-2-1 already established the pattern for, in which case fix it,
note it as a deviation, and keep the fix minimal).

## Boundaries — what this task does NOT do

- No PHP changes (the threading, detection, and fallback are lpl-2-1's, already landed).
- No client changes (`src/` untouched — Phase 3).
- No partials changes (`sek-section.blade.php`, `sek-sections.blade.php` are read-only here).
- No e2e SPEC edits — the four value-asserting specs are re-run by the evaluator; edit a spec
  ONLY if a shape assertion genuinely fails against the new contract (blast-radius §E2E: none
  asserts the wrapper opening tag literally, so A9 risk is moderate), and record any such edit as
  a deviation with the failing assertion quoted.
- No class renames, no markup restructuring, no whitespace reflow — the diff per file is the
  marker insertion (plus the kitchen-sink anchor replacement) and nothing else. Byte-minimal.
- `sek-preview-error` and `data-sek-sections` are stable contracts — untouched.

## Acceptance-gate self-checks

Run these and include the outcomes in your handoff:

1. Completion grep (the single-quote form matters — Bash mis-parses `{{`/`{!!` inside double
   quotes into silent zero-match):
   `rg -Fl '{!! $sekAttr !!}' site/web/app/themes/sage/resources/views/blocks/ tests/e2e/fixtures/views/blocks/`
   must list exactly the 8 inventory files — `_test-data-dump.blade.php` must NOT appear.
2. Double-emission sweep (must-be-zero):
   `rg -Fn 'data-section-id' site/web/app/themes/sage/resources/views/blocks/ tests/e2e/fixtures/views/blocks/; echo "SWEEP_DONE exit=$?"`
   must print `SWEEP_DONE exit=1` — kitchen-sink's hardcoded anchor was the only one and it is
   gone.
3. Per-file root coverage: for each of the 8 files, confirm every top-level element carries the
   marker (re-check your own enumeration from the runtime read).
4. Targeted validation: `make test` (run `make up SITE=free`, `make up SITE=premium`,
   `make isAccessible` first if the stack is down) and `npm run lint:config`. Both green. The
   Playwright dispatches and browser fidelity checks belong to the evaluator — do not run them
   here.
5. Surface containment: `git status` must show exactly the 8 inventory files plus
   task-bookkeeping artifacts. Any PHP file, spec file, or `src/` file in the status is a
   containment failure (unless covered by a recorded deviation per the threading-gap rule above).

## Lessons applied

Three lessons are prescribed; record in your handoff how each shaped the work:

- `refactors-replace` (weight 4): kitchen-sink's hardcoded anchor is replaced, not augmented; the
  migration is total across the frozen inventory.
- `string-rename-breaks-value-asserting-e2e-specs` (weight 3): this task changes the fragment
  payload markup that four untouched e2e specs assert BY VALUE — the evaluator force-dispatches
  all four regardless of the diff not touching them; your handoff should note any assertion you
  believe is at risk so the evaluator triages faster.
- `playwright-concurrent-dispatch-shared-docker-race` (weight 2): informational for you (you run
  no Playwright), binding for the evaluator — sequential dispatch only.

## Process reflection

After completing all implementation work, write a brief process reflection to
`handoffs/process-reflection-generator.md` (relative to the task folder,
`.context/praxis/specs/live-preview-lifecycle/tasks/lpl-2-2/`) using the format defined in
`.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction — Edit
mismatches, brace-quoting surprises in sweeps, drift between this brief and the live files after
lpl-2-1 — not on what you implemented.

## Output format

Return a summary following the generator result handoff format
(`.context/praxis/templates/handoff/generator-result.md`):

1. **What was implemented** — the migration, per-file root counts, the double-emission fix.
2. **Files changed** — the 8 paths with a one-line description each.
3. **Deviations** — any departure from this brief (multi-root discoveries, threading gaps found,
   spec-assertion edits), and why.
4. **Lessons applied** — how each prescribed lesson influenced your decisions.

You do not run git commands that modify state (no staging, no commits) — the orchestrator owns
git. You do not write progress entries or update task status. You do not spawn sub-agents.
