# Generator — skt-6.5-2: Rewrite sections 1-3 header comments to the teaching voice (both themes)

You are a generator rewriting the **header comments** of three section templates, in **both**
starter-kit themes, from the praxis-build voice they carry today into the end-user teaching voice.
This is the phase's **worked-exemplar cluster**: the concrete voice you land here is the reference
that skt-6.5-3 … skt-6.5-6 mirror. Make it the cleanest three-part teaching comment the convention
allows.

Working directory: `/data/projects/wp-component-editor/`. Prefix Bash commands with
`cd /data/projects/wp-component-editor/ &&`.

## Read first — the razor you apply

`.context/praxis/specs/starterkit-themes/conventions/commented-template-convention.md` — read it in
full, INCLUDING the additions skt-6.5-1 just made (the no-build/decision-narration rule, the
keep-vs-cut razor, and the over-narrated callout anti-example). That doc is your specification. This
prompt does not restate the razor; it points you at the files and the discipline.

## The six files (three sections × two themes)

Rewrite the header comment block ONLY in each of:

- **hero** — `site/web/app/themes/fieldwork/resources/views/blocks/hero.blade.php` and
  `site/web/app/themes/fieldwork-classic/blocks/hero.php`
- **feature-highlights** — `.../fieldwork/resources/views/blocks/feature-highlights.blade.php` and
  `.../fieldwork-classic/blocks/feature-highlights.php`
- **showreel** — `.../fieldwork/resources/views/blocks/showreel.blade.php` and
  `.../fieldwork-classic/blocks/showreel.php`

The header comment is the `{{-- … --}}` block at the top of a Blade file and the `<?php /* … */ ?>`
(or `<?php /** … */ ?>`) block at the top of a classic PHP file.

## What "rewrite to the teaching voice" means here

For each file, produce a three-part header comment (config link → field/data-shape list → inline
threading) that carries the identical field vocabulary the comment carries today but in the teaching
voice: **cut every build-archaeology form** the convention forbids (task ids, iteration/discovery
narration, `<Name>Field.tsx` build-verification citations, `A<n> note:` assumption notes, `see this
task's handoff` cross-refs, cross-build decision archaeology, `.astro` design-source cross-refs, and
the classic twin's `Parity source: …blade.php (skt-N-N)` paragraph, generic "precedent" /
"matches X.php" cross-references, `kitchen-sink[.blade].php` references, and vocabulary/spec `.md`
doc-references — a copying developer has no other theme file, kitchen-sink, or praxis doc to compare
against, so those references teach nothing and must go) and **keep, rephrased, every
load-bearing teaching fact** (which helper threads a value, which sub-key of a compound is read,
oembed resolved theme-side, `$sekAttr` must be emitted or preview fragment-swap breaks, an icon that
intentionally degrades).

Cluster-specific load-bearing notes to preserve in the teaching voice:

- **hero** — `primaryCta` is a `link`; only `.url` / `.label` are read. `eyebrowIcon` is an icon
  symbol name; it degrades gracefully when the symbol is not in the curated manifest (state the
  behaviour as a teaching fact — do NOT phrase it as "matches Hero.astro" or "matches ksIcon").
- **feature-highlights** — `features` is a repeater; each row is `{icon, title, description}`; the
  row is looped and each field read off the row. Keep the row-shape note; cut any "confirmed against
  the repeater component" citation.
- **showreel** — `reel` is an `oembed` (stored as an embed URL) resolved theme-side via
  `wp_oembed_get()` (keep this — a copying developer needs it); `gallery` is `[{id,url,alt,thumbnail}]`;
  `deckFile` is `{id,url,filename,mime}`; `posterImage` is a bare attachment id via `sek_image()`.

## Rewrite each of the six files INDEPENDENTLY (they are not byte-parallel today)

Do not "rewrite Blade, then port the syntax." Every classic `.php` header currently carries an extra
`Parity source:` paragraph, and some (showreel classic) carry a per-field escaping paragraph the
Blade twin lacks. Rewrite each file's comment on its own against the section's actual field
vocabulary. Then converge: the Blade and classic comments for the same section must end up with
**identical field/shape/threading CONTENT** — same handles, same types, same stored shapes, same
threading notes, in the same order — differing ONLY in the comment delimiter (`{{-- --}}` vs
`<?php /* */ ?>`). That content parity is the goal, achieved by writing both to the same facts, NOT by
a sentence that asserts they are twins. (`cross-source-schema-parity` — the two engines stay in
content parity.)

## Accuracy must not regress (A6)

The facts in the comment must stay exactly as accurate as Phase 6 made them. Before you rewrite a
file, confirm the field list and stored shapes against the section's own YAML
(`blocks/<handle>.yaml`), the vocabulary doc
(`.context/praxis/specs/starterkit-themes/vocabulary/fieldwork-vocabulary.md`), and the live template
body (the handles the markup actually reads). The verification informs the comment; the *citation of
what you verified against* does NOT land in the comment (that is exactly the build-voice the razor
cuts). You are removing voice, not facts — a rewritten comment that drops or mis-states a field,
type, shape, or threading note is a correctness regression, not a stylistic win.

## Only the comment changes

Edit ONLY the header comment block in each file. Do NOT touch the template markup/body, the section
YAML, or any other file. A comment rewrite must not change a single byte of rendered output — the
evaluator confirms via `git diff` that only comment lines moved and via a live render that both
engines produce identical output before and after.

## Boundaries

Six files, header comments only. No markup edits, no YAML edits, no plugin edits, no edits to
`site/web/app/themes/sage/`. Do not run git. You do not run the validation gates (you may run
`agent-browser` during implementation to confirm a rewritten template still renders).

## Output

Generator-result handoff (`.context/praxis/templates/handoff/generator-result.md`): the six files
edited; for each section, the before/after voice delta (the archaeology forms you cut and the
load-bearing facts you kept); confirmation that the Blade and classic comments converged on identical
content; the accuracy re-verification you ran (which YAML/vocabulary/body you checked each field
against); deviations (voice/phrasing decisions you made as the exemplar setter — record these, the
rest of the phase inherits them); lessons applied (`cross-source-schema-parity` with concrete
evidence — the field-access content parity of each Blade/PHP comment pair). Then a process reflection
to `handoffs/process-reflection-generator.md`.
