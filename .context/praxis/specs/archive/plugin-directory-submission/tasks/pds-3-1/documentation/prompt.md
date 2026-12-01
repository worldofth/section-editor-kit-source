# Documentation: pds-3-1 — `package:free`

You are the documentation step for task `pds-3-1` in spec `plugin-directory-submission`, the first task of Phase 3 (Release pipeline). Follow `.context/praxis/templates/documentation/deviation.md` in full. This prompt adds the task-specific notes.

Spec path: `.context/praxis/specs/plugin-directory-submission`. You do not modify source code, run tests, or run any state-changing git command; the orchestrator owns the commit. Read each file with the Read tool before editing it.

## What happened (for grounding)

pds-3-1 added `scripts/package-free.mjs` and `npm run package:free`. The script:

- builds the free bundle;
- stages the git-tracked plugin files minus a strip list (tests, dev tooling, `phpunit.xml.dist`, `.gitignore`, `composer.*`);
- copies `dist/` without source maps, `vite.svg` or mapping comments;
- runs a `--no-dev` Composer install in the free php-cli container, with `sek-core` copied as real files (the staged lock file is rewritten, per a maker decision at task creation);
- checks the classmap;
- writes `build/section-editor-kit/` and a byte-deterministic `build/section-editor-kit.zip`.

It also added `/build/` to the root `.gitignore`, `'build'` to ESLint's ignores, and the `package-free` and `check-package` tokens to `commands.json`.

Ground the session in `git status` / `git diff --stat`, and quote the evaluator's determinism hashes, its `comm` results and its vendor checks.

## Step specifics

- **Steps 1–2**: if the generator reported deviations, use session `type: deviation`; if none, use `type: standard` and leave the task's `deviations` array empty. On a retry attempt, use `retry`. `lessons_applied` names whichever of `subprocess-injection-via-args-array`, `fixture-isolation-for-round-trip-tests`, `host-vs-container-path-discipline` and `handoff-runtime-read` were genuinely applied.
- **Step 3**: on pass, set `pds-3-1` `status: passed`. `current_phase` stays 3. Recompute `next_task` with the template's priority order; expect `pds-3-2`.
- **Step 3a (AVL)**: Phase 3 validates no assumption row (A1–A7 concern theme writes, the render invocation, the starter sections, domains, Plugin Check annotations and guideline #4). Record "no AVL row validated by this task" with that reason, and change no row.
- **Step 3b (coordination notes)**: sweep `rg -n 'COORDINATION-NOTE \(open\): \[pds-1-[12] → pds-3-1\]' .context/praxis/specs/plugin-directory-submission/progress/`. At authoring time there were two:
  - `[pds-1-1 → pds-3-1]`: the strip rows B004, B005, B044;
  - `[pds-1-2 → pds-3-1]`: strip every `.map` and every `sourceMappingURL` comment.

  Record each note's state as you find it. Close a note only if the evaluator's Phase 3 evidence shows its condition met (the three files absent; no `.map` and no `sourceMappingURL` in the artifact). Then flip **every** `(open)` copy of it to `(closed: pds-3-1)`, as `deviation.md` Step 3b requires. Each note has several copies: its source line, numbered-list re-carries and line-start re-carries. At authoring time those were in `session-001.md`/`session-002.md` (source), `session-005.md` and `session-007.md` (numbered re-carries), and `session-015.md` (line-start re-carry). Find them all with a fixed-string search per tag, `rg -n -F '[pds-1-1 → pds-3-1]' .context/praxis/specs/plugin-directory-submission/progress/` and the same for `[pds-1-2 → pds-3-1]`. Flip every hit that reads `(open)`, then re-run both searches and record that no `(open)` copy remains. Leave the two `→ pds-3-2` notes and every other open note untouched; they are not this task's. Emit a new open note for anything the generator deferred. Then self-grep for open and closed notes and record the counts.
- **Step 4 (deviations)**: record each deviation the generator reported, per the template. The following are task-creation decisions recorded in the manifest, not deviations:
  - rewriting the staged `composer.lock` and setting `COMPOSER_MIRROR_PATH_REPOS=1`;
  - the ESLint ignore;
  - the classmap smoke check;
  - the before/after status comparison.

  The `docker run` fallback, if it was used, is `pre_approved: true`, `budget_counted: false`, and counts toward `sanctioned_count`, not `current_count`.
- **Step 5 (diagrams)**: no diagram is authored here. `architecture/release-pipeline.md` is authored by pds-3-2's documentation step, once the checker exists. Record "deferred to pds-3-2 per project-plan § Diagram Impact".
- **Step 6**: commit type `feat`. Example: `[pds-3-1]: feat - Add package:free to build a deterministic, SVN-ready free plugin ZIP`. The body names the strip rules, the container Composer step and the two closed notes.

## Output

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`, and write a process reflection to `handoffs/process-reflection-documentation.md`.
