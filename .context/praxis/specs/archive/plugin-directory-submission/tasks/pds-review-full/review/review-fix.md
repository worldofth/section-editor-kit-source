# Review Fix — pds-review-full: full-spec review (plugin-directory-submission)

You remediate the approved findings from the full-spec review. This prompt adapts `.context/praxis/templates/review/review-fix.md`. Follow that template's methodology: assess each approved finding for inline fix vs task creation, execute, validate, apply lesson and template changes inline, and recommend for or against a re-review.

Review report: `.context/praxis/specs/plugin-directory-submission/reviews/full-spec-review.md`. Spec path: `.context/praxis/specs/plugin-directory-submission`. Working directory: `/data/projects/wp-component-editor/`. Below, `FREE` means `site/web/app/plugins/section-editor-kit`.

## Scope is already decided: honour the human-decision handoff

The human-decision step already recorded which findings, lessons and template recommendations to apply. It also recorded seven closure sign-offs:

1. AVL texts for A1, A3, A5 and A7.
2. A disposition (close, defer or fix now) for each of the seven review-addressed notes.
3. The closure tokens (exact text) and the ownership sentence to append to the `[ms-6-2]` inbound entry.
4. The go-live inbound pointer.
5. `follow-up.md` scope.
6. The browser spot-check.
7. The resolution of each unrun re-proof gate.

Read the highest-numbered `handoffs/human-decision-result-*.md` (and the highest-numbered `review-result-*.md`); it is authoritative. Never act on an earlier attempt's decision file. Execute the recorded decisions and do NOT re-ask the human for scope.

## Git: two repositories, and you commit in neither

`docs-site/` is an independent nested git repo that the monorepo gitignores. Run no state-changing git command in either repository: no `add`, `commit`, `rm`, `mv`, `checkout`, `reset`, `stash` or `apply` (`agent-git-discipline`). Your changes stay uncommitted. The orchestrator commits once, after the documentation step returns, following the per-repository commit plan that step writes from your changed-files list. A monorepo `git add docs-site/...` fails because the path is ignored, and `git add -f` would re-track the site. Your handoff MUST therefore include a **per-repository changed-files list**: two headed lists (monorepo, docs-site), with an empty one stated as "none".

## Closure-review specifics: likely fix shapes

The phase reviews already caught the code-level issues, so a full-spec review at closure mostly surfaces documentary gaps.

