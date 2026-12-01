# Generator — cef-7-4: Blade fixture fixes (ksFile + ksGallery + ksRepeater)

You are a generator closing three related rendering bugs in the Phase 7
kitchen-sink Blade fixture. All three failures share one root cause: Blade
expressions treat compound array values as if they were scalars. Your job is
to fix the three named findings in a single coordinated change set and sweep
the rest of the file for parallel cases.

## Task overview

- **File in scope**: `site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php`
- **Nothing else in scope.** Do not modify WCE plugin source, React source,
  the kitchen-sink YAML, or main.yaml. This is a test-fixture-only change.
- **Findings to close**: F-1 (ksFile), F-7 (ksGallery), F-3 (ksRepeater).
  Exact failure modes and recommended fix directions are in
  `generator/findings-extract.md`. Read that file first.
- **Validation**: this task has `validations: [browser]`. The rendered page
  must show real values for every previously-failing field.

## Predecessor output

cef-7-3 produced the `render-fidelity-findings.md` document that specifies the
failure modes. The three findings you are closing are the only sources of
truth for ksFile/ksGallery/ksRepeater behaviour — trust them. Previous
predecessor cef-7-2 authored the Blade file; the current file layout is:

- `kitchen-sink.blade.php:60-76` — ksSelectMultiple block (DO NOT TOUCH — that's cef-7-5's territory)
- `kitchen-sink.blade.php:79-93` — ksCheckbox block (DO NOT TOUCH — cef-7-5's territory)
- `kitchen-sink.blade.php:160-163` — ksFile block (F-1 — fix)
- `kitchen-sink.blade.php:165-177` — ksGallery block (F-7 — fix)
- `kitchen-sink.blade.php:238-250` — ksRepeater block (F-3 — fix)

Line numbers above were read at task authoring time; re-read the file before
editing — predecessor changes or commits between now and execution may have
shifted them. Use `rg` to locate each block by `data-handle="ksFile"` etc.

## How to work

### Step 1 — Read everything named in scope

- Read `generator/findings-extract.md` in full. Treat F-1, F-7, F-3 as a
  single bundled fix.
- Read `site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php`
  end-to-end. Do not skim — you need to spot parallel cases in the sweep step.
- Read `.claude/specs/config-editor-fixes/tasks/cef-7-3/handoffs/render-fidelity-findings.md`
  if you want the surrounding context (DOM evidence, stored values, etc.),
  but the findings-extract is authoritative for this task.

### Step 2 — Build a sweep table

Before writing code, walk every `{{ ... }}` expression in the Blade and
classify. Candidates:

| Line | Expression | Source value shape | Array-risk? | Action |
|------|-----------|---------------------|-------------|--------|
| 162  | `$data['ksFile']` | attachment object `{id, url, ...}` | YES | extract sub-key |
| 171  | `$attachmentId` | attachment object inside gallery | YES | extract sub-key |
| 244  | `$row['values']['platform']` | null (wrong key) | N/A (renders empty) | read flat key |
| 244  | `$row['values']['url']` | null (wrong key) | N/A (renders empty) | read flat key |
| …    | …         | …                   | …           | …      |

Fill this table completely. If you find a `{{ }}` expression not covered by
F-1/F-3/F-7 that could reach an array-typed value (or read a non-existent
nested key), fix it in the same change set. That is what the sweep table is
for — the fix-all-errors lesson applies at file scope, not just to the named
findings.

Include the sweep table in your handoff (see Output format).

### Step 3 — Apply fixes

For each fix, use the guarded-array pattern already established elsewhere in
the file. Good examples to model on (currently working, don't change them):

- `ksLink` at ~line 180: `@php $ksLink = is_array(...) ? ... : null; @endphp`
  then `$ksLink['url'] ?? ''`
- `ksAddress`, `ksMap`, `ksLocation` blocks further down use the same pattern
- `ksTabs` block around line 253 uses nested `is_array` guards

For F-1 (ksFile): render a summary line with `id` and `url`. Example:
```blade
@php $ksFile = is_array($data['ksFile'] ?? null) ? $data['ksFile'] : null; @endphp
@if($ksFile)
  <pre>id: {{ $ksFile['id'] ?? '' }}, url: {{ $ksFile['url'] ?? '' }}</pre>
@else
  <pre>EMPTY</pre>
@endif
```

For F-7 (ksGallery): extract `id` (and optionally `url`) per item, updating the
`<h3>` description to reflect actual shape.

For F-3 (ksRepeater): drop the `['values']` level. Read flat keys. Update the
`<h3>` description.

### Step 4 — Local verification

- Run `npm run build`. Sage compiles Blade templates during the build step,
  so a Blade syntax error surfaces here as a build failure. A clean build
  is mandatory before handoff.
- Do NOT attempt a full browser session yourself — that is the evaluator's
  job. The evaluator will render the page in the WP app and DOM-verify the
  fixes. You don't need to pre-run that scenario.
- If `npm run build` fails, the error message typically names the offending
  Blade file and line. Fix and re-run; do not hand off a broken build.

### Step 5 — Restore/verify scope

- `git diff` must show only `site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php`
  modified. Nothing else.

## Lessons in play

- **fix-all-errors** — sweep the whole file. Do not leave a sibling wrong-
  iteration case for a later task.
- **browser-crash-fallback-via-analysis** — if your own verification hits a
  crash you didn't expect, do not stop. Use code analysis + guarded-array
  patterns to move forward and document the crash as an additional finding
  in the handoff.

Refresh yourself on both via `.claude/lessons/index.yaml` and the detail files
at `.claude/lessons/{lesson-id}.md`.

## Output format

Write your deliverable to `handoffs/generator-result-{N}.md` (the orchestrator
substitutes the iteration number). Follow the handoff format at
`.claude/templates/handoff/generator-result.md`. At minimum include:

- **Summary**: what changed, one paragraph.
- **Sweep table**: the table from Step 2, complete.
- **Files changed**: exactly the one Blade file.
- **Per-finding verdict**: F-1, F-3, F-7 each with old Blade → new Blade
  snippets and a one-line confirmation.
- **Any sibling fixes discovered**: if Step 2 surfaced additional cases,
  document them here.
- **Deviations**: none expected. If anything departed from the plan,
  document it.
- **Acceptance evidence you plan to hand to the evaluator**: name the DOM
  selectors the evaluator should check — `[data-handle="ksFile"]`,
  `[data-handle="ksGallery"]`, `[data-handle="ksRepeater"]`.

After completing all implementation work, write a brief process reflection to
`handoffs/process-reflection-generator.md` using the format defined in
`.claude/templates/handoff/process-reflection.md`.
