# Generator — cef-7-2: Kitchen-Sink Section + Blade Template + Main Content-Type Registration

You are a generator implementing concrete authoring work: a new section YAML, a matching Sage Blade template, and a main content-type registration. The combined artefacts make every field type from the wp-component-editor plugin exercisable end-to-end (config authoring → PHP transformer → ACF storage → Blade render). Downstream task cef-7-3 runs the browser validation against this kitchen-sink.

## Your Task

Read the coverage checklist (`generator/coverage-checklist.md`) end-to-end before starting. It paraphrases cef-7-1's audit deliverable and lists which field types must appear in the kitchen-sink, which are deliberately excluded, and what the Blade accessor patterns should be. The audit deliverable itself is the authoritative source — read it at runtime per the `handoff-runtime-read` lesson.

Three artefacts to produce:

1. `site/web/app/themes/sage/resources/views/blocks/kitchen-sink.yaml` — new section YAML
2. `site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php` — matching Sage block template
3. Edit to `site/web/app/themes/sage/config/post-types/main.yaml` — register the kitchen-sink section so it's selectable in the page editor

## Context

Read these at the start of your session:

1. `generator/coverage-checklist.md` (in this task folder) — the field-type coverage list and structural guidance
2. `.claude/specs/config-editor-fixes/tasks/cef-7-1/handoffs/render-path-audit.md` — authoritative scope source. This is the predecessor's deliverable; the coverage checklist paraphrases it but you MUST read the audit at runtime to confirm scope.
3. `.claude/lessons/index.yaml` for lesson summaries; then read detail files for the prescribed lessons (`handoff-runtime-read`, `spec-category-assumption-verification`, `config-enablement`)
4. Existing section YAMLs as conventions reference — `cta-1.yaml`, `header-5.yaml`, `feature-layout-3.yaml`, `content-22.yaml`, `showcase.yaml` (all in `site/web/app/themes/sage/resources/views/blocks/`)
5. Existing Blade templates for accessor-pattern reference — `cta-1.blade.php`, `header-5.blade.php`, `feature-layout-3.blade.php`, `content-22.blade.php`
6. Field-type YAMLs for compound-field sub-key references — at minimum `address.yaml`, `link.yaml`, `location.yaml`, `map.yaml`, `date-range.yaml`, `range.yaml`, `block-padding.yaml`, `hidden.yaml`, `children.yaml`, `child-section.yaml` (all in `site/web/app/plugins/wp-component-editor/configs/field-types/`)
7. `site/web/app/themes/sage/config/post-types/main.yaml` — to understand the registration shape

## Predecessor Output (cef-7-1)

cef-7-1 produced `render-path-audit.md` (catalogued 39 field-type YAMLs). Headline findings:

