# Task Creation Result — cef-7-5

## Task overview

cef-7-5 closes F-2 from cef-7-3's render-fidelity findings: `ksSelectMultiple`
and `ksCheckbox` store values as comma-separated strings while all downstream
consumers (Blade, WP-CLI meta readers, potentially future consumers) expect
arrays. The stored shape `"gamma,alpha"` / `"feature-1,feature-3"` causes
`is_array` guards to short-circuit and renders `EMPTY` for both fields.

The task is multi-surface: the fix can land in React storage (SelectField,
CheckboxField), the data layer (sectionsDataLayer.ts reconciliation and
empty-value creation), the PHP transformer (ConfigTransformer round-trip),
or some combination. The generator is given a surface map and decision
framework that argues for "React stores arrays, PHP handles arrays natively"
as the default surface — aligned with the existing compound-field-storage
lesson — but the generator may depart if investigation reveals a blocker.

## Template catalogue patterns referenced

Generator prompt combines patterns from `generator/coordinated-fix.md` and
`generator/react-component.md`:

- From `coordinated-fix.md`: the sweep-table discipline, the `fix-all-errors`
  integration, and the root-cause-unification framing. ksSelectMultiple and
  ksCheckbox share one root cause (multi-value serialization), so closing
  them as a single coordinated change set with a sweep for sibling
  multi-value types is the natural shape.
- From `react-component.md`: the component-reading guidance, hook patterns,
  and test-rendering conventions applicable to SelectField.tsx and
  CheckboxField.tsx.

Neither template is applied verbatim. The sweep table concept is embedded
but lightened (the surface is smaller than a typical Phase 3 coordinated-fix
bundle). The react-component guidance is mentioned as relevant but the bulk
of the fix is likely in the data layer and PHP transformer, not React
proper, so react-component's JSX-heavy sections are trimmed.

Evaluator prompt adapts `evaluator/prompt.md` with the full TypeScript +
PHP + browser check set. The qualitative review section is tuned toward
round-trip symmetry (the task's single biggest risk per the
reconciliation-awareness lesson).

Documentation prompt uses `documentation/deviation.md` because the
generator's surface choice is a first-class design decision that must be
preserved in the session record.

## Validations rationale

`validations: [type-check, lint, test, build, php-test, browser]`.

- `type-check` — SelectField / CheckboxField / data layer types likely widen.
- `lint` — same rationale; TS lint confirms no unused vars or import-path
  issues from the changes.
- `test` — data layer reconciliation tests; field-component tests; any
  round-trip tests.
- `build` — the plugin bundle must compile cleanly.
- `php-test` — PHP ConfigTransformer tests cover the transformer surface
  if the generator chose to touch PHP.
- `browser` — headline verification: stored shape in WP-CLI, React
  rehydration, front-end render DOM.

All six are confirmed present in `.claude/config/commands.json`.

## Prompt design choices

The generator prompt is optimised for **surface-choice discipline**. The
biggest risk is the generator picks a non-optimal surface (Blade-handles-both,
or a partial fix that leaves the save path emitting strings). The surface
map in `generator/surface-map.md` explicitly ranks options and documents
why approach 1 (React arrays, PHP arrays natively) is preferred. The
generator is instructed to pick approach 1 unless investigation reveals a
blocker — and to document why in the handoff if they depart.

The second-largest risk is a one-sided change that breaks reconciliation —
the `reconciliation-awareness` lesson's canonical failure mode (changes to
value shape that aren't symmetric between load and save paths). The prompt
embeds the lesson and requires a "round-trip symmetry" section in the
handoff.

The third risk is pre-existing stored data in the dev DB breaking when the
shape changes. The prompt requires a backward-compat migration on load
(strings → arrays) and a test that exercises it. The evaluator's Phase 4
explicitly verifies this test exists.

Two static context files:

- `generator/findings-extract.md` — verbatim F-2 description with
  authored-vs-actual values so the generator doesn't re-derive the bug
  from the 370-line findings document. Now includes a leading callout
  pointing to surface-map.md as the orientation document (added during
  the post-authoring review pass to ensure downstream readers register
  surface-map.md as substantive, not a stub).
- `generator/surface-map.md` — a starting map of the system surfaces with
  the decision framework (three ranked approaches — React-arrays,
  PHP-split, Blade-tolerant). Explicitly marked as orientation-only — the
  generator must re-read each file at runtime. Written with `handoff-
  runtime-read` in mind (line-number-free references, file-name anchors).
  The `compound-field-storage` lesson is referenced as supporting the
  default (approach 1) alignment.

The evaluator prompt is optimised for **round-trip + migration grounding**.
Its three phases — mechanical, symmetry, browser — map directly to the
three substantive risks the generator prompt mitigates. Browser phase
includes explicit WP-CLI post-meta inspection so the stored shape is
verifiable from data, not just from UI behaviour.

## Concerns and risks

- **Surface sprawl**. The generator may touch more files than necessary,
  including files outside the surface map's expected list. Mitigation:
  evaluator's Phase 2 scope-containment check lists expected files and
  flags unexpected ones. The generator is free to expand scope if the fix
  genuinely requires it — but must document the expansion in the handoff's
  deviation section.
- **Migration path not tested**. If the generator adds a load-side migration
  but no test covers it, a regression could slip through. Mitigation:
  evaluator Phase 4 explicitly checks for a migration test; if absent,
  iterate.
- **Partial PHP-side work**. If the generator touches PHP but doesn't
  update PHP tests correspondingly, `make test` will fail and the evaluator
  will catch it — but if the generator runs PHP tests manually without
  the `make up` preflight, they may succeed locally but fail in CI.
  Mitigation: evaluator prompt requires `make up` unconditionally.
- **ConfigTransformer branches unfamiliar**. The generator must locate
  the select and checkbox branches in ConfigTransformer.php. The task
  memory mentions PHP tests at 323 passing; the transformer is
  well-tested. Risk is low as long as the generator reads the file first.
- **Button-group multi variant** (sibling case). The surface map calls
  out button-group as a potential sibling — it has a `display: text|icons`
  option but I don't know if it supports multi at all. The generator's
  sweep table must resolve this; if button-group is multi-capable, it
  likely has the same bug; if single-only, it's out of scope.
- **"Deviation" framing misused**. The documentation template is the
  deviation variant because the surface choice IS a substantive
  design decision. A clean generator run that picks approach 1 without
  departure is still captured as a deviation-type session — not because
  it deviated from a prescribed plan, but because the approach choice
  itself is the substance. This is aligned with the deviation variant's
  purpose per the composition-diagram description.
