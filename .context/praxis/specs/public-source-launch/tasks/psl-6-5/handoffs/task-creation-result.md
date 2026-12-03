# Task Creation Result: psl-6-5

## Task overview

psl-6-5 re-exports the public source snapshot at the spec's closure, so that `worldofth/section-editor-kit-source` carries this spec's Phase 1 to 6 records (spec D15; plan P7). The new commit sits on top of the first snapshot, `b0365395`. The generator rehearses the whole re-export against a scratch clone of the published repo and explains every changed path by the commit that made it. The evaluator re-runs the rehearsal and must reproduce its values. The maker then runs `operations/publish-source.md` Blocks A to F at an execute/abort gate; Block E, the push, is irreversible. A read-only verifier checks the published result from outside. The documentation step marks the chapter `proven` with its corrections.

## Template catalogue patterns referenced

The base is `templates/base/irreversible-operation-pipeline.yaml`. Its rule (a) self-including-snapshot case (added at psl-4-review) and rule (d) repeat-release bullet (added at psl-3-review) are applied for the first time to a source snapshot. The generator template is `generator/node-build-script.md`, for its "Export / Snapshot Extraction Shape" and its "New paths need a baseline" rule from psl-4-review H1; no script is written. The evaluator and verify steps adapt `evaluator/prompt.md`. The execute shape and record come from psl-4-4. Documentation is `documentation/standard.md`.

## Validations rationale

`[export-source, check-prefix]`. `export-source` is the plan's: the dry run with every gate. `check-prefix` is added because the documentation step edits `operations/publish-source.md`, which the sweep reads (psl-3-review Rec 4). Both commands are confirmed in `commands.json`.

## Prompt design choices

**Rehearsal target.** The rehearsal clones the public repo, never the maker's working copy, which stays read-only to every agent. It therefore records why its target-setup branch differs from the real run's.

**Self-including snapshot.** The values hold only at `e_head`, and nothing is committed before Block D. Every difference from the first snapshot is explained commit by commit, as psl-4-review Section 3 Rec 3 asked.

**C1 guard.** By the maker's decision at task creation (2026-12-02), the `[psl-4-review → psl-6-5]` guard compares sets of file paths. Any file in the new snapshot that holds a webmail-shaped address the published list lacks stops the run until the maker has read it. The guard reports paths and matching-line counts only (new and risen files), so no prompt reads or writes the maker's address. For the same reason, the verifier's shape sweep of the clone drops the webmail pattern: the 9 accepted records would hit it every time.

**Failure handling.** A reproducibility failure is handled as the plan says: a download error gets one recorded retry, because psl-4-3 hit HTTP 618 once; a `dist/` difference stops the run for the maker.

**Chapter status.** Block C's clone-of-the-published-repo branch has never run. `operations/README.md`'s general rule would keep C listed, while its psl-4-4 clause and the `[psl-4-4 → psl-6-5]` note say to clear it. After round 1 (H5, M3), the execute gate asks the maker (`c_unrun_decision: keep C | clear C`), and the documentation step follows the answer; the chapter becomes `proven` either way.

**Round-1 fixes (task-creation-review-1.md).** The drift diff maps the old script's Steps 2 to 5 to Blocks C and D and lists Block B's added-path listing as new (H4). The verifier creates `$T/parent` before extracting into it (H6). A blocked stop's committed `execute-result` is allowed in the snapshot (M2). The webmail guard prints paths and line counts only, and adds files whose count rose (L13). `wc_written = added + modified` is a hard assertion (L10). The free-build input list now includes `packages/`, `tsconfig*.json`, `.ignore` and `.gitignore` (L1). Two smaller fixes: `git show <head>:` (L11) and a webmail control line (L5).

**Facts probed at authoring (2026-12-02):**
- psl-4-4's execute record reads `head: 4b7104c3…`, `source_wc: /data/projects/section-editor-kit-source` and `e_remote_main: b0365395…`, and its verify record reads `published_tree: a1efd763…`.
- The working copy is at `b0365395` and clean.
- The manifest compares against free 1.0.1 (`asset_sha256 5c5346f7…`).
- No free build input changed after psl-4-2c's `0755e0de`, so `dist_equal` is expected to hold. That expectation is UNVERIFIABLE until the run, and the stop rule covers it.
- `reviews/phase-*-review.md` are tracked.
- The README's dangling-link sentence is dated "At the first snapshot", so it stays true.
- The three identity keys exist at `gl-6-1` runbook-result lines 4 and 5 and `gl-7-2` execute-result line 12.

## Concerns and risks

**Moving input head.** The snapshot moves with every record commit, so a `blocked` stop forces a re-rehearsal. The prompts say so at each step.

**`wc_written`'s meaning.** `syncWorkingCopy` writes a file when it is absent, its bytes differ or its mode differs, so `wc_written` equals added plus modified. The round-1 review read the code; the rehearsal asserts it, and the evaluator re-reads the code.

**Push permission.** Per-command approval may be needed for the push in auto mode (rule (i)). The maker runs it either way.

## Review rounds

Round 1: `handoffs/task-creation-review-1.md` (a full review over the phase, 101 facts; REQUEST_CHANGES, 7 High, 6 Medium, 15 Low). The maker asked to keep fixing until APPROVE (2026-12-02); every finding naming this task was fixed, and the manifest's last customisation line lists them. Later rounds are saved beside it.

Round 2: `handoffs/task-creation-review-2.md` (delta re-review; REQUEST_CHANGES, 3 High from regressed round-1 fixes, 0 Medium, 5 Low). Fixed for round 3: R2-H1 the DNS-over-HTTPS answer is split one record per line (jq, else node) before any count or print, in psl-6-2 and psl-6-3 runbook and verify and the psl-6-review shell facts; R2-H2 the evaluator's rehearse-publish.sh path from the repo root; R2-H3 the psl-6-5 task-folder sweep carries all six patterns; R2-L1 to R2-L5 (the written-check template and manifest, stale drift and domain wording, a verifier check and a stop value for c_unrun_decision, a dot-safe address pattern, mkdir -p).

Round 3: `handoffs/task-creation-review-3.md` (delta re-review; REQUEST_CHANGES, 1 High, 0 Medium, 1 Low). Fixed for round 4: R3-H1 the DNS split writes `$tmp/<stem>.json` and `$tmp/<stem>.txt` with `<stem>` apex or dmarc, the same files the dig branch writes and the counts read; R3-L1 `$tmp` bound (psl-6-3 dns-before.sh gains `set -euo pipefail` and `tmp="$(mktemp -d)"`; the verify and review copies say to set `tmp` to the printed scratch path).

Round 4: `handoffs/task-creation-review-4.md` (delta re-review; APPROVE, 0 High, 0 Medium, 0 Low; 21 facts true). Its observation O2 (quoted TXT records) went into the psl-6-2 and psl-6-3 verify prompts as a reviewer note; O1 and O3 need no action.
