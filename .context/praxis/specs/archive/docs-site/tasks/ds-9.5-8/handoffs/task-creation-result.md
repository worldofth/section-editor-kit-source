# Task Creation Result — ds-9.5-8

## Task overview

ds-9.5-8 scrubs internal-implementation exposition out of the reference, dev-track, and
schema-evolution pages: it reframes internal source-layout citations (`src/…`,
`scripts/…`, `main.tsx`, `cli/…`, repo `README`) as reader-facing behaviour, drops the
docs-self-edit prose notes ("never hand-edit `_generated/…`"), fixes repo example paths
(`site/web/app/themes/…` → `wp-content/themes/…`), and removes the "verified live values"
showcase-theme table — while PRESERVING the genuine public API surface (REST routes,
`.sek.yml` keys, hook/filter names, `sek_text()`/`sek_image()`/`icon()`) and the load-
bearing `_generated` include imports. The gap it fills: the content phases leaked the
plugin's internal file layout and the docs' own build internals into pages an adopter
reads to learn the public contract.

## Template catalogue patterns referenced

Backbone: `generator/general.md` reshaped as a product-docs scrub brief with a
truthfulness pin (describe what SEK does, drop the internal coordinate, keep every public
contract). Load-bearing lesson `enumerate-then-reconcile-for-completeness-contracts`: the
generator enumerates every internal citation inventory-independently and reconciles each
to a disposition (reframe / drop / fix-path / remove / PRESERVE) in a handoff table, with
a prose anti-grep as the exit criterion. `test-failures-never-out-of-scope` is pinned
because the `_generated` imports must keep the build green. The evaluator uses the
Isolated Sub-Package Profile plus the enumerate-then-reconcile audit.

## Validations rationale

`validations: [docs-build]`. `docs-build` is the gate — and critically the backstop for
the preserve-the-imports rule: wrongly removing a `_generated` import fails the build.
Root tokens N/A. No `browser` gate; the scrub changes prose, not rendered behaviour, and
docs-build + the anti-grep/preserve audit cover it.

## Prompt design choices

The prompt's crux is the preserve-vs-scrub distinction, pinned explicitly in three places
(prompt, evaluator, manifest): the `import … _generated/<type>.mdx` lines are the include
MECHANISM (preserve), while the `_generated` PROSE notes ("never hand-edit") are dropped
— and the residue sweep is written to exclude the import lines (`| rg -v
"_generated/.*\.mdx';"`) so it does not false-flag them. The reframe discipline is a
truthfulness pin, not a delete pass: `reference/json-schema.mdx` must keep the
config-as-source-of-truth substance (schemas generated from types, regenerate not
hand-edit) while dropping the internal script names. The public-API preserve set is
enumerated concretely so the generator does not over-scrub a genuine contract. Context is
declined (empty `context[]`) — the ten target pages are read live.

## Concerns and risks

- Over-scrub is the main risk: removing a genuine public-API mention (a REST route, a
  hook name, `sek_text()`) or a `_generated` import. The preserve set is enumerated, the
  evaluator spot-checks the public surface and counts the imports, and docs-build catches
  a removed import — three backstops.
- The json-schema page reframe is the subtlest: it must lose the internal file/script
  names but keep the generated-from-types-and-regenerate concept. The prompt calls this
  out specifically and the evaluator reads the reframed passage for substance retention.
- Scope fence: internal-path leaks on non-target pages (CLI, getting-started,
  core-concepts) are routed to a coordination note for the owning task, not fixed here.
