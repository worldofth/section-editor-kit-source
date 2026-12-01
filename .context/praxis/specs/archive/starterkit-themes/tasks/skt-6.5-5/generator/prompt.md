# Generator — skt-6.5-5: Rewrite sections 10-12 + cta header comments to the teaching voice (both themes)

You are a generator rewriting the **header comments** of four section templates — related-articles,
find-us, callout, and the embed target cta — in **both** starter-kit themes, from the praxis-build
voice into the end-user teaching voice. This is the phase's **heaviest cluster**: `callout` is the
over-narrated block skt-6.5-1 quotes as the anti-example, `related-articles` carries the most
build-verification citations, and `find-us` carries the `A4 note:` assumption narration. Mirror the
voice skt-6.5-2 … skt-6.5-4 established.

Working directory: `/data/projects/wp-component-editor/`. Prefix Bash commands with
`cd /data/projects/wp-component-editor/ &&`.

## Read first

- `.context/praxis/specs/starterkit-themes/conventions/commented-template-convention.md` — the razor
  AND, critically, the **callout over-narrated anti-example with its before/after** that skt-6.5-1
  added. That before/after IS your target for the callout rewrite — apply it in place.
- The already-rewritten section comments from skt-6.5-2 … skt-6.5-4 (read the live files) — match
  their terseness, three-part spine, and phrasing.

## The eight files (four sections × two themes)

Rewrite the header comment block ONLY in each of:

- **related-articles** — `.../fieldwork/resources/views/blocks/related-articles.blade.php` and
  `.../fieldwork-classic/blocks/related-articles.php`
- **find-us** — `.../fieldwork/resources/views/blocks/find-us.blade.php` and
  `.../fieldwork-classic/blocks/find-us.php`
- **callout** — `.../fieldwork/resources/views/blocks/callout.blade.php` and
  `.../fieldwork-classic/blocks/callout.php`
- **cta** — `.../fieldwork/resources/views/blocks/cta.blade.php` and
  `.../fieldwork-classic/blocks/cta.php`

## Cluster-specific load-bearing notes to KEEP (rephrased as teaching facts, citations CUT)

Across all four sections, in addition to the per-section citations named below, cut generic
"precedent" / "matches X.php" cross-references (related-articles carries "feature-highlights.php
precedent"; callout carries "kitchen-sink ksSections precedent"), `kitchen-sink[.blade].php`
references, and vocabulary/spec `.md` doc-references — a copying developer has no other theme file,
kitchen-sink, or praxis doc to compare against.

- **related-articles** — four relational fields: `post-object`, `taxonomy`, `user`, `menu`. Keep each
  field's stored external-entry shape (what a copying developer reads off each). Cut the
  `RepeaterField.tsx toExternalEntries()` note and every per-field `<Name>Field.tsx` citation.
- **find-us** — `map` is stored as `{lat, lng, address}` and rendered as a network-free static card
  via `sek_static_map()` (no Google Maps JS / API key at render). Keep the static-map threading fact
  (a copying developer needs to know rendering is theme-side and network-free); cut the `A4 note: this
  is the live test of assumption A4 … Verified in this task's Validation section` narration. Note the
  helper lives at a different path in each theme — do NOT reintroduce that as a `Parity source:`-style
  note; each comment stands on its own.
- **callout** — the three-field reworked block: `embeddedCta` is a `sections` value; read the first
  instance at `$instance['values']['<handle>']` (never `$instance['<handle>']`) — state this access
  rule as a teaching fact. `newsletterForm` is a `shortcode` expanded via `sek_text()` →
  `do_shortcode()`. `primaryLink` is a `link`; only `.url`/`.label` read. **Cut everything else**: the
  `A8 note`, the `discovered live in skt-5-6 iteration 1, fixed in iteration 2`, the ConfigLoader /
  `AddComponentButton.tsx` / cross-theme `cta-1`→`cta` decision post-mortem, the `SectionsField.tsx`
  citation, and the classic twin's `render.php precedent` + cross-theme paragraph. Use skt-6.5-1's
  before/after as the model.
- **cta** — keep the embed-target field shapes (heading/description/etc.) and their threading.

## Rewrite each of the eight files INDEPENDENTLY (not byte-parallel today), then converge

Classic twins carry an extra `Parity source:` paragraph; callout classic is substantially longer
(render.php precedent + cross-theme paragraph); find-us's helper path differs between themes. Rewrite
each file on its own against the section's field vocabulary; converge Blade and classic on identical
field/shape/threading content, differing only in the comment delimiter (`cross-source-schema-parity`).

## Do not disturb the comment→body boundary

`callout` opens its body with an `@php` block (Blade) / a PHP setup block (classic) immediately after
the header comment. Rewrite the comment only; leave the first body line and everything after it byte-
for-byte unchanged.

## Accuracy must not regress (A6)

Before rewriting, confirm each section's field list and stored shapes against `blocks/<handle>.yaml`,
the vocabulary doc, and the template body (for callout, confirm the `embeddedCta` first-instance
`values` access the body actually performs). Verification informs the comment; the citation does NOT
land in it. Remove voice, not facts.

## Only the comment changes

Header comment block only, in all eight files. No markup, no YAML, no other file.

## Boundaries

Eight files, header comments only. No markup/YAML/plugin edits; no edits to `site/web/app/themes/sage/`.
Do not run git. You may run `agent-browser` to confirm a rewritten template still renders (especially
callout's embedded-cta reachability).

## Output

Generator-result handoff (`.context/praxis/templates/handoff/generator-result.md`): the eight files
edited; per section the before/after voice delta (for callout, show it against skt-6.5-1's anti-example
target); confirmation Blade and classic converged on identical content and match the exemplar voice;
the accuracy re-verification run; deviations; lessons applied (`cross-source-schema-parity` with
evidence). Then a process reflection to `handoffs/process-reflection-generator.md`.
