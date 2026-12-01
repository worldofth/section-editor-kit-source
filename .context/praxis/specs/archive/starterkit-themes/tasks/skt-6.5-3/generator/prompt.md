# Generator — skt-6.5-3: Rewrite sections 4-6 header comments to the teaching voice (both themes)

You are a generator rewriting the **header comments** of three section templates — testimonial, team,
pricing — in **both** starter-kit themes, from the praxis-build voice into the end-user teaching
voice. skt-6.5-2 already rewrote sections 1-3 as the worked exemplar; **mirror the concrete voice it
landed** so the whole showcase reads consistently.

Working directory: `/data/projects/wp-component-editor/`. Prefix Bash commands with
`cd /data/projects/wp-component-editor/ &&`.

## Read first

- `.context/praxis/specs/starterkit-themes/conventions/commented-template-convention.md` — the razor
  (no-build-narration rule + keep-vs-cut razor + callout anti-example), as tightened by skt-6.5-1.
  This is your specification.
- The exemplar output of skt-6.5-2: the rewritten `hero`, `feature-highlights`, `showreel` header
  comments in both themes (read the live files). Match their terseness, their three-part spine, and
  their phrasing conventions (how they render compound shapes and threading notes). Consistency with
  the exemplar is a goal of this task.

## The six files (three sections × two themes)

Rewrite the header comment block ONLY in each of:

- **testimonial** — `.../fieldwork/resources/views/blocks/testimonial.blade.php` and
  `.../fieldwork-classic/blocks/testimonial.php`
- **team** — `.../fieldwork/resources/views/blocks/team.blade.php` and
  `.../fieldwork-classic/blocks/team.php`
- **pricing** — `.../fieldwork/resources/views/blocks/pricing.blade.php` and
  `.../fieldwork-classic/blocks/pricing.php`

## Cluster-specific load-bearing notes to KEEP (rephrased as teaching facts, citations CUT)

- **testimonial** — `rating` is a single-range field stored as a string scalar (not a dual
  `"min,max"`). Keep the "stored as a string" note; cut any `confirmed against RangeField.tsx`
  citation.
- **team** — `members` is a `children` field: an array of member instances, each accessed at
  `$member['values']['<handle>']` — **never** `$member['<handle>']`. This is a real trap a copying
  developer hits; state it as a rule. Cut the `ChildrenField.tsx` / `src/types/index.ts` citation.
- **pricing** — `plans` is a repeater; keep its row shape. The featured/highlight **boolean** must be
  read correctly — a naive PHP truthy check misreads the stored value; keep this as a teaching fact
  (how to read the boolean), and cut the `confirmed against SwitchField.tsx … and PostMeta.php`
  citation. Pricing carries the most build-history in this cluster — expect to cut the most.

Apply the same discipline the razor defines for every other field in each section: keep helper
threading (`sek_text()`, `sek_image()`), keep which compound sub-key is read, cut all task-ids,
iteration/discovery narration, `<Name>Field.tsx` build-verification citations, assumption notes,
process cross-refs, `.astro` design-source refs, the classic `Parity source:` paragraph, generic
"precedent" / "matches X.php" cross-references, `kitchen-sink[.blade].php` references (testimonial's
`ksWysiwyg` citation is one), and vocabulary/spec `.md` doc-references.

## Rewrite each of the six files INDEPENDENTLY (not byte-parallel today), then converge

The classic twins carry an extra `Parity source:` paragraph, and testimonial/team twins carry
divergent archaeology (testimonial Blade cites kitchen-sink `ksWysiwyg` while its classic twin cites
`hero.php`; team classic cites `src/types/index.ts`). Rewrite each file on its own against the
section's actual field vocabulary; then converge Blade and classic on **identical field/shape/threading
content**, differing only in the comment delimiter (`cross-source-schema-parity`).

## Accuracy must not regress (A6)

Before rewriting each file, confirm the field list and stored shapes against the section's
`blocks/<handle>.yaml`, the vocabulary doc
(`.context/praxis/specs/starterkit-themes/vocabulary/fieldwork-vocabulary.md`), and the template
body. The verification informs the comment; the citation of what you checked against does NOT land in
the comment. Remove voice, not facts.

## Only the comment changes

Edit ONLY the header comment block in each file. No markup, no YAML, no other file. A comment rewrite
must not change a byte of rendered output.

## Boundaries

Six files, header comments only. No markup/YAML/plugin edits; no edits to `site/web/app/themes/sage/`.
Do not run git. You do not run the validation gates (you may run `agent-browser` to confirm a
rewritten template still renders).

## Output

Generator-result handoff (`.context/praxis/templates/handoff/generator-result.md`): the six files
edited; per section the before/after voice delta (archaeology cut, load-bearing facts kept — call out
the team values-nesting rule and the pricing boolean-read rule explicitly); confirmation the Blade and
classic comments converged on identical content and match the skt-6.5-2 exemplar voice; the accuracy
re-verification run; deviations; lessons applied (`cross-source-schema-parity` with evidence). Then a
process reflection to `handoffs/process-reflection-generator.md`.
