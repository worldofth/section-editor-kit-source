session_file: .context/praxis/specs/public-source-launch/progress/session-030.md
session_number: 30
format_followed: "documentation/deviation.md (via the standard.md runtime switch). The union of every generator-result-*.md Deviations section holds D{n} lines (iteration 1 D1 to D3, iteration 2 D1 to D3, iteration 3 D1 and D2), so the mechanical rule sent this step to deviation.md."

commit_message: |
  [psl-4-2]: feat - Gate the source export on privacy, ignore parity and reproducibility; flip A2 and A6

  Adds three release gates and a publish mode to scripts/export-source.mjs.
  The privacy scan reads its values in process only (EXPORT_PRIVACY_VALUES and
  FREEMIUS_PRO_SECRET_KEY from the root .env, eight classified keys from
  site/.env) and searches every staged byte, path name and archive entry name
  in seven forms, opening ZIP entries, PNG text chunks, WOFF2 streams and gzip
  in memory. Ignore-rule parity commits the stage in place and checks 26 probes
  against the monorepo's own verdicts. The reproducibility gate rebuilds the
  free dist/ from a fresh clone of the staged snapshot and byte-compares it
  with the published 1.0.1 github asset, checked by sha256 first: dist_files
  36, dist_equal yes. Publish mode refuses staged bytes and untracked derived
  sources, warns on working-tree-only changes, and syncs the gated stage into
  a source working copy. A read-only --privacy-scan <dir> mode re-scans a
  public clone. release-source joins the prefix sweep's domain roots.

  The asset-licence audit covers 11 classes with no reclassification and is
  written to release-source/THIRD-PARTY.md, exported as THIRD-PARTY.md through
  the new third-party transform. A2 is Confirmed (free dist/ only; no ZIP-level
  or update.json equality is claimed at HEAD) and A6 is Refined. The generator
  stopped twice for maker decisions (privacy values, DB_HOST and DB_PASSWORD
  classification), and the two uncounted deviations are diagnostic runs
  superseded by the real run and an in-memory read of the reference dist/.
  Inserted siblings psl-4-2a, psl-4-2b and psl-4-2c landed separately.

  Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>

staging_list:
  note: "Monorepo only (no nested repo touched). Every path `git status --porcelain` printed at the end of this step, plus the whole task handoffs directory; no build/ or test-results/ path appears in the status. Sessions 006, 007 and 012 to 029 are modified because every open copy of a note addressed to psl-4-2 was flipped in place at its source."
  paths:
    - scripts/export-source.mjs
    - scripts/export-source.test.ts
    - scripts/export-source.manifest.yaml
    - scripts/check-package-pro.mjs
    - scripts/check-package-pro.test.ts
    - scripts/check-prefix-sweep.mjs
    - scripts/check-prefix-sweep.test.ts
    - release-source/THIRD-PARTY.md
    - .context/praxis/config/commands.json
    - .context/praxis/specs/public-source-launch/spec.md
    - .context/praxis/specs/public-source-launch/tasks/index.yaml
    - .context/praxis/specs/public-source-launch/progress/index.yaml
    - .context/praxis/specs/public-source-launch/progress/session-030.md
    - .context/praxis/specs/public-source-launch/progress/session-006.md
    - .context/praxis/specs/public-source-launch/progress/session-007.md
    - .context/praxis/specs/public-source-launch/progress/session-012.md
    - .context/praxis/specs/public-source-launch/progress/session-013.md
    - .context/praxis/specs/public-source-launch/progress/session-014.md
    - .context/praxis/specs/public-source-launch/progress/session-015.md
    - .context/praxis/specs/public-source-launch/progress/session-016.md
    - .context/praxis/specs/public-source-launch/progress/session-017.md
    - .context/praxis/specs/public-source-launch/progress/session-018.md
    - .context/praxis/specs/public-source-launch/progress/session-019.md
    - .context/praxis/specs/public-source-launch/progress/session-020.md
    - .context/praxis/specs/public-source-launch/progress/session-021.md
    - .context/praxis/specs/public-source-launch/progress/session-022.md
    - .context/praxis/specs/public-source-launch/progress/session-023.md
    - .context/praxis/specs/public-source-launch/progress/session-024.md
    - .context/praxis/specs/public-source-launch/progress/session-025.md
    - .context/praxis/specs/public-source-launch/progress/session-026.md
    - .context/praxis/specs/public-source-launch/progress/session-027.md
    - .context/praxis/specs/public-source-launch/progress/session-028.md
    - .context/praxis/specs/public-source-launch/progress/session-029.md
    - .context/praxis/specs/public-source-launch/tasks/psl-4-2/handoffs/   # the whole directory, including documentation-result-1.md and process-reflection-documentation.md
  reconciliation: "`git status --porcelain` printed 40 lines before this handoff and the reflection were written (10 modified tracked files outside progress, 22 modified session files plus spec/index files, session-030.md, release-source/THIRD-PARTY.md and the task's handoff files); every one is covered above."

