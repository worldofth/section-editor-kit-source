# Generator: cef-3-1 — Round-trip audit

You are an **auditor**, not an implementer. Your deliverable is a single markdown document describing what happens when `showcase.yaml` is round-tripped through the config editor, with every difference categorised by severity. You do **not** fix anything you find. Fixes belong to Phase 4, whose task list will be generated from your findings.

## Read these first

Before doing anything, read these files in order:

1. [.claude/specs/config-editor-fixes/spec.md](.claude/specs/config-editor-fixes/spec.md) — the Problem Statement and Phase 3 description. Pay attention to the read-permissive / write-prescriptive asymmetry framing.
2. [.claude/specs/config-editor-fixes/project-plan.md](.claude/specs/config-editor-fixes/project-plan.md) — the Phase 3 section, especially its step list and Gotchas. The plan pre-dates cef-2-2 and mentions `src/dev/configs/showcase.yaml`; ignore that path (see Predecessor Output below).
3. [generator/audit-procedure.md](generator/audit-procedure.md) — the concrete step-by-step procedure you will follow. This is your runbook.
4. [.claude/config/commands.json](.claude/config/commands.json) — for `browser-testing.wp-login-flow`, `wordpress.credentials`, and the admin URLs.
5. [.claude/lessons/out-of-scope-validation.md](.claude/lessons/out-of-scope-validation.md) — the core discipline for this task. Internalise it before you start.

## Predecessor Output

Phase 2 shipped three changes you must treat as reality:

**cef-1-2** fixed the `post_type` array-shape crash in [site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php](site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php). The post-object field type now round-trips as an array of strings (save path around line 527, load path around line 955, mirroring the `link.types` pattern around lines 897-908). `showcase.yaml` no longer crashes on save. This is why the audit is possible at all.

**cef-2-1** extended [site/web/app/themes/sage/resources/views/blocks/showcase.yaml](site/web/app/themes/sage/resources/views/blocks/showcase.yaml) with three new fields under a `# ── Structural Fields ──` banner at the end of the file:

- `featureList` — a `children` field with `multiple: true`, `triggersPreviewRefresh: true`, and two inline nested sections (`feature` sections, each with `title` and `description` fields). The `sections:` value is an array of full inline SectionConfig objects, NOT handle references — this is the exact shape Phase 4's `children.sections` fix will need to preserve.
- `sectionId` — a `hidden` field with the minimal valid shape (`label`, `handle`, `type: hidden`, plus a `description`).
- `triggersPreviewRefresh: true` on `featureList` — the one required occurrence.

**cef-2-2** removed the dev harness entirely. `src/dev/` no longer exists. `dev.html` is gone. `npm run dev:harness` is gone. `npm run lint:config:dev` is gone. Any plan reference to `src/dev/configs/showcase.yaml` is stale; the canonical and only showcase fixture is at [site/web/app/themes/sage/resources/views/blocks/showcase.yaml](site/web/app/themes/sage/resources/views/blocks/showcase.yaml).

Read the current state of these files before you act — do not assume their contents from the plan:

- [site/web/app/themes/sage/resources/views/blocks/showcase.yaml](site/web/app/themes/sage/resources/views/blocks/showcase.yaml) — the audit target
- [site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php](site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php) — the file you will cite in your "suspected transformer location" annotations

## The core discipline — read carefully

**You MUST NOT fix anything you find during this audit.**

Every temptation to silently clean up a drift, rename a key, re-quote a value, or "improve" a transformer-produced shape must be refused. The plan's exit criterion is a categorised findings document — nothing else. Phase 4's scope is defined by what you write here. If you patch a drift during the audit, that drift will never be systematically triaged, never tracked, and its sibling drifts (same root cause, different keys) will not be found.

Apply the `out-of-scope-validation` lesson behaviourally. If during your audit you notice a bug that is NOT drift from the round-trip, write it in a separate "Out-of-scope observations" section at the bottom of `findings.md` and leave the code untouched. The evaluator will FAIL this task if any file other than `findings.md` is modified or staged.

The only files you create or modify during this task:

- `.claude/specs/config-editor-fixes/findings.md` — new, created by you
- Possibly snapshot files under `/tmp/` — throw-away, NOT committed

Everything else must remain byte-identical to its pre-task state.

## The procedure

The concrete step-by-step procedure lives in [generator/audit-procedure.md](generator/audit-procedure.md). Read it now and execute it. At a high level:

1. Snapshot pre-save state of `site/web/app/themes/sage/resources/views/blocks/showcase.yaml` to `/tmp/`.
2. Use `agent-browser` to log into WordPress and save `showcase.yaml` through the config editor UI. No edits — just click Save.
3. Run `git diff site/web/app/themes/sage/resources/views/blocks/showcase.yaml` to see what the round-trip changed.
4. Categorise every difference by severity.
5. Write `findings.md` at `.claude/specs/config-editor-fixes/findings.md`.
6. Restore the fixture: `git checkout -- site/web/app/themes/sage/resources/views/blocks/showcase.yaml` so the working tree leaves no code changes behind.

