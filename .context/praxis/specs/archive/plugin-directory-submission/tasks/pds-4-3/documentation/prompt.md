# Documentation: pds-4-3 — wp.org assets and the docs confirmation-screen shot

You are the documentation step for task `pds-4-3` in spec `plugin-directory-submission`, the last implementation task of Phase 4 (readme + directory assets). Follow `.context/praxis/templates/documentation/deviation.md` in full. This prompt adds the task-specific notes.

Spec path: `.context/praxis/specs/plugin-directory-submission`. You do not modify source code, docs pages, images or the manifest, run tests, or run any state-changing git command. The orchestrator owns both commits (monorepo and nested `docs-site/`). Read each file with the Read tool before editing it.

## What happened (for grounding)

pds-4-3 created the repo-root `wporg-assets/` directory: hand-authored SVG sources for an icon and a banner built on the existing `SEK` wordmark (Bitter 600, as in the marketing site header), bundled Bitter and Manrope fonts copied from the marketing site, and `scripts/build-wporg-assets.mjs`. The script rasterises the icon (128 and 256 px) and banner (772×250 and 1544×500) with sharp, and has a `--check` freshness mode (`npm run check:wporg-assets`). The task captured `screenshot-N.png` files on the free site after a throwaway demo install, matching the readme captions, and restored the site to `STATE-IDENTICAL`. In the nested `docs-site/` repo, it added a confirmation-screen capture, its `manifest.yaml` record, and the embed on `getting-started/demo-sections.mdx`. The maker then decided at the in-pipeline gate (`handoffs/visual-approval-result-*.md`): normally `approve`; see the abort branch below for `abort`.

Three maker decisions were taken at task creation (2026-10-06). Record them in the session as decisions, not deviations: the mark is the existing wordmark (no new logo); no `icon.svg` is shipped; and a `--check` mode was added.

Ground the session in `git status` / `git diff --stat` **and** `git -C docs-site status` / `git -C docs-site diff --stat`. Quote from the evaluator: the T1 hashes, the PNG dimensions, the screenshot reconcile table, the `STATE-IDENTICAL` evidence, and the four docs gate results. Quote the maker's gate decision verbatim, and for each `revise` round, what changed.

## If the maker aborted at the visual gate

Read the latest `handoffs/visual-approval-result-*.md` first. If its decision is `abort`, everything below that assumes approval changes:

