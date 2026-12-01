# Task Creation Result: psl-3-6

## Task overview

psl-3-6 releases free 1.0.1 on the public mirror `worldofth/section-editor-kit` with two assets, `section-editor-kit.zip` (the `github` build) and `update.json`. It is the spec's first irreversible public artefact. It is composed on `templates/base/irreversible-operation-pipeline.yaml`: the generator prepares and rehearses, the evaluator re-runs, an `execute` gate has the maker run `operations/release-free.md` Blocks A to P (K, M and O irreversible), a read-only verifier checks the published release and an installed GitHub-channel copy, and documentation flips A4 and A7.

## Template catalogue patterns referenced

The pipeline base carries rules (a) to (j); `index.yaml` names only the gate, the runbook and the rehearsal values. The worked provenance is go-live gl-7-2, the base's second use and the 1.0.0 release on the same mirror. Its prompts were adapted for a repeat release on an existing target: Block H takes the existing-working-copy branch, Block D runs because Pro changed since 1.0.0, the rehearsal clones the public mirror rather than starting empty, and the assembler is expected to remove 1.0.0's hashed files. The generator template is `node-build-script.md`, applied to the scripts the rehearsal runs, since this task writes no code. The evaluator and verifier adapt `evaluator/prompt.md`. Documentation is `documentation/standard.md` with Step 3f.

## Validations rationale

`[release-free]` (plan). The release build is the only mechanical gate. Everything else is the rehearsal's reproduced values, the execute comparisons and the verifier's served-bytes checks.

## Prompt design choices

The rehearsal values are identity-independent (lesson `rehearse-by-identity-independent-values`): three sha256s (both ZIPs and `update.json`, which psl-3-4 made deterministic), the assembler's files, tree hash and removed count, the git tree id, the executable count, Block I's mirror count, and the change counts. The evaluator's header lines are the gate's reference. The comparisons run after Blocks F, I and J, all before K. They include the working copy's start tree, so a push to the mirror since 1.0.0 is caught. Two-artefact content parity (rule (d)) is Block I's `diff` against the unzipped asset. Block D's Tier A candidates are previewed read-only, and the generator checks the chapter's Pro dist path after the split, because the candidate review is a maker decision at the gate. The generator never edits a script or a chapter: a needed fix becomes an inserted sibling task. The verifier carries the spec's live acceptance check. In the disposable sandbox, WordPress installs the latest URL itself, `wp_update_plugins()` files SEK under `no_update 1.0.1`, `plugins_api` returns the 1.0.1 object, and agent-browser opens "View details" as a throwaway admin whose run-time password is never printed. Every downloaded body goes to a file first (lesson `pipefail-early-exit-reader`).

## Concerns and risks

The gate must be announced before dispatch (rule (i)). Blocks K, M and O are irreversible and run by the maker, and pushing and publishing blocks may need per-command approval in auto mode. The sandbox's Freemius egress check can block the verifier's live install. The prompt gives a fallback from the local ZIP when its sha256 still matches, and routes a Docker outage as an `iterate` to the execute step, not a release defect. A defect found after Block O can only be fixed by a 1.0.2.

## Revisions after review

Round 1 (`task-creation-review-1.md`; the maker said fix all): H8 Block H's existing-copy path and the sandbox login path; M5 the later-release mirror-files count; M6 the clone's start tree as a fixed rehearsal line; M9 Block D's missing `pro` pathspec as a chapter correction; L3 a lesson added; L4 parents printed; L5 the password on stdin.

Round 2 (`task-creation-review-2.md`; fix all): R2-L1 the three Block D counts; R2-L2 the mirror-files cross-check placed outside the clone and tied to the assembler's `removed:`.

Round 3 (`task-creation-review-3.md`; fix all): R3-L3 generator carry-forwards are tokenised.

Round 4 (`task-creation-review-4.md`, delta): every round-3 item resolved; no High or Medium open in any Phase 3 task; recommendation APPROVE under the stop rule.

Review rounds: see `task-creation-review-<n>.md` in this folder.
