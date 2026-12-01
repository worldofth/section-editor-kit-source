# Task Creation Result: psl-4-4

## Task overview

psl-4-4 publishes the first public source snapshot. The maker creates the empty public repo `worldofth/section-editor-kit-source` (`operations/accounts.md` Block J2) and follows `operations/publish-source.md` Blocks A to F: the dry run with every gate, the first-run working copy, the publish-mode export and the signed commit, the irreversible push (Block E), and a read-only check. It is composed on `templates/base/irreversible-operation-pipeline.yaml`:

- the generator prepares and rehearses;
- the evaluator re-runs;
- an `execute` gate runs the chapters with the maker;
- a read-only verifier checks the public repo and a fresh clone;
- documentation flips A5, applies chapter corrections and adds the source-export branch to `release-pipeline.md`.

## Template catalogue patterns referenced

The base carries rules (a) to (j); `index.yaml` names only the runbook, the irreversible block and the comparisons. The worked provenance is psl-3-6, the free 1.0.1 release (its rehearsal script, execute and verify prompts), and go-live gl-7-2 (the first push to an empty public repo).

The generator follows `node-build-script.md` for the commands it runs, because it writes no code and no chapter text: the maker moved J2 to psl-4-3. The evaluator and verifier adapt `evaluator/prompt.md`. Documentation is `documentation/standard.md` with Step 3f.

## Validations rationale

`[export-source]` (plan): the dry run with every gate. Everything else is the rehearsal's reproduced values, the execute comparisons and the verifier's served-bytes checks.

## Prompt design choices

**Rehearsal values.** They are identity-independent (lesson `rehearse-by-identity-independent-values`): the export's file count, tree hash and git tree id, tracked and executable counts, `dist_equal`, and the privacy and dangling totals. The real commit's `HEAD^{tree}` must equal the rehearsal's tree id whatever the maker's identity and signature.

**Snapshot sensitivity.** One property drove three rules. The snapshot includes this spec's tracked records, so any monorepo commit changes it. Therefore:

- the values hold only for the evaluator's `e_head`;
- the handoffs are not committed before Block D;
- a `blocked` record commit forces a re-rehearsal on resume.

**Rule (d) mapping.** It is explicit: two-artefact parity and the repeat-release checks do not apply to a first push of one artefact, and psl-6-5's re-export will need them.

**The verifier.** It re-runs the export's own privacy scan in process over the public clone, and writes the `a5_privacy` evidence. The documentation step flips A5, expected `Refined`, naming the scan's two limits: values nobody listed, and text in pixels.

**Chapter status.** `publish-source.md` stays `unproven` after this run, because psl-6-5's title owns marking it proven once the re-export branch runs.

## Concerns and risks

- **Announce before dispatch** (rule (i)): an execute/abort gate is coming, and Block E (the push) is irreversible and run by the maker. Creating the repo makes an empty public repo, which is deletable.
- **A privacy hit at Block B** stops the run with nothing pushed.
- **A defect after the push** is fixed only by a new snapshot commit, never a force-push.

## Revisions after review

Round 1 (`task-creation-review-1.md`; fix all until APPROVE): H6 key-presence reads use `cut -d: -f1,2`; H10 this task's tracked `handoffs/index.yaml` is expected modified (a warning, never staged before Block D; the publish mode refuses only staged bytes); M3 the verifier re-scans the public clone with `--privacy-scan`; L8 absolute chapter paths in the dispatched steps.

Round 2 (`task-creation-review-2.md`; fix all until APPROVE): R2-L7 the expected dry-run warning is named as psl-4-1 defines it.

Round 3 (`task-creation-review-3.md`, delta): recommendation APPROVE; no finding against this task.

Review rounds: see `task-creation-review-<n>.md` in this folder.
