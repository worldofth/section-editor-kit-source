# Documentation: psl-4-2b — Replace demo image `gallery-03.jpg` with an Unsplash-linked Picsum photo

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` with the Read tool (not `cat` in a Bash call) before your first Bash call.**

You are the documentation step for task `psl-4-2b` in spec `public-source-launch`. Follow `.context/praxis/templates/documentation/standard.md` in full, including its opening runtime switch: read the Deviations section of every `handoffs/generator-result-*.md`, and if their union lists any `D{n}` line, follow `.context/praxis/templates/documentation/deviation.md` in full instead.

Spec path: `.context/praxis/specs/public-source-launch`. You do not modify source, run tests, or run state-changing git commands; read-only `git status` and `git diff` are expected. Read every file with the Read tool before editing it.

## Task specifics

- **Session.** The next number is `last_session + 1` from `progress/index.yaml`. Write the `.md` first, then register it.
- **Origin.** The maker approved inserting this task during psl-4-2's pipeline on 2026-12-01. It answers decision item 2 from psl-4-2's generator iteration 1 (gallery-03.jpg, Picsum 1024, has no Unsplash record). The maker chose option (b), replacement. Say so in the session. Also say that the published free 1.0.1 ZIP still carries the old photo and that the next free release carries the new one.
- **What to record.** Record the following:
  - the old and new Picsum ids, authors and Unsplash URL;
  - the shortlist and why the generator chose this photo;
  - both copies byte-identical;
  - the manifest diffs and the importer's `'source'` string (added at generator iteration 2 after the brief's "importer needs no change" proved wrong);
  - the refetch result;
  - the gates.
- **Lessons.** The task's `lessons` array is `[verify-framework-specifics-against-installed-source]`. Set `lessons_applied` with a one-line evidence pointer.
- **Status and index.** Set `psl-4-2b` to `passed` or `failed` per `overall_status`. **Do not change psl-4-2's status**: it stays `pending`, and its pipeline resumes after this task. On pass, set `next_task: psl-4-2` if psl-4-2a has passed, otherwise `psl-4-2a`. `current_phase` stays `4`.
- **AVL (Step 3a).** No row flips here, because A6 flips at psl-4-2. Record that this task is an input to A6.
- **Coordination notes (Step 3d).**
  - Run `rg -n 'COORDINATION-NOTE \((open|closed)' .context/praxis/specs/public-source-launch/progress .context/praxis/specs/public-source-launch/spec.md` and record each note's disposition as found.
  - Emit `[psl-4-2b → psl-4-2]` at the start of its line. Carry the generator's `THIRD-PARTY.md` row, and say that decision item 2 is resolved for A6.
  - Carry the generator's `For the maker:` path in the session, so the orchestrator can show it.
  - Emit a `For psl-4-review:` note if the generator raised one.
  - Re-carry every other open note addressed to a later task, citing its newest token.
  - Self-grep `rg -n '^COORDINATION-NOTE \(open\)' <your session file>` and record the count.
- **Diagrams (Step 4).** None.
- **Commit message.** `[psl-4-2b]: chore - Replace demo image gallery-03 with an Unsplash-linked photo`.
- **Staging list.** The working tree also holds psl-4-2's uncommitted work, which must NOT be in this commit.
  - **Stage:** the two `gallery-03.jpg` files, the two `manifest.yaml` files, `site/web/app/plugins/section-editor-kit/includes/DemoImporter.php`, the spec's `tasks/index.yaml`, the `progress/` files you wrote or edited, and the whole `tasks/psl-4-2b/` directory.
  - **Exclude:** `scripts/export-source*`, `scripts/check-package-pro*`, `scripts/check-prefix-sweep*`, `.context/praxis/config/commands.json`, `release-source/THIRD-PARTY.md`, and everything under `tasks/psl-4-2/`.
  - Confirm against `git status --porcelain`, and list every excluded path with its owner.
  - Leave `Co-Authored-By` as the literal `{orchestrator will substitute}`.

Do NOT run `git commit`, `git add`, `git stash`, `git rebase` or `git merge`. Your handoff carries the commit message and staging list, and the orchestrator commits.

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`, and write a process reflection to `handoffs/process-reflection-documentation.md`.
