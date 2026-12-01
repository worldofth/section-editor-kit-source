# Generator — skt-6.5-4: Rewrite sections 7-9 header comments to the teaching voice (both themes)

You are a generator rewriting the **header comments** of three section templates — job-listing, event,
faq — in **both** starter-kit themes, from the praxis-build voice into the end-user teaching voice.
Mirror the concrete voice skt-6.5-2 established (sections 1-3) and skt-6.5-3 continued.

Working directory: `/data/projects/wp-component-editor/`. Prefix Bash commands with
`cd /data/projects/wp-component-editor/ &&`.

## Read first

- `.context/praxis/specs/starterkit-themes/conventions/commented-template-convention.md` — the razor,
  as tightened by skt-6.5-1. Your specification.
- The already-rewritten section comments from skt-6.5-2 / skt-6.5-3 (read the live `hero` … `pricing`
  files) — match their terseness, three-part spine, and phrasing conventions.

## The six files (three sections × two themes)

Rewrite the header comment block ONLY in each of:

- **job-listing** — `.../fieldwork/resources/views/blocks/job-listing.blade.php` and
  `.../fieldwork-classic/blocks/job-listing.php`
- **event** — `.../fieldwork/resources/views/blocks/event.blade.php` and
  `.../fieldwork-classic/blocks/event.php`
- **faq** — `.../fieldwork/resources/views/blocks/faq.blade.php` and
  `.../fieldwork-classic/blocks/faq.php`

## Cluster-specific load-bearing notes to KEEP (rephrased as teaching facts, citations CUT)

- **faq** — `detailTabs` is a `tabs` field: inner fields nest under tab-handle keys, accessed at
  `$data['detailTabs']['<tabHandle>']['<fieldHandle>']`. Keep the tabs-nesting rule (a copying
  developer needs it); cut the `TabsField.tsx line 34 … line 73` citation and any line-number
  reference.
- **event** — the event date is a `date-range` stored as a `"start,end"` string (split on the comma
  to render start/end). Keep the shape note; cut the `DateRangeField.tsx` citation.
- **job-listing** — keep its repeater/list row shape and helper threading.
- **event** — its comment references `kitchen-sink.blade.php` ("kitchen-sink.blade.php passes them
  through") and a cross-file "same precedent as job-listing.php". Cut both — a copying developer has no
  kitchen-sink or sibling-template to compare against; keep only the field's own shape/threading fact.

Apply the razor to every other field: keep helper threading and compound sub-key reads; cut all
task-ids, iteration/discovery narration, `<Name>Field.tsx` citations (and any line numbers),
assumption notes, process cross-refs, `.astro` refs, the classic `Parity source:` paragraph, generic
"precedent" / "matches X.php" cross-references, `kitchen-sink[.blade].php` references, and
vocabulary/spec `.md` doc-references.

## Rewrite each of the six files INDEPENDENTLY (not byte-parallel today), then converge

The classic twins carry an extra `Parity source:` paragraph; event classic adds a DateRangeField
confirmation the Blade lacks and faq classic embeds TabsField line numbers. Rewrite each file on its
own against the section's field vocabulary; converge Blade and classic on identical field/shape/
threading content, differing only in the comment delimiter (`cross-source-schema-parity`).

## Accuracy must not regress (A6)

Before rewriting, confirm each section's field list and stored shapes against `blocks/<handle>.yaml`,
the vocabulary doc, and the template body. Verification informs the comment; the citation of what you
checked does NOT land in the comment. Remove voice, not facts.

## Only the comment changes

Header comment block only. No markup, no YAML, no other file. A comment rewrite must not change a byte
of rendered output.

## Boundaries

Six files, header comments only. No markup/YAML/plugin edits; no edits to `site/web/app/themes/sage/`.
Do not run git. You may run `agent-browser` to confirm a rewritten template still renders.

## Output

Generator-result handoff (`.context/praxis/templates/handoff/generator-result.md`): the six files
edited; per section the before/after voice delta (archaeology cut, load-bearing facts kept — call out
the faq tabs-nesting rule and event date-range string shape); confirmation Blade and classic converged
on identical content and match the exemplar voice; the accuracy re-verification run; deviations;
lessons applied (`cross-source-schema-parity` with evidence). Then a process reflection to
`handoffs/process-reflection-generator.md`.