- **AVL rows (sign-off 1).** Apply the split-evidence disposition of lesson `flip-avl-row-at-validating-phase-not-closure`. For each of A1, A3, A5 and A7, replace the `Current Status` cell with the exact text the human signed off, and align any `Validated When`, `Validation Method` or `Outcome` sentence that would contradict it. Those cells are ordinary prose. The bare word `Pending` must not remain in a status cell. Do not claim evidence that never existed: A3 has PHPUnit evidence only, and A5 has none in this spec. **Embedded token references stay byte-for-byte; only the prose around them changes.** A7's `Outcome` cell cites `` `COORDINATION-NOTE [pds-5-2 → pds-6-3]` ``. Keep that backticked reference exactly as written, and reword only the surrounding "routed to pds-6-3" prose with the replacement sentence the review gave (for example "originally routed to pds-6-3 by … ; after the Phase 6 supersession the human-review dimension is carried by follow-up.md"). After the edits, run `git diff -- .context/praxis/specs/plugin-directory-submission/spec.md`, confirm hunks against each changed row, and quote each changed row in the handoff.
- **Retry attempts.** This applies only if an earlier `handoffs/review-fix-result-*.md` exists and the earlier documentation step failed the task on the unrun-gates path. Then the 18 notes are already flipped and the closure tokens already exist in that attempt's session. Find that session with `rg -o --no-filename 'merged into the session-[0-9]+ closure token' .context/praxis/specs/plugin-directory-submission/progress | sort -u`, and the tokens with `rg -n '^COORDINATION-NOTE \(open\)' .context/praxis/specs/plugin-directory-submission/progress`. In that case do not flip or re-emit anything. The session holding those tokens is the NNN all flips cite; do not use this attempt's `last_session + 1`. Verify that the register matches the earlier attempt's expected post-fix list, put no `## New register tokens for documentation` entries in your handoff (unless the human's decisions changed a token), and scope your work to the gates and any newly decided items.
- **Coordination-note register (sign-offs 2 and 3).** Follow the closure register model exactly, as the review's appendix D table lays it out. The goal is that **no note leaves this spec `(open)`**: each of the 18 live notes ends closed or re-addressed into a closure token.
  - The register is `progress/` plus `spec.md`. Never edit `tasks/*/handoffs/*.md`, which are frozen records. Never touch `marketing-site/progress/session-028.md`; that copy belongs to the marketing-site register, and go-live gl-4-5 closes it.
  - **Find copies per note, not per tag.** Three tags each cover two notes (`[pds-4.5-2 → pds-review-full]`: sub-object keys and form-handle keys; `[pds-4.5-3 → pds-review-full]`: Multiple switch and children stub; `[pds-5-2 → pds-review-full]`: labels and file-mod). Match on tag plus the body keyword the review's table names, for example `rg -n -F '[pds-4.5-2 → pds-review-full]' .context/praxis/specs/plugin-directory-submission/progress .context/praxis/specs/plugin-directory-submission/spec.md | rg 'sub-object'`. Search `[ms-6-2]` by the bare id (`rg -n -F 'ms-6-2' …`), because its older copies use shorter tags. Use `-e` or `--` for a pattern that starts with a dash. Cross-check your copy list against the review's table and report any copy the table missed.
  - **Closed notes** (closed by the human, or fixed inline by you): flip every copy, current and older, to `COORDINATION-NOTE (closed: pds-review-full): …`, changing only the state token.
  - **Re-addressed notes** (deferred to the product backlog, pds-6-targeted notes handed to go-live or the future submission spec, and fix-now notes handed to a phase-998 task): flip **every** copy, current and older alike, directly to `COORDINATION-NOTE (closed: merged into the session-NNN closure token): …`. NNN is the progress index's `last_session + 1` (033 at authoring time; recompute it). On a retry it is the session that already holds the closure tokens. This is the one canonical flip text, so do not chain older copies through a `superseded by` flip. `spec.md` § Inbound Coordination Notes quotes `` `COORDINATION-NOTE (open): [ms-6-2, re-carried → plugin-directory-submission]` `` as the location of **marketing-site's** live copy (line 184 at authoring). That quotation is a citation of another spec's register, not one of this spec's copies. Leave it byte-for-byte, and instead append the ownership sentence approved at sign-off 3 to the end of that inbound entry, as ordinary prose.
  - **Never rewrite an existing note body**, even to fix a stale owner or value. Put corrections in the closure token or in `follow-up.md`.
  - Under the heading `## New register tokens for documentation`, write two sub-sections.
    - `### Tokens`: the closure tokens exactly as the human approved them: go-live, the future submission spec, the product backlog if anything was deferred, and one per created phase-998 task (which you compose in the same shape, naming the task id). Write one token per line, each the **complete line starting `COORDINATION-NOTE (open):`**, and nothing else in this sub-section, so the documentation step emits them as-is and counts them. Append `; see follow-up.md` only if `follow-up.md` is actually being written.
    - `### Expected post-fix sweep`: the **expected post-fix result** of `rg -n 'COORDINATION-NOTE \(open' .context/praxis/specs/plugin-directory-submission/progress .context/praxis/specs/plugin-directory-submission/spec.md`. Label every line that should still match "citation of marketing-site's live copy (not this spec's token)" (the `spec.md` inbound line) or "prose mention (not a token)", and add the closure tokens as "to be emitted by documentation". No `(open)` copy of the 18 notes may remain, whether at line start or embedded in a numbered list item (for example `session-005.md:99` and `session-007.md:84-85`). The documentation step checks its sweep against this list.
