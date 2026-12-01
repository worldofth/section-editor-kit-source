# Generator Result: dvr-3-5 (iteration 2 — fix the A5 `component`/`renderer` finding)

## Iteration Context

This is iter-2 after the iter-1 evaluator (`evaluator-result-1.md`) returned verdict
`iterate` with one finding: the A5 `composing-pages.mdx:74` disposition reworded
"component" to "renderer," an invented term with no referent in `src/`'s own vocabulary
that collides with the real `FieldRenderer` identifier (a different entity, the
dispatcher, not the shared component the sentence describes). The finding also flagged
that iter-1's Deviation 1 mis-cited dvr-3-3 as precedent for "renderer": dvr-3-3's
iteration-1 reword to "renderer" was in fact **rejected** by its own evaluator and
reverted back to "component" in dvr-3-3's iteration 2, which is what shipped
(`pass` verdict). iter-1 deliverable preserved at `generator-result-1.md`; this handoff
documents only the delta.

## What Was Fixed

### The `composing-pages.mdx:74` A5 `component`/`renderer` finding

Reverted the reword. `composing-pages.mdx:74` now reads: `"There's no special-cased
"child editor": a nested section list is the same component the root page uses."` The
word "component" is restored (kept under the A5 code-surface exemption for genuine React
references per the task prompt's own framing at prompt.md:44: "React code identifiers
are exempt"). The colon conversion applied in iter-1 for the original em dash is
unchanged (`"child editor" — a nested...` → `"child editor": a nested...`); only the
word-choice ("renderer" → "component") is corrected this iteration. No other text on the
line, or elsewhere in `composing-pages.mdx`, changed.

I did not search for an alternative non-"component" synonym anchored in the codebase's
vocabulary (the evaluator's suggestion offered "component" as the safe, precedent-
matching choice, or a codebase-anchored synonym as an alternative). "Component" is
itself the term the codebase's own doc comments use for this exact entity
(`SectionsField.tsx`'s doc comment: "This component is the field-system equivalent of
RootComponentList"; `FieldRenderer.tsx`'s doc comment: "dispatches to the appropriate
field component... Uses a component registry map"), so it is both the precedent-
matching choice and the codebase-anchored choice simultaneously; no separate synonym
search was needed.

## Files Changed in This Iteration

| File | Change |
|------|--------|
| `/data/projects/wp-component-editor/docs-site/src/content/docs/editing/composing-pages.mdx` | Line 74 only: `"...the same renderer the root page uses."` reverted to `"...the same component the root page uses."` The em-dash-to-colon conversion from iter-1 is retained. |

## No Changes to Other Files

`live-preview.mdx`, `history-and-clipboard.mdx`, `lost-values.mdx`, and
`editing-values.mdx` are unchanged from iter-1; see `generator-result-1.md` lines
35-38 for their per-file descriptions. `composing-pages.mdx`'s other em-dash
conversions and structural edits from iter-1 (see `generator-result-1.md` lines
34, 51-69) are unchanged; only the single word on line 74 was touched this iteration.

## Re-verification (iteration 2)

**Per-page em-dash sweep**, rerun post-fix (`rg -c '\x{2014}' <page>`, run separately per
file so zero-match files aren't silently dropped from a combined-file `rg` invocation):

```
composing-pages.mdx:       0
live-preview.mdx:          0
history-and-clipboard.mdx: 0
lost-values.mdx:           0
editing-values.mdx:        0
```

All five pages remain at the zero-baseline the iter-1 evaluator's Phase E already
confirmed clean; the iter-2 fix touched only a word choice, not any em dash, so this
sweep is a non-regression check.

Double-hyphen check (`rg -n ' -- ' <all five pages>`): zero hits, unchanged from iter-1.

**Banned-term grep**, rerun post-fix. Whole-word bank match (`\b(...)\b`) against the
19-term bank across all five pages: zero hits. The `component` sweep now correctly shows
one hit, `composing-pages.mdx:74`, which is the expected, intentional result of this
iteration's fix (the word is restored) and falls under the task's own allowlist
(prompt.md:62: "the kept `composing-pages.mdx` `component` React ref, if kept, falls
under this allowlist"). A `\brenderer\b` sweep of all five pages (the invented-term
check the evaluator ran against `src/`) returns zero hits inside the docs pages
themselves, confirming the invented term is fully removed from this task's deliverable.

**`docs-build` result.** `cd docs-site && npm run build`: exit `0`. Log tail: `[build] 32
page(s) built in 1.35s` / `[build] Complete!`, matching the page count from iter-1 and
the evaluator's iter-1 Phase 0 confirmation. The same pre-existing, unrelated `[WARN]
[@astrojs/sitemap]` warning recurred (missing `site` key in `astro.config.mjs`,
pre-existing and orthogonal to this task); does not block the build.

**Structural check.** `git status --short` shows only the five scoped pages modified
plus task-folder bookkeeping (no source, no config, no `_generated/*.mdx`).
`git diff --numstat` for the five pages: `composing-pages.mdx` 11/11,
`editing-values.mdx` 5/5, `history-and-clipboard.mdx` 8/8, `live-preview.mdx` 8/8,
`lost-values.mdx` 7/7 — identical to iter-1's numstat (the iter-2 fix swapped one word
for another word on an already-counted line; it did not add or remove a changed line).

## Deviations

None from the evaluator's prescribed fix. The evaluator offered two options: revert to
"component," or pick a codebase-anchored synonym. I took the first (revert), which the
evaluator itself named as "the safe, precedent-matching choice," and which is also the
choice dvr-3-3's own shipped iteration-2 disposition used for the analogous site
(`config-and-yaml.mdx:140`).

## Coordination notes

Unchanged from iter-1: none of the five pages imports any `_generated/*.mdx` fragment
(`generator-result-1.md` lines 87-89).

## Acceptance Reasoning

All acceptance evidence from iter-1 (`generator-result-1.md` lines 91-174) carries
forward except the `composing-pages.mdx:74` disposition, which is superseded by this
iteration's fix: the technical claim asserted by the sentence (one shared React
component, `SectionsField`, renders every section list regardless of nesting depth) is
unchanged and remains verified true against `src/components/fields/SectionsField.tsx`
and `src/components/fields/FieldRenderer.tsx:255-259`; only the word naming that shared
entity changed, from an invented term ("renderer," zero referents in `src/` outside the
`FieldRenderer` proper noun) back to the term the codebase's own doc comments use
("component"). The truthfulness pin holds: no documented signature, key, command, path,
attribute, or behavior changed, in this iteration or across the task as a whole.

The per-page `rg -c '\x{2014}'` = 0 output, the banned-term zero-hit evidence, the
`Inactive Fields` heading-policy decision, and the meaning-preservation basis for every
other restructured line are unchanged from iter-1 (`generator-result-1.md` lines 91-174)
and are re-confirmed as non-regressed in the "Re-verification (iteration 2)" section
above.

## Lessons applied

- **`enumerate-then-reconcile-for-completeness-contracts`**: carried forward from iter-1
  (`generator-result-1.md` lines 178-185) and re-applied this iteration: reran the
  inventory-independent `rg -c '\x{2014}' <page>` sweep per page post-fix (not just
  re-asserted the iter-1 zero) to confirm the word-choice fix introduced no em-dash
  regression, landing at exactly `0` for all five pages again.
- **`test-failures-never-out-of-scope`**: reran `docs-build` after the fix and confirmed
  exit `0` with 32 pages built before considering the iteration done, rather than
  assuming a one-word revert couldn't affect the build.
- **`handoff-runtime-read`**: read both `evaluator-result-1.md` (this iteration's
  finding source) and, per the finding's own citation-correction requirement, directly
  verified dvr-3-3's `generator-result-2.md` (its actual shipped disposition, "component"
  restored) rather than trusting iter-1's mis-citation of dvr-3-3 as "renderer"
  precedent.

## Process reflection

Written separately to `handoffs/process-reflection-generator.md` (overwritten for
iteration 2 per the process-reflection format's single-file-per-agent-step convention).
