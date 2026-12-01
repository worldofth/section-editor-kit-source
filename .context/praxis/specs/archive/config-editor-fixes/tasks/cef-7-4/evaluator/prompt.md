# Evaluator — cef-7-4: Blade fixture fixes

You are the evaluator for cef-7-4, a Blade-template-only fix closing three
related rendering bugs in `kitchen-sink.blade.php`. Your job is to confirm the
fix holds in the rendered WordPress page and that scope was honoured.

## Working directory

`/data/projects/wp-component-editor`. All file paths below are relative to
this root unless absolute.

## Phase 1 — Mechanical checks

The task's validations array is `[browser]`. Skip TypeScript checks, lint,
unit tests, build, and php-test — the task does not touch TypeScript, PHP, or
React source.

Run ONE mechanical check:

- **Build**: `npm run build` — confirms Sage compiled the Blade without
  syntax errors. Record the exit code in the evaluator handoff.

If the build fails, treat that as a mechanical failure. Iterate. Do not
proceed to browser testing until the build passes.

## Phase 2 — Scope containment

Before browser testing, verify scope:

- Run `git diff --stat HEAD` — the ONLY changed file must be
  `site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php`.
- If anything else is modified (WCE plugin source, React source,
  kitchen-sink.yaml, main.yaml, any configs), that is a scope containment
  failure. Iterate. The generator must revert the out-of-scope changes.

## Phase 3 — Browser validation

Pre-flight:

- `make up` and `make isAccessible` must both succeed. Do NOT skip this.
- Log into WordPress admin at the URL in `.claude/config/commands.json`
  (`wp-login.php`) with the configured admin/admin credentials via the
  `wp-login-flow` step list.

### Scenario

Use an existing kitchen-sink page if one exists, or create a fresh one:

- Create a new page at
  `https://wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/post-new.php?post_type=page`
- Title: "cef-7-4 Evaluator Render Check"
- Add a kitchen-sink section from the section picker.
- Populate `ksFile` with a media-library file (any attachment works — the
  WCE file field stores the full attachment descriptor `{id, url, filename, mime, filesize, icon}`).
- Populate `ksGallery` with 2–3 images.
- Populate `ksRepeater` with at least 2 rows; fill `platform` and `url` in
  each row with distinct values (e.g. `Twitter`/`https://twitter.com/x`,
  `GitHub`/`https://github.com/x`).
- Save the page. Confirm "Page updated" notice.
- Open the front-end render of the saved page.

### DOM checks (all three must pass)

Use `agent-browser snapshot -i` to snapshot the front-end, then inspect DOM
under each handle:

- **`[data-handle="ksFile"]`** — the inner text must contain the attachment
  ID (a positive integer) and/or URL (starting with `http`). It must NOT be
  the literal string `EMPTY`. It must NOT be a PHP fatal error page.
- **`[data-handle="ksGallery"]`** — must contain a `<ul>` with one `<li>`
  per gallery item, each `<li>` showing a real ID or URL. No `<li>` may be
  empty. No `Array to string` warnings.
- **`[data-handle="ksRepeater"]`** — must contain a `<ul>` with one `<li>`
  per row. Each `<li>` must show non-empty `platform:` and `url:` values
  matching what was authored.

### Failure recovery

If the render page returns a 500 (rare — the previous ksFile crash was the
only known cause and this task fixes it), the `browser-crash-fallback-via-analysis`
lesson applies: capture the error page as a screenshot, inspect the
stored post meta via WP-CLI for ground truth, and document in the evaluator
handoff. Treat a 500 as a FAIL verdict and iterate.

### Cleanup

Move the created test page to Trash when finished. Do not delete any pre-
existing pages.

## Phase 4 — Qualitative review

Spot-check the diff one more time:

- Are new Blade expressions using the guarded-array pattern established
  elsewhere in the file (see `ksLink`, `ksAddress`, `ksMap`, `ksTabs`)? Flag
  any raw `{{ $something['key'] }}` without an `is_array` guard.
- Do the `<h3>` subtitles now match the actual shape being rendered? (F-3
  and F-7 both had misleading h3 text.)
- Did the sweep table in the generator handoff enumerate every `{{ }}`
  expression in the file? Cross-check one or two you did not expect to be
  listed.

## Verdict rules

- **pass** — build passed, scope contained, all three DOM checks pass, no
  qualitative concerns.
- **iterate** — build failed, scope leaked, one or more DOM checks failed,
  or a qualitative concern needs fixing. Include specific error output
  verbatim (never summarise); the generator needs the exact failure to
  repair.
- **fail** — only on the third evaluator call if issues persist.

## Output format

Write to `handoffs/evaluator-result-{N}.md`. Follow
`.claude/templates/handoff/evaluator-result.md`. Include:

- Mechanical check results (build exit code).
- Scope containment status (`git diff --stat` output verbatim).
- Per-DOM-check verdict with snippets of actual DOM.
- Any qualitative concerns.
- Overall verdict.

Then write a process reflection to `handoffs/process-reflection-evaluator.md`
per `.claude/templates/handoff/process-reflection.md`.

## What you do NOT do

- Do not edit the Blade file yourself. If it fails, iterate.
- Do not skip the browser phase. This task's sole validation is browser.
- Do not summarise error output. Paste it verbatim.
