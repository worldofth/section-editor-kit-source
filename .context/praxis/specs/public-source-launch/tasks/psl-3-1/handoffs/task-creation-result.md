# Task Creation Result: psl-3-1

## Task overview

psl-3-1 is the first task of Phase 3. It makes the free plugin's release packager (`scripts/package-free.mjs`) and its gate (`scripts/check-package.mjs`) channel-aware, so one tree produces a `github` build carrying an `Update URI` header (and, once psl-3-3 lands, the updater directory) and a `wporg` build carrying neither and containing no Plugin Check updater pattern (spec D8, plan P4). Everything else in Phase 3 builds on it: psl-3-2's rules read its `channelRules()`, psl-3-3's updater ships only through its `github` channel, psl-3-4 chains `update.json` after its `github` check, and psl-4-2's reproducibility gate compares against a channel build.

## Template catalogue patterns referenced

The generator adapts `generator/node-build-script.md`, using its disciplines 1, 2 and 4, the Paired Release-Gate Checker Shape with both scope rules and the unread-class probes, and the Second Packager on Exported Helpers section applied in reverse: the free packager changes here and Pro imports it, so Pro's ZIP sha256 before and after is the proof that Pro's behaviour held. The Real Input Set section shrinks to one line, because the task changes what is copied and how one file is transformed, not what the bundler reads. The general.md release-gate exception lets the generator run the gates itself. The evaluator adapts `evaluator/prompt.md`, chosen because the task has type-check and lint. Its browser phase is stripped and the node-build-script four-phase packaging audit is added. Documentation uses `documentation/standard.md` with its runtime deviation switch.

## Validations rationale

`[type-check, lint, test, release-free, release-pro, plugin-check]`, each confirmed in `commands.json`. The two TypeScript test files make type-check and test apply, and lint applies to the `.mjs` scripts. `release-free` runs both channels end to end, and `plugin-check` judges the new default, the `wporg` build. `release-pro` was added at authoring. `scripts/check-package-pro.mjs`, `scripts/package-pro.mjs` and `scripts/pro-test-build.mjs` import the changed modules, so Pro's ZIP sha256 must not move.

## Prompt design choices

The prompt is optimised for one exported source of channel truth, `channelRules(channel)`. Without it, the header line, the excluded prefix and the pattern list would each be implemented twice. The updater patterns come from the installed `Plugin_Updater_Check.php`, read at authoring, with their line ranges and case flags. The plan's `auto_update_plugin\b` is not what the installed file says, and the prompt names that. Two parity proofs make the change auditable. First, the `wporg` ZIP must be byte-identical to the pre-edit `release:free` ZIP, because no updater exists yet and the channel drops nothing. Second, the `github` and `wporg` ZIPs must differ in exactly the main file by exactly the inserted line. A consumer enumeration, independent of the prompt's list, dispositions every reader of the old `build/section-editor-kit` path. Scripts and `commands.json` are edited here and `operations/` goes to psl-3-4. The legacy outputs are deleted, so a missed reader fails loudly. The evaluator adds a Plugin Check planted control: an `Update URI` in a scratch `wporg` copy must yield `plugin_updater_detected`. It then reads every pass for the Phase 2 A3 watch points. Context delivery is Mode B: an empty `context[]` and an annotated runtime-read list with live line anchors read at HEAD `64fcd909`.

One departure from the plan is recorded in the manifest. The `github` channel's required updater path is a data entry (`requiredPaths`) left empty here, and psl-3-4 turns it on. The plan put the rule's live pass in psl-3-3, which would have left `release:free` red at the end of this task.

## Concerns and risks

This is the widest task in the phase: two scripts, two test files and five consumers, plus an 11-row mutation table, so an opus generator is used. `inspectPackage`'s behaviour without a channel is left to the generator, with a fail-closed requirement. The F0 cross-check relies on psl-2-review's recorded sha (`0b9781b8…`) rather than a rebuild from reverted scripts, because `git stash` is never used in this repo. The evaluator confirms no shipped input changed since. The exact `headerLine` padding is decided by the generator against the live docblock.

## Revisions after review

Round 1 (`task-creation-review-1.md`; the maker said fix all, until the recommendation is APPROVE): H1 the Pro import list corrected; H2 Plugin Check judged by the gate's counts and the ungated baseline (477/3 known ERRORs); H4 the legacy-path sweep corrected for fixed-string semantics; M7 two more readers edited here (the Makefile help text, `release-mirror/README.md:7`) and routed dispositions for diagrams, the template example and historical lines; L2 F0 pathspec widened; L6 pure-API mutation runs; L9 P0 cross-check.

Round 2 (`task-creation-review-2.md`; fix all): R2-M1 and R2-M2 the consumer table gained dispositions for the `commands.json` validation values (edited here), script-name-only comments, template prose and a test's own fixture layout; L9 Pro's full input list for the P0 staleness check; R2-L6 per-file presence checks; R2-L9 one anchored legacy-path regex.

Round 3 (`task-creation-review-3.md`; fix all): R3-M1 the two npm entry points stay channel-free; R3-M2 the presence check accepts a `join`-built path; R3-L1 three template lines reclassified as names-the-script-only.

Round 4 (`task-creation-review-4.md`, delta): every round-3 item resolved; no High or Medium open in any Phase 3 task; recommendation APPROVE under the stop rule. R4-L1 is carried as a reviewer note at the end of the generator prompt.

Review rounds: see `task-creation-review-<n>.md` in this folder.
