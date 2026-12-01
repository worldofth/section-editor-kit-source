# Documentation: pds-998-1 — Tailwind source pin, release-input snapshot, `.env` isolation

**Shell hazards: read `.context/praxis/templates/shared/shell-hazards.md` before your first Bash call.**

You are the documentation step for task `pds-998-1` in spec `plugin-directory-submission`. It is the only implementation task of Phase 998 (Closure fix), created by the pds-review-full review-fix from finding H1.

Follow `.context/praxis/templates/documentation/standard.md` in full, including its opening runtime switch. Before Step 1, read the Deviations section of the newest `handoffs/generator-result-*.md`. If it lists any deviation, read `.context/praxis/templates/documentation/deviation.md` and follow it in full instead. State which format you followed, and why, in the documentation-result handoff. Both templates are long, so read them in ranges with the Read tool. This prompt adds the task-specific notes.

Spec path: `.context/praxis/specs/plugin-directory-submission`. You do not modify source code, run tests, or run any state-changing git command (`git add`, `git commit`, `git stash`); the orchestrator owns the commit (lesson `agent-git-discipline`). Read each file with the Read tool before editing it.

## What happened (for grounding)

pds-998-1 did the following:

- pinned Tailwind's input set in `src/index.css` (`source(none)` on the nested `@tailwind utilities`, plus an explicit `@source` list), replacing the five `@source not` lines;
- widened and exported `SOURCE_STATUS_PATHS` in `scripts/package-free.mjs` (at least `vite-plugins`);
- made release builds ignore local `.env*` files (`envDir: false` for `command === 'build'` in `vite.config.ts`, a maker decision at task creation), with a mandatory guard against `VITE_*` in the process environment: `package:free` refuses, and `check:package` exits 2;
- added cheap Vitest locks;
- proved, with a selector-set diff, that nothing the product uses was lost, and, with throwaway probes, that the free ZIP sha256 no longer moves on `.context/` or nested-repo edits.

Ground the session in `git status` / `git diff --stat`. Take the facts from the handoffs, not from this summary: the final source list, the selector counts, the shas and the gate results. Quote the evaluator's determinism table and selector-diff counts.

## Step specifics

- **Session type.** `standard` with no deviations; `deviation` if the generator reported any; `retry` on a later attempt. `lessons_applied` names whichever of these were genuinely applied:
  - `build-input-set-is-what-the-toolchain-reads`
  - `refactors-replace`
  - `test-failures-never-out-of-scope`
  - `playwright-concurrent-dispatch-shared-docker-race`
  - `agent-git-discipline`
  - `host-vs-container-path-discipline`
  - `verify-framework-specifics-against-installed-source`

  Task-creation decisions are not deviations: the allow-list preference, the `.env` isolation (maker option (a), 2026-10-13) and the opus model choice for the generator and evaluator. A fallback to an `@source not` deny-list **is** a deviation.
