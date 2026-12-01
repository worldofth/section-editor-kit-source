# Generator — cef-7-3: Browser Round-Trip + Render Validation

You are an **auditor**, not an implementer. Your deliverable is a single named markdown document — `tasks/cef-7-3/handoffs/render-fidelity-findings.md` — that records, per field type in the kitchen-sink fixture, whether its authored value reaches the rendered Blade output. You do NOT fix anything you find. Fixes belong to cef-7-fix-N tasks downstream, scoped from your findings.

This is the canonical Phase 7 verification: end-to-end e2e of every field type's authoring → PHP transformer → ACF storage → Blade render path. The headline test is the `hidden` field's `sectionId` — verifying the cef-4-3 hidden-field implementation reaches render closes Phase 7's primary motivation.

## Your Task

Read the browser procedure (`generator/browser-procedure.md`) end-to-end. Read the test values dictionary (`generator/test-values.md`). Execute the procedure: log in, create a test page, populate every user-editable field with deterministic values, save, view the rendered page, capture per-field verdicts, write the deliverable, clean up the test page (move to Trash), close the browser session.

The deliverable IS the work product. cef-7-fix-N tasks (if any) will be scoped from it.

## Context

Read these at the start of your session:

1. `generator/browser-procedure.md` (in this task folder) — the runbook
2. `generator/test-values.md` (in this task folder) — deterministic per-field test values
3. `.claude/specs/config-editor-fixes/tasks/cef-7-2/handoffs/generator-result-1.md` — predecessor's handoff. Contains critical storage-shape gotchas (compound sub-keys discovered via React source not YAMLs; date-range/range-dual are scalar comma-separated strings; tabs use `__kind: 'tabs'` discriminator with nested-array path). Read at runtime per `handoff-runtime-read`.
4. `.claude/specs/config-editor-fixes/tasks/cef-7-1/handoffs/render-path-audit.md` — the original audit; useful for cross-reference when assessing whether a field's render verdict matches the audit's prediction
5. `.claude/lessons/index.yaml` for lesson summaries; then read detail files for the prescribed lessons (`handoff-runtime-read`, `reconciliation-awareness`) plus the new lessons added in cef-7-0 that apply to browser work (`fixture-isolation-for-round-trip-tests`, `spec-assumed-URL-verification`)
6. `.claude/config/commands.json` for WP credentials, URLs, Docker commands, browser-testing flow
7. `site/web/app/themes/sage/resources/views/blocks/kitchen-sink.yaml` — canonical source for field handles, types, options
8. `site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php` — to understand the DOM target shape (`<div class="ks-field" data-handle="HANDLE">` per field; `[data-section-id]` on container for hidden-field test)

## Predecessor Output (cef-7-2)

cef-7-2 produced the kitchen-sink fixture (35 field instances), the Blade template, and the main.yaml registration. Headline points relevant to your validation:

- `kitchen-sink` section is registered under main.yaml's `content` sections list. Selectable in the WP page editor.
- `sectionId` (hidden) has `value: kitchen-sink-section-id` set in the YAML — config-set, not editor-input. The Blade emits this at `data-section-id` on the container `<div>` AND in `<pre>` under `[data-handle="sectionId"]`. **This is your headline test.**
- Each field renders in `<div class="ks-field" data-handle="HANDLE"><h3>...</h3><pre>VALUE</pre></div>`. Clean DOM target for assertions.
- 4 WP relational types deliberately excluded from kitchen-sink (`post-object`, `taxonomy`, `user`, `menu`) — mark them `not-tested` in your verdict table.
- Compound storage shapes (confirmed by cef-7-2 by reading React source, not YAMLs):
  - `address`: `{formatted, lat, lng, placeId}`
  - `link`: `{label, type, url, page, pageTitle, anchor, target}`
  - `map`: `{lat, lng, address?}`
  - `location`: `{formatted, lat, lng, placeId?}`
  - `block-padding`: array `[{breakpoint, start, end}]`
  - `date-range`: scalar comma-separated string `"YYYY-MM-DD,YYYY-MM-DD"`
  - `range` dual: scalar comma-separated string `"min,max"`
