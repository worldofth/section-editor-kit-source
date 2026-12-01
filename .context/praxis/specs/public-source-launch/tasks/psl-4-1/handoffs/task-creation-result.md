# Task Creation Result: psl-4-1

## Task overview

psl-4-1 builds the first half of the public source export: `scripts/export-source.manifest.yaml`, which classifies every tracked path of the monorepo and both nested site repos as include or exclude with a reason, and `scripts/export-source.mjs`, which stages exactly the include set from each repo's index into a scratch directory outside the repo, applies D12's derived-file transforms, and writes a dangling-link report. It opens Phase 4 (Public source snapshot) and depends only on `psl-3-review`. psl-4-2 adds the three gates and the working-copy sync on top of it, psl-4-3 writes the README the transform copies, and psl-4-4 pushes.

## Template catalogue patterns referenced

The generator adapts `generator/node-build-script.md`, the template for `git ls-files`-driven extraction scripts (its examples include "extract-subrepo.mjs that assembles the extracted marketing-site repo tree"). It uses disciplines 1 to 4, with the stage as the throwaway copy, plus Acceptance Reasoning. Enumerate the Real Input Set is marked not applicable because nothing is built here. The evaluator adapts `evaluator/prompt.md`, chosen because `type-check` and `lint` are present. It strips the browser phase and the Docker preflight, and adapts the companion four-phase packaging audit to a staged tree: an independent reconciliation, index-only proof, transforms checked by content, mutations and the subprocess sweep. Documentation is `documentation/standard.md` with its runtime deviation switch. The prompt shapes follow psl-3-1, Phase 3's node-build-script task.

## Validations rationale

`type-check`, `lint` and `test` come from the plan; the script is `.mjs` and its test is `.ts`. `check-prefix` joins under Phase 3 Rec 4, now in `create-next-tasks` Step 4, because the task edits `scripts/` and `package.json`, both in the sweep's domain. The task also adds `release-source` to the sweep's `DOMAIN_ROOTS`, so the public README psl-4-3 writes is swept. All four commands were confirmed in `commands.json`. The `export-source` token does not exist yet: this task creates it (`npm run export:source -- --dry-run`) for psl-4-2 and psl-4-4.

## Prompt design choices

The prompt is optimised for a fail-closed classification that a reviewer can audit.

- Exactly one rule must match each path. An unclassified or doubly matched path stops the run before any write and lists every offender. Rules can carve exceptions, so disjoint rules stay short.
- The manifest is reconciled against an inventory-independent enumeration of the live tree, per lesson `enumerate-then-reconcile-for-completeness-contracts`.
- Bytes come from the index, never the working tree. Staging is suggested as one `git checkout-index` per repo. That suggestion is marked PROPOSED and UNPROBED, so a scratch-repo test must prove it first.

Four facts probed at task creation are written into the prompt:

- `path.posix.matchesGlob`'s `**` skips dot segments, so the matcher's dot behaviour must be explicit and tested.
- `sourceStatusSnapshot` is not exported.
- The plan's `isStrippedDistPath` anchor drifted to `:644`.
- The free-site compose bindings are noted for psl-4-3.

The transforms are located by content. The `completed.yaml` filter keeps every untouched byte by removing spans rather than re-serialising. The task's own untracked README placeholder is handled as one named dry-run warning, because the dry run reads only the index and the orchestrator commits after the evaluator.

Maker decisions from 2026-11-27 are embedded:

- The privacy section lists the `site/.env` keys to scan and the keys left unscanned with reasons, which corrects the plan.
- `check-prefix` joins the validations.

The plan's `.gitignore` transform conflicts with the spec requirement and with psl-4-2's probe list on the jobs ignore lines. The prompt keeps those lines and records a pre-approved deviation. The open note `[psl-1-6 → psl-4-1]` is closed by the manifest, and its Makefile clause is routed to psl-4-3.

## Concerns and risks

- **Scale.** About 21,000 monorepo paths. The rule set must stay reviewable, and the evaluator reconciles it independently.
- **Untracked deliverables.** The task's own new files are untracked during its runs. A unit test over the real manifest is what proves they are classified as exclude.
- **The four flagged e2e fixtures.** D12 excludes "Pro e2e tests and fixtures", but the free mu-plugin may read these. The generator classifies each on recorded evidence.
- **Dangling-link report size.** It will be large (the inventory counted hundreds of references to excluded material). That is expected evidence, not a failure.

## Revisions after review

Round 1 (`task-creation-review-1.md`; the maker said fix all until APPROVE and took the recommended answers to the two decisions): H1 the `DOMAIN_ROOTS` edit moved to psl-4-2, because a root with no tracked file exits 2 and the placeholder stays untracked until the commit; the task's own new files are swept in process with `loadContract`/`findLineHits` instead (M1). H2 the jobs-removal check became a heading, route-link and command search plus the diff, because the discovery section's "jobs-to-be-done" stays. H8 `git config user.email` is the GitHub noreply address, so it moved to `not_scanned` with a noreply guard. H9 `site/web/app/themes/.gitkeep` (tracked, ignored by the shipped `site/.gitignore:7`) is excluded, and the reconciliation lists tracked-but-ignored paths per repo. H11 option (a): `check-prefix-sweep` and its test tolerate a free-only checkout (absent `pro`, Pro-plugin and `operations` roots skipped with one logged line only when the Pro plugin is absent; absent excluded-class anchors skipped; the root-`README.md` anchor moved), proven by a free-only clone check in the kept stage. L2 inventory §10 and the successor folder named.

Round 2 (`task-creation-review-2.md`; fix all until APPROVE): R2-H1 the free-only clone check could never pass, because the stage holds index bytes (none of this task's uncommitted sweep changes) and has no `README.md` (a non-optional `DOMAIN_ROOTS` entry whose derived source is still untracked); it now overlays the working-tree bytes of every `include`-classified changed path and writes `README.md` from the working-tree `release-source/README.md` into the throwaway repo, in the generator and the evaluator. R2-L1 stale wording; R2-L6 the anchor test never imports the excluded `export-source`.

Round 3 (`task-creation-review-3.md`, delta): every round-2 finding resolved; recommendation APPROVE. Lows R3-L1 and R3-L2 carried as reviewer notes in the generator prompt; the evaluator's overlay comparison tolerates bookkeeping paths.

Review rounds: see `task-creation-review-<n>.md` in this folder.
