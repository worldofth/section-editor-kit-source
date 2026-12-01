# Task Creation Result — cef-7-4

## Task overview

cef-7-4 closes three rendering bugs in the Phase 7 kitchen-sink Blade fixture:
F-1 (ksFile `htmlspecialchars` crash on array value), F-7 (ksGallery iterates
full attachment objects triggering the same crash), F-3 (ksRepeater reads
non-existent `['values']['…']` nested key). All three share a root cause —
Blade expressions treating compound array values as scalars — and all three
live in the same file, `site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php`.
The task produces zero WCE source changes; it is pure test-fixture repair.

## Template catalogue patterns referenced

Generator prompt adapts `generator/coordinated-fix.md`. The coordinated-fix
pattern's core move — require a sweep table listing every candidate for the
same bug class across the whole file — fits this task's shape: three named
findings sharing a root cause, with realistic risk that the generator will
close the three named cases and miss a parallel sibling. The prompt also
embeds the `fix-all-errors` discipline.

Evaluator prompt adapts `evaluator/prompt.md`. All TypeScript checks are
stripped (no TS touched). `php-test` is stripped (no PHP touched). Only
`build` remains as a mechanical check (Sage compiles Blade during build, so
a syntax error would surface here) and `browser` as the substantive
validation.

Documentation prompt uses `documentation/standard.md` straight with a
conditional downgrade to deviation if the generator reports unexpected
departures. No deviation is expected for a fixture-only change.

## Validations rationale

`validations: [browser]`.

- `browser` — confirmed in commands.json's browser-testing stanza; required
  because the task's acceptance test is DOM inspection of rendered values.
- `type-check`, `lint`, `test`, `php-test` — excluded because the task
  touches no TypeScript, React, or PHP source.
- `build` — intentionally excluded from `validations` but the evaluator
  still runs `npm run build` as a prerequisite check because Sage compiles
  Blade templates during build and a Blade syntax error surfaces there. The
  generator prompt's Step 4 makes this explicit ("Sage compiles Blade
  templates during the build step, so a Blade syntax error surfaces here
  as a build failure. A clean build is mandatory before handoff."). The
  `validations` array reflects substantive scope (what this task's
  acceptance is graded on); `build` is a mechanical prerequisite covered
  by the evaluator's prompt instructions.

## Prompt design choices

The generator prompt is optimised for **sweep completeness**. The risk with
a coordinated-fix task is the generator closes the three named findings,
runs out of attention, and misses a fourth or fifth parallel case that would
crash on a later authoring session. The sweep table is embedded as a required
deliverable — not optional, not "if you have time". Generator handoff is
rejected by the evaluator spot-check if the sweep table is absent or
obviously incomplete.

The prompt explicitly fences scope: ONLY `kitchen-sink.blade.php`. cef-7-5
owns `ksSelectMultiple` and `ksCheckbox` (which live in the same Blade file
but require WCE source changes). The prompt calls out lines 60–76 and 79–93
as OFF-LIMITS so a generator that accidentally "fixes all the things" stays
in its lane.

Line-number references in the predecessor-output section are keyed to the
file as it was at task-authoring time. The prompt reminds the generator to
re-read the file before editing in case downstream commits shifted layout.

The static context file `generator/findings-extract.md` carries verbatim
descriptions of the three findings. This exists so the generator doesn't
have to scan the full 370-line render-fidelity-findings.md to extract the
three bullets relevant to its scope. The full findings are referenced but
not required reading.

The evaluator prompt is optimised for **browser DOM grounding**. Its
scenario names specific values to author (distinct per-row platform/url
entries) and specific DOM selectors to check (`[data-handle="ksFile"]`,
etc.), so the evaluator has concrete acceptance criteria rather than "looks
right". The `browser-crash-fallback-via-analysis` lesson is referenced only
as a recovery path if the browser hits an unexpected crash; the expectation
is the fix works cleanly.

## Concerns and risks

- **Sweep discipline failure**. If the generator fills the sweep table only
  for the three named cases and ignores the rest of the file, a sibling bug
  survives. Mitigation: evaluator spot-checks the sweep table against one
  or two expressions not in the finding set (pure `{{ $data[…] }}` patterns
  elsewhere).
- **Line-number drift**. The prompt cites lines 160-163 / 165-177 / 238-250,
  but the file has been edited multiple times. If a prior task shifted these
  numbers, the generator may edit the wrong block. Mitigation: prompt
  instructs re-reading and locating by `data-handle="…"` selectors, which
  are stable.
- **Browser session cleanliness**. The evaluator creates a new page to
  author. If it forgets to Trash the page, test-data accumulates. Mitigation:
  explicit cleanup step in the evaluator prompt.
- **No test data for ksFile / ksGallery in the WP environment**. If the
  media library is empty, the evaluator cannot populate these fields and
  their DOM won't render anything meaningful. Mitigation: WP environment
  includes a default attachment set for cef-7-3's validation; the evaluator
  can reuse those attachments.