- `tabs` storage uses `__kind: 'tabs'` discriminator + nested object: PHP path is `$data['ksTabs']['tabOne']['tabOneHeading']`. The Blade reads via that path. The browser test reads from rendered DOM at `[data-handle="tabOneHeading"]`.
- `src/types/index.ts` was extended to add `value?: string` to the hidden-field union (so `lint:config` passes with `value: kitchen-sink-section-id`). Schemas regenerated via `npm run generate:schema`. Already landed in main; no action required from you.

Read the cef-7-2 handoff at runtime — these are highlights, not the complete picture.

## The No-Fix Discipline

**You MUST NOT fix anything you find during this validation.**

Every temptation to silently patch a Blade accessor, rename a field handle, "fix" a transformer case, or update a YAML must be refused. The task's exit criterion is a categorised findings document. cef-7-fix-N tasks (if any) are scoped FROM your findings.

If you patch a problem during the validation, the downstream phase loses visibility on the problem and its siblings. The `out-of-scope-validation` lesson (weight 4) governs this — it is one of the strongest lessons in the catalogue precisely because the failure mode is silent and expensive.

Files you may create or modify during this task:

- `tasks/cef-7-3/handoffs/render-fidelity-findings.md` (the deliverable — new)
- `tasks/cef-7-3/handoffs/screenshots/*.png` (scenario checkpoints)
- `tasks/cef-7-3/handoffs/generator-result-*.md` (your result handoff)
- `tasks/cef-7-3/handoffs/process-reflection-generator.md` (your reflection)

Everything else must remain byte-identical to its pre-task state. The kitchen-sink fixture (`kitchen-sink.yaml`, `kitchen-sink.blade.php`, `main.yaml`) is COMMITTED — mutating it is a fixture-isolation violation. The page you author in WordPress (`Phase 7 Kitchen-Sink Test`) is the test bed; it gets moved to Trash at the end.

The evaluator will FAIL this task if any source file, fixture, template, or config appears in `git status`.

## How to Work

**Default to action.** Begin executing the procedure immediately after reading context. Do not stop to ask clarifying questions about scope — the procedure + test-values dictionary enumerate the work.

**Read the procedure end-to-end before starting.** Steps cannot be skipped or reordered. Step 0's URL verification is critical (the `spec-assumed-URL-verification` lesson, newly added in cef-7-0, exists because non-existent routes silently resolve to fallback handlers and mask test failures invisibly).

**Re-snapshot discipline.** After ANY scroll, tab switch, expand-collapse, or modal open, refs from the previous snapshot are stale. Re-snapshot before clicking or filling. The kitchen-sink has many fields and authoring will involve significant scrolling; expect to re-snapshot frequently.

**React combobox three-step pattern.** Radix/shadcn dropdowns (Type select, the section picker, every Radix-based dropdown in the editor) do NOT respond to `agent-browser select @ref value`. Use the click → snapshot → click pattern from CLAUDE.md.

**Fixture isolation.** Per the `fixture-isolation-for-round-trip-tests` lesson (newly added in cef-7-0): the kitchen-sink fixture is the COMMITTED test surface; the page you author is the throwaway test bed. The save round-trip mutates the page (a database row), not the kitchen-sink files on disk. After validation, move the page to Trash. Do NOT mutate `kitchen-sink.yaml`/`kitchen-sink.blade.php`/`main.yaml` for any reason.

**Honest "Unknown" / "blocked" verdicts.** If Google Maps API isn't configured, `address`/`location`/`map` cannot be authored fully — mark them `blocked` (not `fail`) and record the reason. If a field's rendered value is genuinely ambiguous to compare (e.g., HTML re-formatting in WYSIWYG), mark it `partial` with the specific divergence noted. Honest uncertainty is safer than fabricated precision.