task_status_intent_received:
  status: passed
  failure_count: 0
  reason: ""

task_status_change:
  from: pending
  to: passed

phase_completed: null   # psl-4-3, psl-4-4 and psl-4-review remain in phase 4

next_task: psl-4-3
current_phase: 4

tasks_index_read_back: |
  rg -n -A16 'id: psl-4-2$' tasks/index.yaml  (tasks/index.yaml:612-628)
    612:  - id: psl-4-2
    617:    status: passed
    623:    failure_count: 0
    624:    last_failure_reason:
    625:    diagrams: []
    627:    deviations:   (two entries follow, lines 628 onward)
  rg -n '^next_task:' tasks/index.yaml
    4:next_task: psl-4-3
  progress/index.yaml: total_sessions 30, last_session 30, entry 30 type deviation, status passed.
  meta.deviation_tracking: current_count 12 (unchanged, n = 0), sanctioned_count 8 (unchanged, p = 0), tasks_with_deviations re-derived with the python3 yaml command and written: ..., psl-4-1, psl-4-2c, psl-4-2.
  `rg '^\s*deviations: \[\]' tasks/index.yaml` does not list psl-4-2 (28 other tasks match).

deviations_recorded:
  - type: implementation_approach
    description: "D1 (generator iteration 3, superseding iteration 1 D2 and iteration 2 D2): after each prescribed decision: needed stop the generator ran diagnostic gates (privacy-off runs of gates 2 to 4 through the gates test seam, a scratch-manifest privacy run, an in-memory readPrivacySources probe, the Step 5b suites on a diagnostic clone) so every open item reached the maker at once; iteration 3 superseded them all with real runs. pre_approved: false, budget_counted: false."
  - type: implementation_approach
    description: "D2 (generator iteration 3, the same item as iteration 1 D3 and iteration 2 D3): the reference asset's dist/ is read in memory from the sha-verified ZIP by the script's own ZIP reader instead of unzipped into a scratch directory; same file set and bytes compared; the evaluator's own unzip and diff -rq agrees. pre_approved: false, budget_counted: false."

deviation_final_dispositions:
  - "iteration 1 D1 (EXPORT_PRIVACY_VALUES absent, stop): resolved by the maker (key added); not a deviation; no entry"
  - "iteration 1 D2 (diagnostic runs): superseded; recorded as entry D1"
  - "iteration 1 D3 (reference read in memory): recorded as entry D2"
  - "iteration 2 D1 (DB_HOST unclassified, stop): resolved by the maker (DB_HOST and DB_PASSWORD to not_scanned); not a deviation; no entry"
  - "iteration 2 D2 (diagnostics, going further): superseded; recorded as entry D1"
  - "iteration 2 D3 (reference read in memory, unchanged): recorded as entry D2"
  - "iteration 3 D1: entry D1"
  - "iteration 3 D2: entry D2"
  per_deviation_walk: "8 of 8 D-lines accounted for; 2 task-level entries filled with description, pre_approved and budget_counted (Y); 2 resolved stops carry no entry by generator-result-3's own statement."

diagram_updates: null   # the task's diagrams array is empty; no diagram changed; the source-export branch of architecture/release-pipeline.md is psl-4-4's