- **go-live inbound pointer (sign-off 4), if approved.** Add one entry to `.context/praxis/specs/go-live/spec.md` under an `## Inbound Coordination Notes` heading, creating the heading if it is absent. Model the entry on this spec's `[ms-6-2]` inbound entry: origin, the items, and the live register copy (this spec's session-NNN closure token), plus who should flip that token closed as each item lands (from the token's "close when …" text). If sign-off 4 also approved it, add the line asking go-live's gl-final, whose planned follow-up stub covers the future wp.org-submission spec, to reference this spec's `follow-up.md` section. Change nothing else in go-live's files.
- **`follow-up.md` (sign-off 5), if approved.** Write `.context/praxis/specs/plugin-directory-submission/follow-up.md` from the review's appendix F draft as amended by the human. Mirror `.context/praxis/specs/marketing-site/follow-up.md`:
  - a header naming the closure task and date (`date +%F`);
  - a "Not a closure summary" paragraph;
  - one `### N.` stub per item, with Source, Priority, Scope and Rationale for deferral, grouped by owner;
  - a "Process Notes (no successor-spec work owed)" section, which also records each closure gate the human waived at sign-off 7, with its rationale and the decision handoff `file:line`. If the human declined `follow-up.md` (sign-off 5), record waivers instead in a short "Closure gate waivers" note appended to `spec.md` § Supersession of Phase 6, so they still have a durable home.

  Every item cites its source:
  - its closure token as "pds-review-full closure session (session-NNN)", never a `session-032` copy you just flipped;
  - a decision by its handoff `file:line`.
- **A missing canonical phase review** (backstop only; all ten were present at authoring time). Copy the per-task `handoffs/review-result-*.md` (the highest-numbered one) into `reviews/phase-{N}-review.md`.
- **A plugin source or test fix** (a review-addressed note the human chose to fix now, or a code finding). Fix the source, never the packaged copy under `build/`. Add or adjust a PHPUnit or Vitest case that locks the fix.
- **A docs fix inside `docs-site/`.** Edit the working tree and list it under docs-site in the handoff.
- **A non-trivial "fix now"** (more than a small inline edit, or anything touching the config editor's transform pair). Use the template's Task Creation Path:
  - Write the `tasks/pds-998-N.md` context file and append the task(s) and a `pds-998-review` to `tasks/index.yaml`. Use phase `998`, add a `meta.phases` entry `{phase: 998, title: "Closure fix"}`, and increment `meta.total_tasks` by the number of tasks added.
  - Add `pds-998-review` to `pds-final`'s `dependencies`, and record in the handoff that `next_task` should point at the first new task.
  - State in the task context that `pds-998-review` must re-run the closure re-proof gate set from this review's appendix G (in the same order), because `pds-final` closes the spec on that review's green.
  - For a data-loss defect, the task context must carry the probe domain the template's "Data-loss tasks" subsection prescribes. Do not patch unreviewed transform code here.
  - Re-address the note into a closure token naming the new task, as described in the register bullet above. State in the task context that the task's documentation step must flip that token to `(closed: pds-998-N)` when the fix lands, so it does not survive into the closed spec.

**Do NOT perform the `active → completed` migration.** `pds-final` owns it. Do not edit `active.yaml` or `completed.yaml`.

## Validation after fixes

**Unrun re-proof gates assigned to you (sign-off 7).** Run every gate the human assigned to review-fix, using the review prompt's commands and expected values, in the same strict order. Record each one's exit code and key output in the handoff.

If your remediation is documentary only (`spec.md`, `progress/` token flips, `follow-up.md`, the go-live pointer, lesson or template edits), no gate is affected. Confirm with `git status --porcelain -- . ':!.context'` (every product path, including `vite-plugins/`, `cli/`, `playwright.config.ts`, `eslint.config.js` and `tsconfig*`) and `git -C docs-site status --porcelain` that no product file changed, and state that in the handoff.

If a fix touches product files, the review's "green at HEAD" lapses for what you touched, and you must re-run the gates yourself. No later step runs tests before `pds-final` closes the spec, so gates you delegate would never run. Run them strictly one after another, never two of `package:free`, `check:package`, `make plugin-check` or a Playwright project in parallel. Capture exit codes with a logfile and `$?`, not `| tail`.

- **Plugin PHP or bundled JS/TS:** run `make test` (both suites), `make check-pot` if any string changed, and `npm run type-check`, `npm run lint`, `npm run test -- --run`, `npm run build:free` and `npm run build:premium` for TS changes. Then run `npm run package:free`, `npm run check:package -- --allow-placeholder-urls` (exit 0, BYPASSED list still exactly `section-editor-kit.php:31`) and `make plugin-check` (exit 0, with teardown confirmed through the containers using the review prompt's exact `docker compose … exec` commands, never a host `test -e`). If the change touches an admin screen, also run the sequential Playwright spot-checks (`npx playwright test --project=spot-check-free --output=test-results/pds-review-full-fix/free`, then premium), and remove the output dir afterwards.
- **docs-site:** run `docs-build`, `docs-test`, `docs-type-check` and `docs-check-field-reference` from `.context/praxis/config/commands.json`.
- **A rendered admin surface changed:** state in the handoff that the browser evidence predates the change. The orchestrator can run an agent-browser spot-check from the main thread.

If any required gate cannot be run, say so under the heading `## Unrun closure gates`, naming each gate and why. If every gate ran, **omit the heading entirely**; do not write it with "none". The documentation step reads that heading and fails the task, so the closure re-proof re-runs instead of `pds-final` closing on a lapsed "green at HEAD".

Fix every validation failure you encounter, including pre-existing ones (`test-failures-never-out-of-scope`, weight 5).

Apply approved Section 2 lesson-index edits and Section 3 template-catalogue edits inline. They are metadata, so apply them regardless of the code-fix path. For a new lesson, use the two-step pattern: write `lessons/{id}.md`, then edit `lessons/index.yaml` and increment `total_lessons`. Update `templates/composition-diagram.md` if any template file is added, renamed or removed.

## Output

**Do not write a progress session or edit `progress/index.yaml`.** In this pipeline the documentation step owns the closure session. Your output is the handoff path the orchestrator passes (`handoffs/review-fix-result-N.md`; if that file already exists, use the next free number and say so) plus the working-tree edits.

Return the review-fix handoff per the template's output format, minus the progress session. Include:

- each approved item and what was done;
- the per-repository changed-files list;
- the quoted AVL row diffs;
- the note flips (`file:line`, with the before and after state named in words);
- the `## New register tokens for documentation` section (tokens verbatim plus the expected post-fix sweep);
- validation results;
- `## Unrun closure gates`, only if at least one gate could not be run;
- any created closure-fix task;
- a re-review recommendation. A re-review is usually unnecessary for documentary-only fixes, and recommended for any product source change or created task.

After completing all work, write a brief process reflection to `handoffs/process-reflection-review-fix.md` using `.context/praxis/templates/handoff/process-reflection.md`.