- the session says the maker **aborted**, quotes the reason verbatim, and does not say the visuals were approved;
- Step 3 sets `status: failed`, `failure_count: 3` and `last_failure_reason` to the maker's reason;
- Step 3 also recomputes `next_task` with the template's priority order. Do **not** expect `pds-4-review`: it depends on pds-4-3, which is now `failed` and blocked, so it cannot be scheduled. Record whatever the template yields (likely none);
- Step 3b does **not** close `[pds-2.5-1 → pds-4-3]`, even if the evaluator's Phase D passed. Re-carry it as a line-start `COORDINATION-NOTE (open): [pds-2.5-1 → pds-4-3]` token naming the abort. Do not address any note to pds-4-review (it cannot run while pds-4-3 is failed);
- Step 5 makes **no** diagram change: the assets are not committed, so `release-pipeline.md` must not name `wporg-assets/`;
- Step 6 gives **no** feature commit. The rejected deliverables stay uncommitted: list every uncommitted path in both repos (`git status --porcelain`, `git -C docs-site status --porcelain`) under `## Uncommitted deliverables (maker abort)` in your handoff, and say that the orchestrator must stage only `.context/` (the session, the indexes and this task's handoffs) and must not stage `wporg-assets/`, the script, `package.json`, `package-lock.json`, `commands.json` or any docs-site file. Give one commit message for that bookkeeping commit, for example `[pds-4-3]: chore - Record maker abort at the visual-approval gate`, and no docs-site commit. Put a `## For the human` section at the top of your handoff: the maker's abort reason, the uncommitted paths, and the decision needed (re-author pds-4-3 with new direction, keep or discard the uncommitted files, or re-plan Phase 4). The orchestrator surfaces it to the human directly, because no review task can run while pds-4-3 is failed.

Otherwise (`approve`), follow the steps below as written.

## Step specifics

- **Steps 1–2**: if the generator reported deviations, use session `type: deviation`; if none, use `type: standard` and leave the task's `deviations` array empty. On a retry attempt, use `retry`. A `revise` round at the visual gate is not a retry, and an evaluator `not-ready` result (dispatched while a capture was pending) is not a failure: record both in the session body, and do not count either in `failure_count`. `lessons_applied` names whichever of `schema-generation-invariant`, `capture-evidence-verified-not-re-run-for-asset-gates`, `fixture-isolation-for-round-trip-tests`, `config-enablement`, `nested-repo-extraction-inheritance-breaks` and `handoff-runtime-read` were genuinely applied.
- **Step 3**: on pass with maker approval, set `pds-4-3` `status: passed`. On `abort` at the visual gate, set `status: failed`, `failure_count: 3` and `last_failure_reason` to the maker's reason. `current_phase` stays 4. Recompute `next_task` with the template's priority order: on approve, expect `pds-4-review`; on abort, follow the abort branch above (pds-4-review cannot be scheduled).
- **Step 3a (AVL)**: run `rg -n 'Assumption Validation Log' .context/praxis/specs/plugin-directory-submission/spec.md` and quote the result. No A1–A7 row is validated by the directory assets. A4 ("two sections are convincing") is already terminal; the screenshots are not new evidence for it. Record "no AVL row validated by this task" with that reason, and change no row.
- **Step 3b (coordination notes)**:
  - **Close `[pds-2.5-1 → pds-4-3]`** (the deferred docs screenshot) only if the evaluator's Phase D shows the capture, the manifest record and the embed all in place and the docs gates green. Flip **every** `(open)` copy in place to `(closed: pds-4-3)`. At authoring time the copies were the source token in `session-014.md` and line-start re-carries in `session-015.md` and `session-018.md`. Find them with `rg -n -F '[pds-2.5-1 → pds-4-3]' .context/praxis/specs/plugin-directory-submission/progress/`, flip every hit that reads `(open)`, re-run the search, and record that no `(open)` copy remains.
  - If the generator recorded a screenshot caption it could not capture as worded, emit `COORDINATION-NOTE (open): [pds-4-3 → pds-4-review] readme.txt Screenshots line N — …` with the recommended caption, so the review routes the caption edit.
  - Emit a token for anything else the generator deferred, and run the owner self-check against `tasks/index.yaml`. Leave every other open note untouched.
  - Self-grep for open and closed notes and record the counts.
- **Step 4 (deviations)**: record each deviation the generator reported, per the template. The three decisions above are task-creation decisions recorded in the manifest. If the main-thread capture fallback ran (any `handoffs/capture-runbook-<n>.md` exists), record it as `pre_approved: true`, `budget_counted: false`, counted toward `sanctioned_count`.
- **Step 5 (diagrams)**: `.context/praxis/diagrams/architecture/release-pipeline.md` (listed in this task's `diagrams` array) covers `package:free` → `check:package` → Plugin Check → the SVN trunk/tags/assets ritual. Read it. If it names an `/assets/` node or an SVN-assets step, decide whether it should now name `wporg-assets/` and `build:wporg-assets` as that step's source. Update the diagram's `updated` date and changelog if so, and record the decision either way. Do not add new structure beyond naming the source.
- **Step 6 (two commits)**. Give both messages in the handoff, each with the attribution lines the orchestrator supplies:
  - the nested docs-site repo gets the image, manifest and page change, for example `[pds-4-3]: docs - Add the first-run install confirmation screenshot to the demo sections page`;
  - the monorepo gets everything else (`wporg-assets/`, the script, `package.json`, `package-lock.json`, `commands.json`, `.context/`), for example `[pds-4-3]: feat - Add the wp.org icon, banner and screenshots with a reproducible rasteriser`. Its body names the wordmark decision, the `--check` mode, the screenshot count and the closed note.

## Output

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`, and write a process reflection to `handoffs/process-reflection-documentation.md`.