assumption_log_audit:
  spec: public-source-launch (its own AVL, spec.md; `rg -n 'Assumption Validation Log' spec.md` finds `### Assumption Validation Log`)
  A2: "Confirmed (already written by the generator in iteration 3); terminal; Validation Method cites the real gate run and every key line was reproduced by the evaluator (own download, strip, diff -rq exit 0 over 36 files, negative control); Outcome states the scope: dist/ only, the github ZIP at HEAD differs by the unreleased psl-3-review M1 fix and psl-4-2b's photo swap, update.json not compared, no wporg comparison."
  A6: "Refined (written in iteration 2, re-confirmed in iteration 3); terminal; the evaluator re-enumerated the stage classes and the licence table agrees; Outcome states the limits."
  A5: "left Pending for psl-4-4; the privacy scan's stated limit (text rendered into image pixels, encodings not built, magic-less compressed streams, ZIP bytes outside central-directory entries, every site/.env key under not_scanned including DB_HOST and DB_PASSWORD) is carried to A5's Outcome by the [psl-4-2 → psl-4-4] token."
  A1_A3_A4_A7_A8: "not this task's rows; left as found"
  diff_check: "`git diff -U0 -- .context/praxis/specs/public-source-launch/spec.md` shows two hunks, `@@ -93 +93 @@` (A2 Pending to Confirmed) and `@@ -97 +97 @@` (A6 Pending to Refined); both quoted in session-030.md under `### Assumption Validation Log audit`. This step performed no further spec.md edit."

coordination_notes:
  inbound_sweep: "`rg -n '^COORDINATION-NOTE \\([^)]*\\): \\[[^]]*→ psl-4-2\\]' .context/praxis/specs/public-source-launch/progress` before flipping: 85 copies across sessions 006, 007, 012 to 029 (13 distinct notes); `spec.md` had none. Dispositions: 65 copies closed `(closed: psl-4-2)` with the body unchanged and a closure clause appended; 20 copies of [psl-1-6 → psl-4-2] flipped to `(closed: psl-4-2; re-addressed to psl-4-3)`. After flipping, the state-prefix count `rg -c '^COORDINATION-NOTE \\(closed: psl-4-2(\\)|;)' progress` totals 85, and the anchored open sweep over progress and spec.md exits 1 with no hit."
  closed_with_per_row_evidence:
    - "[psl-4-2b → psl-4-2]: release-source/THIRD-PARTY.md:26 reads the gallery-03 / 1059 / Clark Street Mercantile / vC-GqGbakJo row; kept true"
    - "[psl-4-2c → psl-4-2]: real gate at 72fc9c98 (includes 0755e0de): dist_equal yes, 36 of 36, sha equals manifest; evaluator reproduced; kept true"
    - "[psl-4-2a → psl-4-2]: release-source/THIRD-PARTY.md:49 (row) and :53 (statement) carry agent-browser 0.9.1 Apache-2.0; bare See THIRD-PARTY.md resolves at the export root via transform third-party once committed"
    - "[psl-4-1 → psl-4-2] DOMAIN_ROOTS: scripts/check-prefix-sweep.mjs:117 and :150 hold release-source; kept-clone skip line names it"
    - "[psl-4-1 → psl-4-2] section shapes: scripts/export-source.mjs:882 validatePrivacySection, :1423 validateReproducibilitySection, channelRules at :1428"
    - "[psl-4-1 → psl-4-2] publish mode: scripts/export-source.mjs:1747 refuses derived sources not in the index; staged bytes refused; working-tree-only changes a WARNING (real run plus nine tests)"
    - "[psl-4-1 → psl-4-2] stage API: exportSource at scripts/export-source.mjs:1697 reused; gates inside the try before the finally"
    - "[psl-4-1a → psl-4-2]: plain npm ci exit 0 in the real run's clone"
    - "[psl-3-6 → psl-4-2]: manifest carries tag 1.0.1 and sha256 5c5346f7..a61842, checked before any read (equals manifest: yes)"
    - "[psl-3-review → psl-4-2]: dist/ only compared; header, manifest comment and A2 state no ZIP-level or update.json equality at HEAD; the note's wporg-unchanged clause is stale after psl-4-2b"
    - "[psl-3-4 → psl-4-2]: update.json not compared (comparable at f3e071fb only); recorded in header and A2"
    - "[psl-3-1, re-carried → psl-4-2]: channel validated through channelRules (export-source.mjs:1428); github compared against its own release; wporg has no published release, none claimed"
  re_addressed: "[psl-1-6, re-carried → psl-4-2] (spot-check-free on a free-only stack) flipped on every copy and re-emitted as [psl-1-6, re-addressed → psl-4-3], citing session-029.md:101 and the original session-006.md:111."
  tokens_emitted_new_in_session_030: 14
  new_tokens:
    - "[psl-1-6, re-addressed → psl-4-3] spot-check-free (also the fourth For psl-4-3: line)"
    - "[psl-4-2 → psl-4-3] x3: THIRD-PARTY.md link; kept-clone usage; Block F re-scan"
    - "[psl-4-2 → psl-4-4] x3: rehearsal values; publish-mode CLI; A5 limit list (with the evaluator's dev-password note)"
    - "[psl-4-2 → psl-4-review] x7: test seam gates; seven scan forms; fail-closed first failure; DB_PASSWORD not_scanned and the wp-setup.sh:64 literal; starter themes and kit ZIP carry no MIT text; manifest key_source stale (lines 378-393); header base64url wording"
  recarried_from_session_029: "18 notes addressed to later owners (psl-4-2b → psl-4-review, psl-4-2b → psl-6-4, psl-4-2c → psl-4-review, psl-4-2a → psl-4-review, psl-4-1 → psl-4-3, psl-4-1 → psl-4-review x2, psl-4-1a → psl-4-3, psl-4-1a → psl-4-review x2, psl-3-3 → psl-5-1, psl-1-review → psl-5-1, psl-2-3, 2-5, 2-7 → psl-5-1, psl-3-review → psl-6-4 x3), each reproduced verbatim with `newest token at session-029.md:<line>` appended."
  self_grep: "`rg -n '^COORDINATION-NOTE \\(open\\)' progress/session-030.md` returns 32 lines = 14 new + 18 re-carried; matches the carried set."
  evaluator_findings_carried: "the stale key_source (manifest lines 378-393), the conservative base64url wording and the dev database password fallback literal at scripts/worktrees/wp-setup.sh:64 (already public through Makefile and docker/free-site/docker-compose.yml) are psl-4-review tokens; the third evaluator Info (sourceMappingURL line stripped on the build side, by design, matches package-free) needs no token."

