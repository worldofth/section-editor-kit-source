# Task Creation Result — skt-6.5-3

## Task overview

- **ID / title**: skt-6.5-3 — Rewrite sections 4-6 header comments (testimonial, team, pricing) to
  the end-user teaching voice in both themes.
- **Phase**: 6.5. Applies the settled exemplar voice from skt-6.5-2 to the second section cluster.
- **What it accomplishes**: Rewrites six header comments (three sections × two themes) from the
  build voice into the teaching voice per the skt-6.5-1 razor, mirroring the skt-6.5-2 exemplar,
  preserving accuracy (A6). Cluster 2 carries the pricing block (the cluster's heaviest build-history
  comment) and two load-bearing traps a copying developer needs: team's `$member['values'][...]`
  access rule and pricing's correct-boolean-read rule.

## Template catalogue patterns referenced

- **Base**: `templates/base/standard-pipeline.yaml`.
- **Generator**: adapts `general.md` in the same shape as skt-6.5-2, adding a "mirror the exemplar"
  directive (read skt-6.5-2's rewritten comments and match their voice) and the cluster's specific
  load-bearing traps (team values-nesting, pricing boolean read, testimonial single-range string).
- **Evaluator**: adapts `prompt.md` for `[browser]`, identical shape to skt-6.5-2 with this cluster's
  section list; Phase 3 additionally checks the two load-bearing traps survived as facts.
- **Documentation**: `templates/documentation/standard.md` — this cluster applies rather than sets the
  voice, so standard (not deviation) is the right variant; low deviation expected.

## Validations rationale

`validations: [browser]` (user-approved narrow render-regression scope), paired with the
residual-narration grep gate + `php -l` parse-safety inside the evaluator. No `lint-config` (YAMLs
untouched); no `php-test` (no plugin/bundle surface). Confirmed against `commands.json`.

## Prompt design choices

Reuses the skt-6.5-2 generator/evaluator structure verbatim for consistency across the phase, swapping
the section list and naming this cluster's load-bearing traps. The generator is explicitly told to read
skt-6.5-2's output and match its phrasing, so the twelve section comments read as one voice rather than
five independently-styled clusters. No static context files.

## Post-authoring-review revisions

Phase 6.5 authoring-review fixes: (1) the evaluator grep gate gained `precedent|kitchen-sink|vocabulary|\.md`
(testimonial's `ksWysiwyg` citation is this cluster's kitchen-sink form); (2) the generator CUT guidance
now names cross-file "precedent"/kitchen-sink/vocabulary-doc forms; (3) the `[browser]` guard now prefers
a single full showcase-page render per theme as the primary compile check, with per-section editor add as
the isolation fallback.

Round 2 (re-review): added `[a-z-]+\.php` to the gate — it catches testimonial-classic's bare
`matches this theme's own hero.php` reference that the prior token set missed (the re-review's one
residual gap); the gate description was updated to match, and the per-section bullet was reframed as
the isolation fallback.

## Concerns and risks

- **Pricing is the cluster's heaviest rewrite** (most build-history to cut); the residual-narration
  grep gate is the deterministic backstop.
- **Two load-bearing traps must survive as facts** (team values-nesting, pricing boolean read).
  Cutting the citation is required; cutting the fact is a correctness regression the evaluator's Phase
  3 trap-preservation check guards.
- **Accuracy non-regression** re-audited at the phase review across all rewritten comments.