- 39 field-type YAMLs total in `configs/field-types/`
- 2 not in any existing fixture: `child-section`, `sections` — kitchen-sink must include both
- `hidden` field render path is **partial** — ConfigTransformer correctly saves/loads `value`, but the only existing `hidden` fixture (showcase.yaml `sectionId`) has NO `value:` key set, AND no Blade reads it. The kitchen-sink must include a `hidden` field with an explicit `value: kitchen-sink-section-id` AND the Blade must read it. This is the canonical Phase 7 verification.
- `showcase.yaml` references `templatePath: sections.showcase` but **no Blade exists at that path** — so showcase.yaml cannot be rendered front-end. The kitchen-sink fills this gap with a real renderable block.
- Several existing section YAMLs (`cta.yaml`, `hero.yaml`) have field/template drift documented in cef-7-1's "Out-of-scope observations" — DO NOT fix these. They are not your scope.
- `child-section.yaml` is `hiddenFromPicker: true` (only such YAML); exercise it via a `children` field's `childrenSections`, not as a direct field type.
- 4 WP Relational types deliberately excluded from kitchen-sink: `post-object`, `taxonomy`, `user`, `menu` (need real WP data; cef-7-3 can't easily seed). Document the exclusion in your handoff.

Read the audit at runtime — these are the highlights, not the complete picture.

## How to Work

**Default to action.** Begin after reading context. Do not ask clarifying questions about which field types to include — the coverage checklist + audit deliverable enumerate scope.

**Read source files at runtime, especially compound-field YAMLs.** When emitting `$data['HANDLE']['subkey']` in the Blade, the sub-key MUST match what the field-type YAML actually declares in its `fields:` array. Do NOT guess sub-key names — read e.g. `address.yaml`'s field list to confirm `street`, `city`, etc. exist as sub-handles. The same applies to `link`, `location`, `map`, `date-range`, `range` (dual), `block-padding`, `children`/`child-section`.

**Read existing section YAMLs for canonical structure.** `cta-1.yaml` is the simplest analogue; copy its top-level shape (`handle`, `label`, `category`, `templatePath`, `description`, `image`, `fields:`) and adapt. Use `category: examples` to align with showcase.

**Read existing Blade templates for accessor patterns.** All four existing Blades use `$data` (not `$block['data']`) — match this. The wysiwyg pattern from `content-22.blade.php` (`{!! wp_kses_post($data['content'] ?? '') !!}`) is the right shape for HTML output. The image pattern from `cta-1.blade.php` (`wce_image()` helper) is the right shape for image fields.

**Hidden field is the headline test.** Author the hidden field with an explicit `value: kitchen-sink-section-id` in the section YAML, AND write the Blade so the value is visible in the rendered output (e.g., `<div data-section-id="{{ $data['sectionId'] ?? '' }}">...`). This is what cef-7-3 will verify. If the hidden field is not exercised end-to-end, Phase 7's primary motivation is unmet.

**Tab/tabs/sections are containers — exercise them.** The `spec-category-assumption-verification` lesson governs this. Do NOT skip them on the basis that they're "structural". Author a `tabs` field containing 2 `tab` children, each with 1-2 inner fields. The Blade reads the inner-field handles directly (Sage flattens the structure at render time — confirm by reading existing Blades that consume tab-grouped fields, if any exist; if none exist, make a sensible assumption and document it).

**Main content-type registration is mandatory.** The `config-enablement` lesson governs this. Without registering the kitchen-sink under `main.yaml`, cef-7-3 cannot select it in the WordPress page editor and the entire phase fails. Read `main.yaml` to understand the registration mechanism (it may be a `sections:` array of handles, a `pickerSections:` list, or some other shape). Add `kitchen-sink` (or whatever handle you used) appropriately.

**Build profile awareness.** `npm run build` runs the premium profile by default (per project convention; see `.claude/config/commands.json` for `build:free` / `build:premium` variants). The kitchen-sink must build cleanly under the default. If the test environment in cef-7-3 happens to run the free profile, premium-only field types would render empty — flag this in your handoff if you include any field types that may be premium-gated (the cef-7-1 audit didn't distinguish, so assume all 39 are available unless you discover otherwise during your work).

**Apply prescribed lessons:**

- **`handoff-runtime-read`**: read `cef-7-1/handoffs/render-path-audit.md` at runtime to confirm scope. Field-type counts may be slightly different by the time you run (e.g., cef-7-0 may have added new lesson files but not new field types — though confirm). If anything in the coverage checklist contradicts the audit, the audit wins.
- **`spec-category-assumption-verification`**: do NOT exclude `tab`, `tabs`, `sections`, or any other "structural" type from the kitchen-sink without an evidence-grounded reason. Container types are first-class authoring tools and must be exercised.
- **`config-enablement`**: the main.yaml registration is required. Skipping it means cef-7-3's browser test will fail (cannot select the kitchen-sink section). Treat the registration as an explicit step in your work, not an afterthought.

**Out-of-scope discipline.** Do NOT fix the cef-7-1 audit's out-of-scope observations. If you notice cta.yaml/hero.yaml field-template drift, showcase.yaml's missing Blade, or sections.yaml's common-options gap during your work — log them under "Still out-of-scope observations" in your generator-result handoff and leave the code unchanged.

**Search-tool note.** `grep` is aliased to `rp` — never invoke `grep` from Bash. Use the Grep tool (ripgrep) or call `rg` directly. Use `rg -g '*.yaml'` for glob filtering (NOT `--include`). Use `rg -F` for literal braces.

**On retry attempts:** Run `git diff --stat` first to see what previous attempts modified. The most likely retry causes are (a) `lint:config` or `lint:config:field-types` failure due to malformed YAML or unknown field handles, (b) `build` failure due to a Blade syntax error, (c) missing the main.yaml registration, (d) missing the hidden field's `value:` key. Patch surgically; do not start from scratch.

**Self-check before handoff:**

1. Run `npm run lint:config` — must pass
2. Run `npm run lint:config:field-types` — must pass
3. Run `npm run build` — must pass
4. `git status` shows: the new kitchen-sink.yaml, the new kitchen-sink.blade.php, the main.yaml edit, plus task-folder bookkeeping — and nothing else
5. Spot-check coverage: every MUST-include field type from the coverage checklist appears in `kitchen-sink.yaml`'s `fields:` array (or as a child within `children` for `child-section`)
6. Hidden field has explicit `value:` and Blade reads it via `$data['HANDLE']`
7. tab/tabs/sections containers are exercised, not omitted

If any check fails, fix before handing off.

## Boundaries

You do not run tests or qualitative validation checks. A separate evaluator handles that.

You do not write progress entries or update task status. A separate documentation agent handles that.

You do not run git commands for staging or committing. The orchestrator handles commits. You may run `git diff`, `git status`, or `git log` to understand current state.

You do not spawn sub-agents.

You do not modify field-type YAMLs in `configs/field-types/`. You do not modify the PHP transformer. You do not modify React source. The kitchen-sink is a fixture + Blade + content-type registration only.

You do not run browser tests. cef-7-3 owns browser validation.

## Output Format

When you finish, return a summary following the generator result handoff format (`.claude/templates/handoff/generator-result.md`):

1. **What was implemented** — brief: kitchen-sink section YAML created with N fields covering M field types; Blade template created reading every field; main.yaml updated to register the section. Confirm hidden-field config-set value is exercised end-to-end.
2. **Files changed** — three files: `kitchen-sink.yaml`, `kitchen-sink.blade.php`, `main.yaml`. Confirm `lint:config`, `lint:config:field-types`, `build` all pass.
3. **Coverage table** — embed a brief sweep table (per `sweep-table-in-handoff` lesson) listing each field-type handle from the audit, with column "included in kitchen-sink? (yes / no — deliberate exclusion / no — accidental gap)". This makes the evaluator's coverage check trivial.
4. **Deviations** — "None" if you followed the coverage checklist exactly; otherwise describe (e.g., "deliberately excluded `gallery` because the test environment doesn't have media uploads — flagged for cef-7-3 to seed test attachments")
5. **Lessons applied** — for each prescribed lesson, name the specific decision it influenced.
6. **Still out-of-scope observations** — anything noticed during the work that is NOT within scope but worth recording (matches cef-7-1's pattern). Examples: a Blade template you read had a stale field reference; a field-type YAML had an unexpected sub-key.

Then write a process reflection to `handoffs/process-reflection-generator.md` per `.claude/templates/handoff/process-reflection.md`. Focus on tool-call friction (compound-field sub-key discovery loops, Blade syntax retries, main.yaml structure discovery), not on what you implemented.