lessons_applied:
  - "secret-value-checks-run-in-process: readEnvValue reads in memory; no .env read in a shell; handoffs carry key names and counts; the second item's removal confirmed from the script's own privacy: line"
  - "nested-repo-extraction-inheritance-breaks: 26 ignore probes (28 by the evaluator) with negative controls, monorepo run-time verdicts, ls-files -ci and !!; kept-clone suites green with one logged release-source skip"
  - "build-input-set-is-what-the-toolchain-reads: input set enumerated in the header and generator handoff; dist_equal yes from a clone lacking every excluded path"
  - "one-mutant-per-asserted-attribute: one it per gate attribute; 37 generator mutants and 14 of 14 evaluator rows, each failing its named test"
  - "flip-avl-row-at-validating-phase-not-closure: A2 Confirmed and A6 Refined at this phase; A5 left for psl-4-4"
  - "test-failures-never-out-of-scope (additional): the flaky Yoast bridge test was fixed through psl-4-2c; suite 3611 of 3611"

evidence_summary:
  gates: "type-check 0, lint 0, test 3611/3611 (137 files), check:prefix 0 (1038 files, 0 hits), export-source dry run 0 twice with identical key lines"
  dry_run: "files 18423; tree 4653e0e6d34be07cc1f2109b32fd2930bba8ec49f8361f1a71262203ba05970f; git_tree dc8f1011a49212d910a9cc3d071d811b4ca563ed; tracked 18423; executables 10; ten privacy sources, each 0 hits (EXPORT_PRIVACY_VALUES#1, FREEMIUS_PRO_SECRET_KEY, AUTH_KEY, SECURE_AUTH_KEY, LOGGED_IN_KEY, NONCE_KEY, AUTH_SALT, SECURE_AUTH_SALT, LOGGED_IN_SALT, NONCE_SALT); inflated: zip entries 185, png text chunks 0, woff2 streams 3, gzip 0; ignore_parity probes 26 all as expected; reference_zip_sha256 5c5346f7fb5a8b197c2e03c1043d90f51729fe155d8a60c2e749b4a8f4a61842 equals manifest; dist_files 36; dist_equal yes"
  evaluator_independent: "own download (sha equal), own strip, diff -rq exit 0 over 36 files each side, negative control reports the mutated path; 28 ignore probes as expected; 14 of 14 mutation rows plus 12 supplementary probes; kept-clone suites 134 files, 3356 passed and 2 skipped, check:prefix exit 0 with the release-source skip line"
  licence_audit: "11 classes, no reclassification; THIRD-PARTY.md 0 prefix-sweep hits"

process_reflection: .context/praxis/specs/public-source-launch/tasks/psl-4-2/handoffs/process-reflection-documentation.md