- **Task status.** On pass, set `pds-998-1` `status: passed`. `current_phase` stays `999`; do not change it. Recompute `next_task` with the template's priority order. With pds-998-1 passed, expect `pds-998-review` (pds-final depends on it). Never leave `next_task: pds-998-1`.
- **AVL.** This task validates no Assumption Validation Log row (A1-A7 are terminal or closed-with-deferral after pds-review-full). Record "no AVL row validated by this task" with that reason, and change no row.
- **Coordination notes (register work; this is why the step runs on sonnet).**
  - **Close the H1 token.** It lives at `progress/session-033.md:125` (at authoring time). Find it with `rg -n -F '[pds-review-full → pds-998-1]' .context/praxis/specs/plugin-directory-submission/progress .context/praxis/specs/plugin-directory-submission/spec.md`. When the evaluator's evidence shows the fix landed (pinned sources, widened snapshot, env guards, a selector diff with nothing used lost, an equal sha across the `.context` and nested-repo probes), flip **every** `(open)` copy to exactly `COORDINATION-NOTE (closed: pds-998-1): …`.
    - Change only the state token and keep the body verbatim.
    - This exact form is what the token's own body and `tasks/pds-998-1.md` prescribe, and what pds-998-review checks for. It wins over the template checklist's `(closed: <id>, from <origin>)` variant.
    - A one-clause resolution suffix at the end of the line is allowed, for example `— resolved: src/index.css pinned with source(none) + @source; SOURCE_STATUS_PATHS widened; sha stable across probes`.
    - If the evidence does not support closing, leave the token open and record why.
  - **Self-grep after the flip.** Run `rg -n 'COORDINATION-NOTE \(open' .context/praxis/specs/plugin-directory-submission/progress .context/praxis/specs/plugin-directory-submission/spec.md`. At authoring time, the expected result after the flip was exactly **6** lines: `spec.md:184` (a citation of marketing-site's copy), `progress/session-011.md:74` and `progress/session-015.md:20` (prose mentions, not tokens), and `progress/session-033.md:122-124` (the go-live, future wp.org-submission and product-backlog closure tokens). Record what you find. A different set is a finding to report, not to fix by editing other notes.
  - **Do not inflate that count yourself.** Your new session file is inside `progress/`, so any line in it containing the literal text `COORDINATION-NOTE (open` joins the sweep. Do not quote the six lines, or the marker, verbatim in the session. Describe them by file:line, or write the marker without its parenthesis (for example "the open-note marker"). Put the verbatim self-grep output in the documentation-result handoff, which is outside the register. The only exception is a genuinely new open note emitted per the bullet below.
  - **Leave every other note untouched.** If the generator or evaluator deferred anything out of scope, such as a class-(c) selector pointing at broken markup or a product defect, emit it as a line-start `COORDINATION-NOTE (open): [pds-998-1 → pds-998-review] …` token. `pds-998-review` is the only owner that can still act inside this spec.
- **Diagram (`architecture/release-pipeline.md`, listed in this task's `diagrams`).** This is a minor, mechanical update. Make it as a direct edit rather than through `standard.md` Step 4's `/mermaid-diagram update` skill, following this diagram's own precedent: pds-3-2's documentation step authored it by direct edit with the mermaid-cli parse check below, and later tasks (its frontmatter lists pds-4-3, pds-5-1 and pds-5-2) extended it the same way. The snapshot path list appears in **two** places, and both must change to the new `SOURCE_STATUS_PATHS`:
  - the `SNAPSTART` node (about line 38: "plugin, packages/, src/, public/, build-profiles/, vite.config.ts, package*.json");
  - the "Fail closed at the packager" key-point bullet (about line 114: "`src/`, `public/`, `build-profiles/`, `vite.config.ts`, `package.json`, `package-lock.json`").

  Also:
  - add the `package:free` env guard to the `SNAPSTART` node text or as a node before the build, and the checker's env-guard exit 2 beside its other exit-2 causes;
  - note, in a node or in that key point, that `build:free`'s CSS input set is now pinned (`source(none)` + `@source`) and that release builds ignore `.env*`;
  - add `pds-998-1` to the frontmatter `tasks:` list (line 8);
  - bump `updated`, and add a changelog entry citing pds-998-1 and pds-review-full H1.

  Take node text from the code as it now stands. Then parse-check the mermaid block:
  - extract it to a scratch file outside the repo;
  - run `npx --yes @mermaid-js/mermaid-cli -i <scratch>/release-pipeline.mmd -o <scratch>/release-pipeline.svg`, which must exit 0;
  - record the command and the result. If the tool cannot run here, say so explicitly instead of skipping silently.
- **Commit message.** Type `fix`. Example: `[pds-998-1]: fix - Pin Tailwind sources and widen the release-input snapshot so the free ZIP depends only on release inputs`. The body names the closed `[pds-review-full → pds-998-1]` token, the `.env` isolation, the new free ZIP sha256 (S0 from the handoffs), and the diagram update. Use your actual model name in `Co-Authored-By`.

## Output

Return the documentation-result handoff per `.context/praxis/templates/handoff/documentation-result.md`. Write a process reflection to `handoffs/process-reflection-documentation.md`.
