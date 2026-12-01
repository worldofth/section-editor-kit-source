# Task Creation Result — skt-6.5-5

## Task overview

- **ID / title**: skt-6.5-5 — Rewrite sections 10-12 + cta header comments (related-articles, find-us,
  callout, cta) to the end-user teaching voice in both themes.
- **Phase**: 6.5. The heaviest cluster: eight files (four sections × two themes), including `callout`
  — the over-narrated block skt-6.5-1 quotes as the anti-example.
- **What it accomplishes**: Rewrites eight header comments per the skt-6.5-1 razor, applying that
  task's callout before/after in place, preserving accuracy (A6). Carries the phase's densest
  archaeology: callout's A8/iteration/ConfigLoader post-mortem, related-articles' five `<Name>Field.tsx`
  citations, find-us's `A4 note:` narration.

## Template catalogue patterns referenced

- **Base**: `templates/base/standard-pipeline.yaml`.
- **Generator**: adapts `general.md` in the skt-6.5-2 shape for eight files; directs the generator to
  use skt-6.5-1's callout before/after as the literal callout target, names each section's load-bearing
  traps, and warns about callout's comment→body boundary (`@php` / PHP setup immediately below).
- **Evaluator**: adapts `prompt.md` for `[browser]` across four sections × two themes; the
  residual-narration grep is extended with this cluster's forms (`ConfigLoader`, `AddComponentButton`,
  `global-section`, `toExternalEntries`, `render.php precedent`), with a note that a one-line "no
  global-section field here" teaching statement is acceptable while the multi-line post-mortem is not.
  Phase 2 additionally checks callout's embedded-cta reachability survived.
- **Documentation**: `templates/documentation/standard.md` — applies the settled voice; notes the
  anti-example is now resolved.

## Validations rationale

`validations: [browser]` (narrow render-regression scope), paired with the residual-narration grep
gate + `php -l` parse-safety. No `lint-config` (YAMLs untouched); no `php-test` (no plugin/bundle
surface). Confirmed against `commands.json`.

## Prompt design choices

Reuses the skt-6.5-2 structure with the four-section list and the cluster's heavy load-bearing traps.
The callout rewrite is anchored to skt-6.5-1's before/after so the anti-example the convention names is
resolved by the exact target the convention shows. The comment→body boundary warning + the git-diff
only-comment-changed check protect callout's `@php`/PHP-setup body. No static context files.

## Post-authoring-review revisions

Phase 6.5 authoring-review fixes: (1) the evaluator grep gate gained bare `precedent` (superseding the
narrow `render.php precedent` and catching related-articles' "feature-highlights.php precedent" and
callout's "kitchen-sink ksSections precedent") plus `kitchen-sink|vocabulary|\.md`; (2) the generator
gained an omnibus cross-form cut clause naming generic "precedent"/kitchen-sink/vocabulary-doc
references above the per-section citations; (3) the `[browser]` guard now prefers a single full
showcase-page render per theme as the primary compile check (callout's embedded-cta reachability check
still applies).

Round 2 (re-review): added `[a-z-]+\.php` to the gate (bare sibling-file references, e.g. callout
classic's `render.php` cross-ref) and reframed the per-section render bullet as the isolation fallback
(callout reachability check retained).

## Concerns and risks

- **Callout is the sharpest rewrite in the phase** (most archaeology, a comment→body boundary that
  fatals if botched). The `php -l` gate + the callout-specific browser reachability check + the
  boundary git-diff check are the layered guards.
- **Load-bearing traps must survive as facts** (callout values-nesting, find-us static-map, the four
  relational shapes). The evaluator's Phase 3 trap-preservation check guards this.
- **Accuracy non-regression** re-audited across all twelve+cta comments at the phase review.