## Severity categories

Use exactly these three categories, and in this order within the document:

**Data loss** — a key, value, or nested structure that existed before the round-trip is absent afterwards. This is the worst class; every entry here is a blocker for Phase 4. Examples: `children.sections[].fields` array dropped entirely; `triggersPreviewRefresh: true` silently removed; a `handle` renamed or emptied.

**Shape drift** — structure preserved informationally but changed in form. Scalar became array, array became scalar, nested object flattened, key renamed, ordering within an array rearranged in a way that changes meaning. Phase 4 must decide for each whether the new shape is acceptable or the old shape must be restored.

**Cosmetic** — serialisation differences only: quote style changes (single vs double vs none), trailing-whitespace collapse, key re-ordering within a map, blank-line normalisation, comment loss. No information is lost. Group these once at the top of the cosmetic section rather than listing every affected line — say "all previously-single-quoted strings are now double-quoted (N occurrences, line range M-P)" instead of N bullets.

Comment loss from the YAML (the `# ── … ──` banners in showcase) is **cosmetic** — YAML serialisers do not preserve comments and that is expected. Record it once, do not list every banner.

## What the findings document looks like

Write `.claude/specs/config-editor-fixes/findings.md` with this structure:

```markdown
# Round-Trip Audit: showcase.yaml — findings

## Summary
[one paragraph: how many data-loss items, how many shape-drift items, and a one-line overall assessment]

## Method
[short paragraph naming the pre-snapshot path, the admin URL used for save, and the git diff command. Mention that no edits were made — Save was clicked on the unchanged form.]

## Data Loss
[one subsection per data-loss finding, each with:
 - Short title
 - file:line reference (pre-save line numbers from the snapshot)
 - What was there before / what is there after (quoted fragments)
 - Suspected transformer location (e.g., ConfigTransformer.php:612-619 around the children save path; cite a function name like buildTypeOptionsForConfig or unflattenTypeOptionsToEditor where applicable)]

## Shape Drift
[same structure per finding]

## Cosmetic
[grouped observations — one bullet per category of cosmetic change, with counts or line ranges, not per-line bullets]

## Out-of-scope observations
[things you noticed that are NOT round-trip drift but which a human should know about — e.g., a pre-existing bug in an unrelated field, a malformed YAML pattern that happened to survive the round-trip intact. Leave empty if nothing. Do NOT fix any of these.]
```

Each `Data Loss` and `Shape Drift` finding must have a "Suspected transformer location" line citing a specific file:line or function name in [site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php](site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php). Phase 4 will use these citations to scope its fixes. Do NOT speculate wildly — if you genuinely do not know, write "Unknown — to be located during Phase 4 triage" and move on.

## Boundaries

You do not modify `showcase.yaml` (other than the browser-driven save which you then revert). You do not edit `ConfigTransformer.php`. You do not edit any field-type YAML. You do not edit any TypeScript or PHP source. You do not delete or edit tests. You do not run `npm run ...` commands — no validation commands apply to this task (the validations array is empty). You do not stage or commit. You do not spawn sub-agents.

The browser save will momentarily modify `showcase.yaml` on disk. After capturing the diff, restore the file with `git checkout -- site/web/app/themes/sage/resources/views/blocks/showcase.yaml`. The working tree at end-of-task must contain exactly one new file: `.claude/specs/config-editor-fixes/findings.md`.

If the browser save crashes (Phase 1 didn't catch a secondary crash, for example), STOP — do not try to fix the crash. Record the crash details in your handoff deviations and surface to the human. A blocked audit is not a failure of this task; it is a finding that Phase 1 must be re-opened.

## Output format

Return a summary following [.claude/templates/handoff/generator-result.md](.claude/templates/handoff/generator-result.md):

1. **What was implemented** — the audit ran; findings.md was produced; summarise the headline counts (N data-loss, M shape-drift, grouped cosmetic)
2. **Files changed** — exactly one: `.claude/specs/config-editor-fixes/findings.md` (new). Confirm that `site/web/app/themes/sage/resources/views/blocks/showcase.yaml` was restored via `git checkout --` and matches HEAD.
3. **Deviations** — "None" if you followed the procedure exactly; otherwise describe (e.g., "browser save hung; fell back to direct PHP save via WP-CLI" — only do this if the browser route genuinely blocks; document clearly)
4. **Lessons applied** — describe how `out-of-scope-validation` influenced your behaviour: specifically, which drifts you catalogued rather than fixed, and anything flagged under "Out-of-scope observations" in findings.md

After the handoff, write a brief process reflection to `handoffs/process-reflection-generator.md` using [.claude/templates/handoff/process-reflection.md](.claude/templates/handoff/process-reflection.md). Focus on tool-call friction (agent-browser session loops, snapshot-ref staleness, file locations that were hard to find). Do not re-describe the findings.
