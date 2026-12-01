# Generator Result: dvr-3-3 (iteration 2 — fix the A5 `component` finding)

This is iter-2 after the iter-1 evaluator (`evaluator-result-1.md`) returned verdict `iterate`
with one finding: the A5 `config-and-yaml.mdx:140` disposition reworded "component"/"component
registry" to "renderer"/"registry of them," departing from `FieldRenderer.tsx`'s own doc-comment
vocabulary and inventing a "field renderer" term with no referent anywhere in `src/`. iter-1
deliverable preserved at `generator-result-1.md`; this handoff documents only the delta.

## What Was Fixed

### F1 — `config-and-yaml.mdx:140` A5 `component` reword sacrifices technical precision

The evaluator read `src/components/fields/FieldRenderer.tsx` directly (lines 194-199) and found
its own doc comment reads: "FieldRenderer dispatches to the appropriate field component based on
config.type. Uses a component registry map for standard fields..." The registry is typed
`Record<string, ComponentType<TextFieldProps>>` — a registry of React components, not
"renderers." An `rg -ni "field renderer|FieldRenderers"` sweep of `src/` returns zero hits: no
"field renderer" concept exists anywhere in the codebase outside the `FieldRenderer` function's
own name. The reword also created a naming collision between the doc's new lowercase "field
renderer" and the actual `FieldRenderer` identifier.

Per the task's own A5 instruction ("reword it if the rewording is clean and does not sacrifice
technical precision; otherwise keep it"), this site now reverts to the original codebase
vocabulary, disposed as **kept** (code-surface exemption) rather than reworded.

Fixed by editing `docs-site/src/content/docs/defining-sections/config-and-yaml.mdx` lines 139-141:

- Before (iter-1): `` `type` to the matching field renderer (`FieldRenderer`'s registry of them) to render that field's input. ``
- After (iter-2): `` `type` to the matching field component (`FieldRenderer`'s component registry) to render that field's input. ``

This restores the exact original prose noun choices ("field component," "component registry")
while keeping every iter-1 em-dash-removal edit on this same paragraph untouched (the em dash on
the following line, `on next load — there's no separate UI`, was already converted to a colon in
iter-1 and is unaffected by this fix). No other line in the file changed.

## Files Changed in This Iteration

| File | Change |
|------|--------|
| `/data/projects/wp-component-editor/docs-site/src/content/docs/defining-sections/config-and-yaml.mdx` | F1 only: line 140 reverted from "field renderer (`FieldRenderer`'s registry of them)" to "field component (`FieldRenderer`'s component registry)" |

`git diff --numstat` for the file: `19/19`, unchanged from iter-1's count (this fix is a same-line
word substitution within the paragraph iter-1 already touched for its em-dash conversion; no line
was added or removed by the F1 fix itself).

## No Changes to Other Files

`render-pipeline.mdx`, `field-types.mdx`, and `sek-yml.mdx` are unchanged from iter-1 — see
`generator-result-1.md`'s "Files changed" section (lines 45-48) for their full disposition. No
edits were made to any of the three this iteration.

## Deviations

None beyond the task-flagged fix itself. The A5 disposition for `config-and-yaml.mdx:140` is now
**kept** (reverted to original "component"/"component registry," citing the code-surface
exemption the generator prompt itself grants this site), superseding iter-1's "reworded"
disposition (`generator-result-1.md` Deviation 3, lines 80-93), which the evaluator correctly
found sacrificed precision.

## Re-verification (full em-dash zero-baseline and docs-build, all four pages)

Per the evaluator's instruction to re-verify the full batch, not just the flagged file, ran the
same inventory-independent sweeps `enumerate-then-reconcile-for-completeness-contracts` requires,
across all four in-scope pages, post-fix:

**Per-page U+2014 count** (`rg -o '—' <page> | wc -l`):

```
render-pipeline.mdx    U+2014 count: 0
field-types.mdx        U+2014 count: 0
config-and-yaml.mdx    U+2014 count: 0
sek-yml.mdx            U+2014 count: 0
```

**Double-hyphen check** (`rg -n ' -- ' <all four files>`): no hits.

**Banned-term bank grep** (19-term bank, case-insensitive, across all four files): the sole hit is
`` `block-padding` `` at `field-types.mdx:37`, the same pre-existing exempt backticked field-type
identifier confirmed in iter-1 (unrelated to this fix, unchanged).

**`component` sweep** (`rg -ni '\bcomponent' <all four files>`): exactly one hit, at
`config-and-yaml.mdx:140` — the restored `` `field component (`FieldRenderer`'s component
registry)` `` line, now correctly present (the F1 fix's intended outcome) and exempt under the
code-surface exemption for this genuine `FieldRenderer` React reference.

**`docs-build`** (`cd docs-site && npm run build`): exit `0`. Log: `[build] 32 page(s) built in
1.37s` / `[build] Complete!`, same page count as iter-1 and the evaluator's own Phase 0 run. Same
pre-existing `[WARN] [@astrojs/sitemap] The Sitemap integration requires the \`site\` astro.config
option.` warning recurred, unrelated to this fix (missing `site` key in `astro.config.mjs`),
non-blocking.

Acceptance reasoning for all other aspects (meaning-preservation basis for the two restructured
sentences, truthfulness pin, heading disposition, terminology fixes for `block`→`section`/`entry`,
coordination note on the `_generated/*.mdx` fragments) is unchanged from iter-1 — see
`generator-result-1.md` lines 103-181 for the full accounting; only the `component` disposition
subsection (lines 134-136 and 148-152, where iter-1 asserted the reword was "if anything, slightly
more precise") is superseded by this iteration's fix and the re-verification above.

## Lessons Applied

- `enumerate-then-reconcile-for-completeness-contracts`: carry-forward unchanged in method — see
  `generator-result-1.md` lines 211-219 — re-applied this iteration as the full four-page
  re-sweep above (not just a single-file check), landing at `0` U+2014 hits across all four pages
  again, reproduced verbatim rather than asserted.
- `test-failures-never-out-of-scope`: carry-forward unchanged — see `generator-result-1.md` lines
  220-224 — re-applied this iteration by re-running `docs-build` to exit `0` after the fix, not
  assuming the iter-1 green build still held.

## Process reflection

Carry-forward: `handoffs/process-reflection-generator.md` from iter-1 stands; no new tool-call
friction surfaced in this single-line iteration-2 fix.
