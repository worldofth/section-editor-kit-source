# Task Creation Result — skt-6.5-4

## Task overview

- **ID / title**: skt-6.5-4 — Rewrite sections 7-9 header comments (job-listing, event, faq) to the
  end-user teaching voice in both themes.
- **Phase**: 6.5. Applies the settled exemplar voice to the third section cluster.
- **What it accomplishes**: Rewrites six header comments (three sections × two themes) per the
  skt-6.5-1 razor, mirroring the exemplar, preserving accuracy (A6). Carries two load-bearing nesting
  traps a copying developer needs: faq's `$data['detailTabs']['<tab>']['<handle>']` tabs-nesting rule
  and event's `"start,end"` date-range string shape.

## Template catalogue patterns referenced

- **Base**: `templates/base/standard-pipeline.yaml`.
- **Generator**: adapts `general.md` in the skt-6.5-2 shape, mirror-the-exemplar directive, this
  cluster's load-bearing traps.
- **Evaluator**: adapts `prompt.md` for `[browser]`, identical shape to skt-6.5-2/3 with this cluster's
  section list; the residual-narration grep additionally flags `line <n>` (faq classic embedded
  TabsField line numbers).
- **Documentation**: `templates/documentation/standard.md` — applies rather than sets the voice.

## Validations rationale

`validations: [browser]` (narrow render-regression scope), paired with the residual-narration grep
gate + `php -l` parse-safety in the evaluator. No `lint-config` (YAMLs untouched); no `php-test` (no
plugin/bundle surface). Confirmed against `commands.json`.

## Prompt design choices

Reuses the skt-6.5-2 generator/evaluator structure with this cluster's section list and load-bearing
traps. The grep gate adds `line <n>` because faq's classic twin cited TabsField line numbers — a
cluster-specific archaeology form. No static context files.

## Post-authoring-review revisions

Phase 6.5 authoring-review fixes: (1) the evaluator grep gate (already carrying `line [0-9]+` for faq's
`TabsField.tsx line N`) gained `precedent|kitchen-sink|vocabulary|\.md`; (2) the generator now
explicitly names that event's comment carries a `kitchen-sink.blade.php` reference and a cross-file
"same precedent as job-listing.php" to cut (the review flagged that the prompt previously never
mentioned kitchen-sink), plus the omnibus cut forms; (3) the `[browser]` guard now prefers a single
full showcase-page render per theme as the primary compile check.

Round 2 (re-review): added `[a-z-]+\.php` to the gate (bare sibling-file references) and reframed the
per-section render bullet as the isolation fallback.

## Concerns and risks

- **Two nesting traps must survive as facts** (faq tabs-nesting, event date-range string). Cutting the
  citation is required; cutting the fact is a correctness regression the evaluator's trap-preservation
  check guards.
- **Accuracy non-regression** re-audited at the phase review.
