session_file: .context/praxis/specs/public-source-launch/progress/session-029.md
session_number: 29
format_followed: standard. The union of Deviations sections of generator-result-1.md and generator-result-2.md has no `D{n}` line (both read "None."), so the runtime switch to deviation.md did not trigger.
commit_message: |
  [psl-4-2b]: chore - Replace demo image gallery-03 with an Unsplash-linked photo

  gallery-03.jpg was Picsum id 1024, whose Picsum record links the
  photographer's own site and so gives no Unsplash licence page. The maker
  chose replacement at psl-4-2's decision item 2. It is now Picsum id 1059
  (Clark Street Mercantile, https://unsplash.com/photos/vC-GqGbakJo), a
  wood-planked workshop interior chosen from a shortlist of three. The
  plugin copy and the archive copy are byte-identical (sha256 8d3c0fa5...),
  800x600, and a refetch of the pinned URL is byte-identical to the
  committed file. Both manifest.yaml entries now name id 1059, and the
  importer's 'source' string for @@att:gallery-03 (DemoImporter.php:384)
  was updated to match, after the first iteration found it still carried
  the 1024 URL. The published free 1.0.1 ZIP still carries the old photo;
  the next free release carries the new one. test, check:prefix and
  make test pass.

  Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>
task_status_intent_received:
  status: passed
  failure_count: 0
  reason: ""
task_status_change:
  from: pending
  to: passed
phase_completed: null   # phase 4 still has psl-4-2, psl-4-3 and the review pending
deviations_recorded: []
diagram_updates: null   # diagrams array empty; step skipped
audit_summary: null

## Index read-back (Step 3)

```
574:  - id: psl-4-2b
578-    folder: tasks/psl-4-2b/
579-    status: passed
585-    failure_count: 0
586-    last_failure_reason:
589-    deviations: []
```
`rg -n '^next_task:' tasks/index.yaml` gives `4:next_task: psl-4-2`; `current_phase: 4` unchanged. psl-4-2 remains `status: pending` (line 617). psl-4-2a and psl-4-2c have both passed, so `next_task` is psl-4-2. `failure_count` stays 0: iteration 2 of the generator was an orchestrator boundary correction, not a counted evaluator iterate. The progress index now reads `total_sessions: 29`, `last_session: 29`, with the session-29 entry (type standard, `lessons_applied: [verify-framework-specifics-against-installed-source]`).

## Lessons applied

`verify-framework-specifics-against-installed-source`: generator iteration 1 checked the Picsum record, the Unsplash page and the importer's `'source'` handling against live endpoints and the installed source, which exposed the brief's false "importer needs no change" premise (`generator-result-1.md` step 4 and Coordination notes).

## Assumption Log audit (spec: public-source-launch, its own AVL)

`rg -n 'Assumption Validation Log' .context/praxis/specs/public-source-launch/spec.md` returned `88:### Assumption Validation Log`, so the step applies. No row flips: A6 and A2 flip at psl-4-2, and this task is an input to A6 (the only photo with no Unsplash record is replaced). `git diff -- spec.md` is empty.

## Coordination notes (Step 3d)

Inbound sweep: `rg -n '^COORDINATION-NOTE \([^)]*\): \[[^]]*→ psl-4-2b\]' .context/praxis/specs/public-source-launch/progress` gave 1 hit, `session-028.md:87` `[psl-4-2c → psl-4-2b]`, disposition `closed: session-028.md:87`, flipped in place to `(closed: psl-4-2b, from psl-4-2c)` with the evaluator's clean test gate (check 6, 137 files, 3611 tests, no errors) as evidence. `rg -n '^COORDINATION-NOTE \(closed: psl-4-2b' progress` gives 1 line. No open note was addressed to an already-passed task. `spec.md` holds no note tokens.

Emitted by this task (all in session-029.md, each a line-start token):

COORDINATION-NOTE (open): [psl-4-2b → psl-4-2] release-source/THIRD-PARTY.md line 26 — replace the `gallery-03.jpg` row with `| `gallery-03.jpg` | 1059 | Clark Street Mercantile | https://unsplash.com/photos/vC-GqGbakJo |`; decision item 2 is resolved for A6 (deferred: the file is psl-4-2's uncommitted work)

COORDINATION-NOTE (open): [psl-4-2b → psl-4-review] manifest.yaml, DemoImporter.php:384 — refetch determinism held for id 1059; importer string now agrees with the manifest; the Vitest flake is resolved by psl-4-2c; the review confirms and decides whether a recurring refetch gate is needed (Observation)

COORDINATION-NOTE (open): [psl-4-2b → psl-6-4 (follow-up.md)] the published free 1.0.1 ZIP still carries the old photo; the next free release carries the replacement; record it in follow-up.md (deferred: follow-up.md is psl-6-4's)

The generator's `For psl-4-review:` note was emitted as the second token. Its Vitest-flake half was resolved by psl-4-2c (session-028), so only the confirmation remains. Re-carried: 28 notes from `session-028.md` (29 open there, less the closed psl-4-2b note), each as its own token citing `newest token at session-028.md:L`, owners psl-4-2, psl-4-3, psl-4-review, psl-5-1 and psl-6-4.

Self-grep: `rg -c '^COORDINATION-NOTE \(open\)' progress/session-029.md` returns 31 = 3 emitted + 28 re-carried, equal to the intended set.

## For the orchestrator to show the maker

- Photo: `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/demo-content/images/gallery-03.jpg`. The evaluator noted small incidental text on a framed print ("WAR IS NOT A GAME") and illustrated figures, with no recognisable real person or brand. It is not a finding; it is recorded in session-029 for the maker's look at the photo.
- psl-4-2 stays `pending`; its pipeline resumes after this task. Carry to psl-4-2: the THIRD-PARTY.md row above.

## Commit message and staging list

Commit message: see `commit_message` above (subject `[psl-4-2b]: chore - Replace demo image gallery-03 with an Unsplash-linked photo`; type `chore` per the prompt). Co-Authored-By is left as the literal `{orchestrator will substitute}`.

Stage (confirmed against `git status --porcelain`):
- `site/web/app/plugins/section-editor-kit/demo-content/images/gallery-03.jpg`
- `site/web/app/plugins/section-editor-kit/demo-content/images/manifest.yaml`
- `.context/praxis/specs/archive/starterkit-themes/assets/demo-images/gallery-03.jpg`
- `.context/praxis/specs/archive/starterkit-themes/assets/demo-images/manifest.yaml`
- `site/web/app/plugins/section-editor-kit/includes/DemoImporter.php`
- `.context/praxis/specs/public-source-launch/tasks/index.yaml`
- `.context/praxis/specs/public-source-launch/progress/index.yaml`
- `.context/praxis/specs/public-source-launch/progress/session-029.md` (new)
- `.context/praxis/specs/public-source-launch/progress/session-028.md` (edited: the `[psl-4-2c → psl-4-2b]` token flipped to closed)
- `.context/praxis/specs/public-source-launch/tasks/psl-4-2b/` (the whole directory: handoffs including this file and `process-reflection-documentation.md`, plus the orchestrator's edits to `documentation/prompt.md`, `evaluator/prompt.md`, `generator/prompt.md` and `manifest.yaml`)

Excluded, with owner (all uncommitted work that must not be in this commit):
- `scripts/export-source.mjs`, `scripts/export-source.test.ts`, `scripts/export-source.manifest.yaml` — psl-4-2 (and its psl-4-1 base)
- `scripts/check-package-pro.mjs`, `scripts/check-package-pro.test.ts` — psl-4-2
- `scripts/check-prefix-sweep.mjs`, `scripts/check-prefix-sweep.test.ts` — psl-4-2
- `.context/praxis/config/commands.json` — psl-4-2
- `release-source/THIRD-PARTY.md` (untracked) — psl-4-2
- everything under `.context/praxis/specs/public-source-launch/tasks/psl-4-2/` (`handoffs/index.yaml`, `generator-result-1.md`, `process-reflection-generator.md`) — psl-4-2
