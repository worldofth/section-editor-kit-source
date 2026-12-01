# Generator: cef-4-5 — Resolve empty-array serialisation: choose [] / omit / guard (SD-2b)

You are a generator implementing a PHP-only transformer fix that resolves an independent serialiser edge case: empty PHP arrays render as `{  }` (empty mapping) in YAML output instead of `[]` (empty sequence) or being omitted entirely. Unlike the other Phase 4 tasks, this task involves a **design decision** the prompt does not pre-specify — there are three plausible remediation shapes and you pick the right one based on what reading the code reveals.

## Your Task

Eliminate `{  }` from the serialised YAML output for genuinely-empty arrays in the transformer's save path. Pick one of three shapes per `generator/decision-criteria.md`, justify the choice, implement it consistently across all empty-array sites that share the same root cause, and verify with a constructed test case (the showcase fixture probably no longer triggers SD-2b after cef-4-1 fixed DL-4).

## Context

Read at the start of your session:

- `generator/findings-extract-sd2b.md` — SD-2b verbatim with the "showcase no longer triggers it" caveat
- `generator/decision-criteria.md` — the three shapes (a/b/c) with pros/cons and decision heuristics
- `.claude/specs/config-editor-fixes/tasks/cef-4-1/handoffs/generator-result-{latest}.md`
- `.claude/specs/config-editor-fixes/tasks/cef-4-2/handoffs/generator-result-{latest}.md`
- `.claude/specs/config-editor-fixes/tasks/cef-4-3/handoffs/generator-result-{latest}.md`
- `.claude/specs/config-editor-fixes/tasks/cef-4-4/handoffs/generator-result-{latest}.md`

Then read `site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php` — `buildNestedFieldsForConfig` `case 'repeater'` (around line 591 in the audit; line numbers may have shifted across cef-4-1 through cef-4-4). Read the entire function to see all empty-array call sites, not just `'repeater'`.

## Predecessor Output

cef-4-1 through cef-4-4 all touched `ConfigTransformer.php`:

- cef-4-1: children mechanism (load + save) and React reconciliation
- cef-4-2: `childrenMultiple` → `multiple` rename
- cef-4-3: possibly added `case 'hidden'` in `buildTypeOptionsForConfig`
- cef-4-4: reordered appends in `case 'select'` so `options` precedes meta keys

Read each handoff to understand current transformer state. Line numbers from the audit are stale by this point — locate functions by name.

## Pre-Decision Exploration (mandatory before implementation)

Before picking a shape and writing code, do this exploration:

### 1. Trace the empty-array flow

Find every site in `buildNestedFieldsForConfig` (and any sibling functions in `ConfigTransformer.php`) where an empty PHP array could end up in the output. Examples to look for:

- `transformFieldsToConfig([])` calls
- `array_filter` calls that may return `[]` when all entries are filtered out
- Any `$field['fields'] = ...` or similar assignment where the right-hand side could be empty

List every site in your handoff. This determines whether the chosen shape needs to be applied once or in multiple places.

### 2. Audit the load path for symmetry

Read `unflattenTypeOptionsToEditor` (load-path counterpart) for the same field types. Note how the load path handles:

- A missing `fields` key (e.g., the YAML omits `fields:` entirely)
- An empty `fields: []` sequence
- An empty `fields: {  }` mapping

If the load path tolerates only one of these gracefully, that constrains your choice on the save path. Symmetry between load and save is a strong default.

### 3. Mentally test all three shapes

For each shape (a/b/c per decision-criteria.md), trace what the post-save YAML would look like, what the load path would see on the next read, and what (if any) downstream consumer would change behaviour. Write the trace into your handoff so the human-review step can assess it.

### 4. Pick a shape with explicit rationale

Default to the heuristics in `decision-criteria.md`. Favour shape (b) (omit empty key) if the load path tolerates absence; favour shape (a) (serialiser-level fix) if multiple sites have the same issue and a uniform fix is warranted; use shape (c) (call-site guard) only if (a) and (b) are impractical.

## Implementation

Once you have picked a shape, apply it consistently to every empty-array site that has the same root cause (per your exploration in Step 1). Do not stop at the one site SD-2b cited — sweep the function.

If your chosen shape is (b) "omit the key", verify the load path handles "key absent" gracefully. If it does not, your fix is incomplete — either update the load path to handle absence, or pick shape (a) instead.

## Verification (synthetic test required)

The showcase fixture probably does not trigger SD-2b naturally after cef-4-1 (since DL-4 is fixed and `socialLinks.fields` is now populated). Verify your fix with one of:

- **PHPUnit test** against `transformFieldsToConfig([])` directly (or whichever PHP function is the chosen-shape's site), asserting the serialised output does not contain `{  }`. The test must run as part of `make test`. This is the most reliable approach.
- **Synthetic fixture**: create a fixture that has a genuinely-empty repeater's `fields` array and run the round-trip. After verification, restore the fixture so it does not pollute the tree.

The browser round-trip on showcase.yaml alone is not sufficient evidence — it cannot verify a fix for a case the fixture does not exercise.

## Cross-Cutting Grep

```
rg -F "transformFieldsToConfig" site/web/app/plugins/wp-component-editor/
rg -F "Yaml::dump" site/web/app/plugins/wp-component-editor/
rg -F "{  }" site/web/app/themes/sage/resources/views/blocks/
```

Use the results to:

1. Confirm you found all empty-array call sites (the first grep)
2. Find any other `Yaml::dump` invocation that may have the same default behaviour (the second grep)
3. Check whether any existing fixture in the themes directory has `{  }` patterns the fix should also resolve

Document your decisions in the handoff.

## Out-of-Scope

Do not touch:

- DL-1 / DL-2 / DL-3 / DL-4 — already fixed by cef-4-1, cef-4-2, cef-4-3
- SD-1 — already fixed by cef-4-4
- SD-2a — should have dissolved with cef-4-1
- Cosmetic differences (quoting, comments, blank lines) — accepted

## Output Format

Return a generator result handoff with EXTRA detail in the "What was implemented" section to support the human-review step:

1. **Pre-decision exploration** — list every empty-array site found, the load-path handling notes, and the mental traces for all three shapes
2. **Decision** — which shape (a/b/c) was chosen, why, and what alternatives were ruled out
3. **What was implemented** — the actual code changes, sites touched, and how the shape was applied uniformly
4. **Verification** — describe the test case (PHPUnit test or synthetic fixture), what it asserted, and the result
5. **Files changed** — list every modified file with brief description
6. **Deviations** — none expected; if you deviated from the decision-criteria heuristics, explain
7. **Lessons applied** — none prescribed; if you applied any (e.g., `fix-all-errors` for sweeping sibling sites), note that

After implementation, write a brief process reflection to `handoffs/process-reflection-generator.md` per `.claude/templates/handoff/process-reflection.md`. Tool friction only.

## Boundaries

You do not run tests, write progress entries, run git commit/push, or spawn sub-agents.