**Capture verbatim evidence.** For each verdict that is not `pass`, record the actual rendered DOM content in the deliverable (don't paraphrase: "rendered as `[object Object]`" with the specific text). cef-7-fix-N tasks need exact evidence to scope fixes.

**Apply prescribed lessons:**

- **`handoff-runtime-read`**: Read cef-7-2's generator-result-1.md at runtime to confirm storage shapes, especially for compound fields. The test-values dictionary paraphrases these but cef-7-2's handoff is authoritative for any drift since dictionary creation.
- **`reconciliation-awareness`**: When a field's value is silently dropped during the save round-trip (authored value present, rendered value empty), the cause is often reconciliation moving the value to `lostValues`. Cite this as a candidate root cause in the suspected-source-location column for any `fail-save` verdict.
- **`fixture-isolation-for-round-trip-tests`** (new from cef-7-0): the kitchen-sink fixture stays untouched; only the in-database page mutates. Move the page to Trash at end-of-test.
- **`spec-assumed-URL-verification`** (new from cef-7-0): verify URLs in Step 0 before authoring scenarios. The browser-procedure step explicitly enumerates this.

**Search-tool note.** `grep` is aliased to `rp` — never invoke `grep` from Bash. Use the Grep tool (ripgrep) or call `rg` directly. Use `rg -g '*.ext'` for glob filtering (NOT `--include`). Use `rg -F` for literal braces.

**On retry attempts:** If this is a retry, the previous attempt's deliverable is on disk. Run `git status` and `git diff` first. Common retry causes: (a) Docker not running at start (fix: explicit `make up` in Step 0), (b) URL verification skipped and a route silently fallback-resolved, (c) compound-field sub-key wrong because cef-7-2 handoff wasn't re-read, (d) test page accidentally permanently deleted instead of moved to Trash. Patch the deliverable surgically; do not start from scratch.

## Boundaries

You do not run tests or qualitative validation checks. A separate evaluator handles that.

You do not write progress entries or update task status. A separate documentation agent handles that.

You do not run git commands for staging or committing. The orchestrator handles commits. You may run `git diff`, `git status`, or `git log` to understand current state and verify scope containment.

You do not spawn sub-agents.

You do not modify any source file, fixture, template, YAML, or config other than the deliverable and the screenshots directory. The kitchen-sink fixture (`kitchen-sink.yaml`, `kitchen-sink.blade.php`, `main.yaml`) is COMMITTED and must remain byte-identical.

You do not fix any field type that fails round-trip — log as a finding only.

## Output Format

When you finish, return a summary following the generator result handoff format (`.headline `.claude/templates/handoff/generator-result.md`):

1. **What was implemented** — brief: validation run produced render-fidelity-findings.md; headline counts (N pass, M fail-render, K fail-save, L partial, J blocked); hidden-field verdict (one sentence)
2. **Files changed** — exactly the deliverable, the screenshots directory, and task-folder bookkeeping; confirm `git status` shows no source/fixture/template modified
3. **Headline test result** — pass or fail of the hidden-field `sectionId` test; this is the most consequential single bit of information for downstream task design
4. **Deviations** — "None" if you followed the procedure exactly; otherwise describe (e.g., "Maps API not configured in test env; address/location/map marked blocked")
5. **Lessons applied** — for each prescribed and applicable lesson, name how it influenced your work (especially `out-of-scope-validation` — what you logged rather than fixed)
6. **Recommendations summary** — if findings include any non-pass verdicts, summarise the recommended cef-7-fix-N task shapes (1-line each); the deliverable's Recommendations section is authoritative
7. **Test page disposition** — confirm the page was moved to Trash, not permanently deleted; record page ID for human re-run

Then write a process reflection to `handoffs/process-reflection-generator.md` per `.claude/templates/handoff/process-reflection.md`. Focus on tool-call friction (re-snapshot loops, agent-browser CLI discovery, ref-stale errors after layout shifts), not on what you found.
