# Task Creation Result — skt-6.5-2

## Task overview

- **ID / title**: skt-6.5-2 — Rewrite sections 1-3 header comments (hero, feature-highlights,
  showreel) to the end-user teaching voice in both themes — worked exemplar cluster.
- **Phase**: 6.5. This is the phase's worked-exemplar cluster: the concrete teaching voice it lands
  is the reference skt-6.5-3 … skt-6.5-6 mirror.
- **What it accomplishes**: Rewrites the header comments of the first three sections in both themes
  (six files) from the praxis-build voice into the end-user teaching voice defined by the convention
  as tightened in skt-6.5-1 — cutting build archaeology, keeping load-bearing teaching facts, and
  preserving field/shape/threading accuracy (A6 must not regress).

## Template catalogue patterns referenced

- **Base**: `templates/base/standard-pipeline.yaml`.
- **Generator**: adapts `templates/generator/general.md` for a six-file header-comment rewrite. Points
  at the tightened convention doc as the specification (does not restate the razor). Directs
  independent per-file rewriting (Blade and classic are not byte-parallel today) converging on
  identical content, and accuracy re-verification against YAML/vocabulary/body without citing the
  verification in the comment.
- **Evaluator**: adapts `templates/evaluator/prompt.md` for `[browser]`, scoped to the phase's real
  risk. Phase 1 = residual-narration anti-pattern grep gate + `php -l` parse-safety; Phase 2 = narrow
  agent-browser render-regression guard (renders identically post-edit, not a design A/B); Phase 3 =
  convention adherence + accuracy non-regression + Blade/classic content parity + only-comment-changed
  + load-bearing-notes preserved.
- **Documentation**: `templates/documentation/deviation.md` — exemplar-voice latitude is expected and
  recordable; records the "A6 stays Confirmed, no row closes" disposition.

## Validations rationale

`validations: [browser]` (user-approved scope). Comment-only edits do not change rendered output, so
browser is a *regression guard* (a malformed delimiter breaking PHP parse / Blade compile), paired
with the deterministic residual-narration grep gate and `php -l` inside the evaluator. No `lint-config`
(section YAMLs untouched). No `php-test` (no plugin/bundle surface). Confirmed against
`.context/praxis/config/commands.json`.

## Prompt design choices

The generator prompt treats skt-6.5-1's convention doc as the single source of the razor and does not
duplicate it, so the razor has one authoritative home. It names the cluster's specific load-bearing
notes (hero `primaryCta` sub-keys + degrading icon; feature-highlights repeater row shape; showreel
oembed theme-side resolution + gallery/file/image shapes) so the generator keeps them while cutting
voice. It stresses independent per-file rewriting because the survey found the two engines are not
byte-parallel (classic carries a `Parity source:` paragraph + divergent archaeology). No static
context files: the live convention doc, templates, and vocabulary carry more signal than a
restatement.

## Post-authoring-review revisions

The Phase 6.5 authoring review found the residual-narration gate missed some real archaeology forms.
Applied: (1) the evaluator grep gate gained `precedent|kitchen-sink|vocabulary|\.md` to catch cross-file
"precedent"/"matches X.php", kitchen-sink, and vocabulary/spec-doc references a partial rewrite could
leave behind (this cluster's live comments carry showreel's "per fieldwork-vocabulary.md section 3",
feature-highlights' "precedent as hero.php's eyebrowIcon", hero's "the vocabulary's demo value");
(2) the generator CUT guidance now names those same forms; (3) the `[browser]` guard now prefers a
single full showcase-page render per theme as the primary compile check (per-section editor add is the
isolation fallback), matching the phase's real failure mode (a delimiter parse/compile fatal) without
heavy per-section interaction.

Round 2 (re-review): added `[a-z-]+\.php` to the residual-narration gate to catch a bare sibling-file
reference (e.g. `hero.php`) that no other token covered, and reframed the per-section render bullet as
the explicit isolation fallback beneath the primary full-page-render check.

## Concerns and risks

- **Exemplar quality sets the phase.** A muddy voice here propagates to four downstream clusters. The
  deviation-doc variant captures the voice decisions so they are inspectable at the phase review.
- **Accuracy regression is the sharp risk.** Cutting voice must not cut facts. Evaluator Phase 3
  accuracy check + the phase review re-audit A6 across all rewritten comments.
- **Scope creep into markup.** A comment task must not change render. The evaluator's git-diff
  only-comment-changed check is the guard.
