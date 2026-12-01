# Task Creation Result — ds-10-6

## Task overview

ds-10-6 renames the CLI entrypoint from `cli/bin.js` to `cli/sek-cli.js` and updates every
reference to it — the root `package.json` `sek` script, the Vite lib `entry`, the README
directory-tree comment, the `strings.js` comments, and the ten references across the two CLI
doc pages. A human review asked for the more descriptive filename. It is a pure mechanical
rename with no behaviour change: the built artifact name (`sek.js`) and the invocation model
are preserved.

## Template catalogue patterns referenced

The generator combines `templates/generator/refactor.md` (the structural backbone — rename/
removal discipline: introduce new, update all references, verify no old reference remains,
with the deletion-list-as-authorisation-contract applied as a rename-reference list) with
`general.md`'s minimal-change posture. The evaluator adapts `evaluator/prompt.md` and runs its
**Phase R — Refactor-Completeness Verification** as the residue-sweep gate. Documentation uses
`standard.md` rather than `deviation.md` because the task is deterministic with low design
latitude.

## Validations rationale

`[cli-test, docs-build]`. `cli-test` (`cd cli && npm test`, per `commands.json`) confirms the
renamed entrypoint still wires the three commands. `docs-build` (`cd docs-site && npm run
build`) confirms the two CLI pages still build after their reference edits. Both commands are
present in `commands.json`. No PHP or root-TS surface is touched (php-test / type-check / lint
/ build omitted).

## Prompt design choices

Optimised for a complete, over-reach-free rename. Load-bearing instructions: (1) the recon
reference list is given as the enumeration FLOOR with a mandatory independent re-grep
(enumerate-then-reconcile: the inventory is a floor, not a ceiling); (2) the zero-residue
`cli/bin.js` sweep as the completeness gate; (3) explicit EXCLUSIONS pinned — the built
artifact `sek.js` name stays, `package-lock.json`'s third-party `smokehouse-bin.js` /
lz-string hits must not be touched, `cli/package.json` has no `bin` field — because the
biggest failure mode of a `bin.js` sweep is over-reaching into the unrelated hits; (4) `git mv`
sanctioned as a working-tree rename (not a commit). Context files: none — the annotated
reference list + independent sweep is sufficient.

## Concerns and risks

The main risk is over-reach: a naive `rg 'bin.js'` sweep would also hit `package-lock.json`'s
third-party entries and could tempt a rename of the built `sek.js` output — both explicitly
excluded and re-checked by the evaluator's Phase R (which verifies package-lock is unchanged
and the output name preserved). The rename itself is low-risk and mechanical. Because it
touches both `cli/` and `docs-site/`, both gates must run; a green cli-test but red docs-build
(or vice versa) is a partial completion that must not pass.
