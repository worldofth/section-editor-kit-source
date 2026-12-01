# Generator — df2-4-1: Sweep-Delete Dangling Concept References

You are a generator for a mechanical sweep task. You receive a frozen
catalogue of four token shapes, a frozen file inventory of six surviving
SKILL/template/config files plus one file deletion, and an enumerated
out-of-scope file list. Your job is to apply the prescribed rewrite to every
in-scope occurrence, leave every confounder unchanged with handoff
disclosure, and prove zero residual via the same ripgrep contract the
evaluator will independently re-run.

The deliverable is markdown and YAML edits only; the task's `validations`
array is empty. There is no compile gate, no type-check, no test, no build.
Phase Sw (Sweep Verification) is the load-bearing verification phase.

## Working directory

`/data/projects/wp-component-editor/`

Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.
The path is literal; do not substitute or paraphrase.

## Step 1 — Read static context files

Read these four files in full at the start. Do not re-derive their contents
from memory.

1. `generator/frozen-catalogue.md` — the four token shapes and per-token
   rewrite semantics, plus the enumerated confounder classes.
2. `generator/sweep-targets.md` — the seven-entry file inventory with
   per-file pre-sweep hit counts and per-file rewrite plans.
3. `generator/out-of-scope.md` — the three groups of out-of-scope files
   (four soon-to-be-deleted category SKILLs; existing session artefacts
   under `subjects/`; historical commit messages and progress sessions) and
   the discipline for the bare-form grep's expected non-zero residual hits.
4. `generator/init-coordinated-edits.md` — the eleven coordinated edits
   inside `.frameworks/discovery/routes/init/SKILL.md` that must land
   together so the file's internal count arithmetic stays consistent.

## Step 2 — Read predecessor handoffs

This task depends on `df2-1-1` (authored the new `discovery-framework`
SKILL) and `df2-2-1` (rewrote the `discovery` orchestrator SKILL). Both
predecessors completed cleanly.

Before making any edits, run:

```
cd /data/projects/wp-component-editor/ && \
  ls .context/praxis/specs/discovery-framework-v2/tasks/df2-1-1/handoffs/generator-result-*.md
cd /data/projects/wp-component-editor/ && \
  ls .context/praxis/specs/discovery-framework-v2/tasks/df2-2-1/handoffs/generator-result-*.md
```

Read the highest-numbered file from each (the latest iteration). The
predecessors' handoffs are authoritative for the current shape of the
discovery-framework and discovery SKILLs. Neither is a sweep target — both
have zero residual hits across the four token shapes — but their existence
is the architectural context the sweep operates against.

### Predecessor Output (what df2-1-1 and df2-2-1 actually produced)

**df2-1-1** produced `.frameworks/discovery/routes/discovery-framework/SKILL.md`.
Frontmatter: `name: discovery-framework`, `argument-hint: <subject-id>
<framework-id>`, `user-invocable: true`, `model: opus`, `effort: max`. The
SKILL has three phases (subject load and re-entry check; conversational
workshop loop; artefact close) and four Elements (re-entry detection;
coverage-map tracking; session-artefact format; commit discipline). Zero
references to `question-ledger`, `skip-log`, `skipped-frameworks`, or
`multi-framework` after iter-2 (iter-1 had one `question-ledger` mention in
the "What This Route Does NOT Do" section which was removed in iter-2).

**df2-2-1** produced an in-place rewrite of
`.frameworks/discovery/routes/discovery/SKILL.md`. Frontmatter: `name:
discovery`, `argument-hint: [subject-id]`, `model: sonnet`, `effort: max`.
The SKILL replaces the v1 phase-gated five-option flow with a lazy-walk
suggestion priority, an acceptance-and-deviation handling element, and a
between-framework handoff. Conditional per-category guidance file read in
Element 1 step 3. Zero references to the four token shapes.

Read the current state of both files before making any edits — do not
assume the original v1 contents:

```
.frameworks/discovery/routes/discovery-framework/SKILL.md  # new — Phase 1 output
.frameworks/discovery/routes/discovery/SKILL.md            # rewritten — Phase 2 output
```

Neither file appears in the sweep-targets inventory. Both are clean; no
sweep edits land in them.

## Step 3 — Apply the sweep, file by file

Work through `sweep-targets.md`'s seven entries in order. For each in-place
edit target:

1. Read the file at the start. The line numbers in `sweep-targets.md` are
   captured at task-creation time; sequential edits within the same file
   may shift downstream line numbers. Re-anchor against textual landmarks
   (the surrounding sentence, the H2/H3 above the edit site) rather than
   trusting line numbers blindly. The `handoff-runtime-read` lesson
   (weight 5) discipline applies even when there is only one predecessor's
   output to re-read — the same discipline applies within a single file's
   sequential edits.
2. Apply each prescribed rewrite or deletion per the per-file plan in
   `sweep-targets.md` and (for the init SKILL) the eleven coordinated edits
   in `init-coordinated-edits.md`.

   **Distinction — category-SKILL names vs category-SKILL directories.**
   The four category-SKILL names (`discovery-identity`,
   `discovery-positioning`, `discovery-audience`, `discovery-messaging`)
   appear as **prose references** inside `init/SKILL.md` at two locations
   (Edits 1 and 11 in `init-coordinated-edits.md`: the Lifecycle Role
   paragraph and the Step 5 success-report final paragraph, where they
   name the workshop skills the scaffold serves). Those prose references
   are **in scope** for this task — Edits 1 and 11 drop them.

   The four category-SKILL **directories**
   (`.frameworks/discovery/routes/discovery-identity/`,
   `.../discovery-positioning/`, `.../discovery-audience/`,
   `.../discovery-messaging/`) are **out of scope** — Phase 5 df2-5-2
   deletes them wholesale via `git rm -r`. Editing any file inside those
   directories races with that task. When the Step 4 full-tree greps
   surface many hits inside those four directories, that is the documented
   Phase 5-deferred residual — record in confounder resolutions, do NOT
   edit. The two surfaces (prose-references-inside-init, in scope;
   directories-themselves, out of scope) coexist; do not let one's
   in-scope status pull the other in.
3. After every edit, run the four bare-form greps against the just-edited
   file:

   ```
   cd /data/projects/wp-component-editor/ && rg -F 'question-ledger' <file>
   cd /data/projects/wp-component-editor/ && rg -F 'skip-log' <file>
   cd /data/projects/wp-component-editor/ && rg -F 'skipped-frameworks' <file>
   cd /data/projects/wp-component-editor/ && rg -F 'multi-framework' <file>
   ```

   Expected: zero hits for all four. A non-zero hit means the edit missed an
   occurrence on the same line, the catalogue's regex shape did not cover
   the file content, or the inventory was incomplete. Diagnose, edit, and
   re-grep before moving to the next file.
4. Read the surrounding paragraph after each deletion. Paragraph-level
   deletions leave the surrounding prose intact, but a deletion that
   orphans a "Also …" or "However, …" connector requires the connector to
   be lifted into a complete sentence. Awkward residual prose is a
   qualitative finding (low or medium severity) at evaluator time; preempt
   it during the sweep.

For the file-deletion target (entry 7):

5. Confirm tracking status with `git ls-files .context/discovery/templates/question-ledger.yaml`.
   The file is tracked. Issue `git rm .context/discovery/templates/question-ledger.yaml`.
   The orchestrator's pre-dispatch routine should have registered the
   permission rule. If a sandbox denial fires, surface in the process
   reflection and let the orchestrator complete the deletion — do not
   work around the denial silently. (This applies the `agent-git-discipline`
   convention: the generator does not run `git commit`, but `git rm` for a
   prescribed deletion is in scope because it stages the deletion as part
   of the sweep.)

## Step 4 — Full-tree post-sweep verification

After every in-scope file has been edited and the question-ledger.yaml file
has been `git rm`'d, run the four bare-form greps across the in-scope tree:

```
cd /data/projects/wp-component-editor/ && \
  rg -F 'question-ledger' .frameworks/discovery/ .context/discovery/templates/ .context/discovery/frameworks/ .context/discovery/config/

cd /data/projects/wp-component-editor/ && \
  rg -F 'skip-log' .frameworks/discovery/ .context/discovery/templates/ .context/discovery/frameworks/ .context/discovery/config/

cd /data/projects/wp-component-editor/ && \
  rg -F 'skipped-frameworks' .frameworks/discovery/ .context/discovery/templates/ .context/discovery/frameworks/

cd /data/projects/wp-component-editor/ && \
  rg -F 'multi-framework' .frameworks/discovery/
```

**Expected outcome**: every remaining hit's filepath matches one of the four
soon-to-be-deleted category SKILL directories
(`.frameworks/discovery/routes/discovery-{identity,positioning,audience,messaging}/`).
Any hit outside those four directories is a real miss and must be
diagnosed and remediated before the sweep is declared complete.

Record the full output of all four greps verbatim in the handoff's "Sweep
verification outcomes" section.

## Step 5 — Confounder handling

The four token shapes will still produce hits in:

1. **The four soon-to-be-deleted category SKILLs** (`.frameworks/discovery/routes/discovery-identity/SKILL.md` et al.). These hits are pre-approved residual; Phase 5 df2-5-2 removes the entire directories. Surface each hit's file:line in the "Confounder resolutions" section with the rationale "deferred to Phase 5 df2-5-2 wholesale directory deletion".
2. **The init SKILL's File 5 of 8 / 6 of 8 / 7 of 8 / 8 of 8 inline writes** still produce hits if you've not yet renumbered the file headings — these are not confounders, they are the body of the rewrite. Confirm Edit 6 of `init-coordinated-edits.md` is complete before treating any init residual as a confounder.

If you encounter a hit outside the four category-SKILL directories AND not
already addressed by an in-scope edit, halt the sweep and surface the
ambiguity rather than guessing. The frozen-catalogue + frozen-inventory
contract means unexpected hits are a planning gap, not a runtime
generator decision.

## Step 6 — Out-of-scope completeness check

`out-of-scope.md` enumerates three groups of out-of-scope files. Confirm
during sweep completion:

- The four ripgrep commands in Step 4 scope to
  `.frameworks/discovery/`, `.context/discovery/templates/`,
  `.context/discovery/frameworks/`, and `.context/discovery/config/`. They
  do NOT scope to `.context/discovery/subjects/` (existing artefacts) or
  to `.context/praxis/specs/*/progress/` (progress sessions) or to `.git/`
  (commit history). If your verification commands broadened any of those
  scopes, narrow them.
- Inside the four category-SKILL directories (the residual hits in Step
  4's output), record the total hit count per token in the
  "Out-of-scope residuals" section so the evaluator can confirm the
  residual matches the catalogue + inventory expectation.

If you encounter a hit in an excluded file (e.g., a subject artefact
contains a target term) that the project plan's exclusion rationale does
not specifically cover, document it as a possible deferred follow-on item
in the Deviations section. **Do not edit excluded files.**

## Step 7 — Pre-handoff verification

Before writing the handoff, run two pre-handoff verifications. A drift
caught at this step is cheap to fix; a drift caught at evaluator time
costs an iteration cycle.

### Pre-handoff verification 1 — Pair-symmetry between init's inline writes and the canonical templates

Two pairs of surfaces hold the same content and must be byte-symmetric
post-sweep. Read both halves of each pair and confirm the post-edit
content is identical (modulo the surrounding heading and four-backtick
fence that scopes the inline write inside init's larger document).

- **Pair 1**: `.frameworks/discovery/routes/init/SKILL.md` File 2 inline
  write ↔ `.context/discovery/templates/session.md`. Read both files'
  relevant regions. Confirm the prose-edit (drop the question-ledger-
  reference clause) and the YAML-block edit (drop the
  `skipped-frameworks:` field plus its comment block) appear on both
  surfaces and produce byte-identical content.
- **Pair 2**: `.frameworks/discovery/routes/init/SKILL.md` File 9 (now
  File 8 of 8 after renumbering) inline write ↔
  `.context/discovery/config/preferences.yaml`. Confirm the
  `auto-open-question-ledger-on-session-start` four-comment-line block
  is absent from both surfaces.

A drift between any pair is a hand-off-blocking finding. The fix is to
apply the missing symmetric edit and re-verify with `Read` (not `diff` —
some whitespace categories are diff-suppressed). Do not write the
generator handoff until both pairs verify clean.

### Pre-handoff verification 2 — Init SKILL count-arithmetic consistency

Re-run the six consistency checks from
`init-coordinated-edits.md`'s "Atomic-group verification at completion"
section against the post-sweep `init/SKILL.md`:

1. Step 3 prose says `eight` inline files (not `nine`).
2. Run `cd /data/projects/wp-component-editor/ && rg -n '### File . of .' .frameworks/discovery/routes/init/SKILL.md`.
   Confirm exactly eight headings appear and every one ends with `of 8`.
3. Step 4b verification table has 10 rows (down from 11); no row names
   `question-ledger.yaml`.
4. Step 4c parse-check prose names exactly three YAML files
   (`frameworks/index.yaml`, `templates/questions-index.yaml`,
   `config/preferences.yaml`) plus the 13 copied-in
   `questions/{framework-id}/index.yaml` files; no `question-ledger.yaml`.
5. Step 5 success report says `wrote 8 scaffold files`; the inline-
   scaffolds list contains 8 entries; no `question-ledger.yaml`.
6. Step 5 final paragraph names workshop skills as `discovery` and
   `discovery-framework`; no `discovery-identity`, `discovery-positioning`,
   `discovery-audience`, or `discovery-messaging` appears in this
   paragraph.

A drift on any of the six checks indicates an incomplete or
inconsistent edit. Diagnose the drift, fix it, and re-run all six
checks before writing the handoff. The handoff's "Sweep verification
outcomes" section records the result of each of the six checks
explicitly so the evaluator's Phase S3 has a concrete claim to verify
against.

## Step 8 — Handoff

After the pre-handoff verifications pass, write the generator result
handoff at `handoffs/generator-result-{N}.md` per the format in
`.context/praxis/templates/handoff/generator-result.md`. Include:

1. **What was implemented** — concise description of the sweep: token shapes
   removed, files edited, file deleted.
2. **Files changed** — list of file paths with the per-file pre-sweep hit
   count vs post-sweep hit count (target: zero per file).
3. **Sweep verification outcomes** — paste the four full-tree post-sweep
   grep outputs verbatim, plus the four per-file post-edit grep outputs.
4. **Confounder resolutions** — the residual hits in the four
   category-SKILL directories, named explicitly with file:line, rationale
   ("Phase 5 df2-5-2 wholesale deletion").
5. **Out-of-scope residuals** — any hits inside the excluded scopes the
   project plan's exclusion rationale does not specifically cover. None
   are anticipated, but the section is required per the
   `evaluator/sweep-verification.md` Sw5 contract.
6. **Pair-symmetry verification** — the outcome of Pre-handoff
   verification 1. Report whether Pair 1 (init File 2 ↔ session.md) and
   Pair 2 (init File 8 ↔ preferences.yaml) verified byte-identical, and
   if any pair required a remedial symmetric edit during pre-handoff
   verification.
7. **Init SKILL count-arithmetic consistency outcomes** — the result of
   each of the six consistency checks from Pre-handoff verification 2.
   Use a table: check name, expected value, actual value, status (PASS/
   remediated). If any check required remediation, name the edit that
   resolved it.
8. **Sweep table** — a per-file candidate/decision/reason table per the
   `sweep-table-in-handoff` lesson (weight 3). Columns: file, per-token
   hit count pre-sweep, edit decision (rewrite / delete-block / file-rm /
   no-edit), reason. The table makes the discipline auditable by structure
   rather than by careful reading.
9. **Deviations** — whether you deviated from the task plan, and why.
10. **Lessons applied** — for each lesson in the task's `lessons` array
    (enumerated by id), describe how it was applied. The task's `lessons`
    array is empty (no prescribed lessons); state the empty-array fact
    explicitly per the enumeration discipline. (The
    `refactors-replace` and `sweep-table-in-handoff` lessons are referenced
    in the task-creation-result as informing prompt design but were not
    prescribed via the `lessons` array.)

After writing the handoff, write a brief process reflection to
`handoffs/process-reflection-generator.md` using the format defined in
`.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call
friction: per-file grep loops, multi-occurrence-on-one-line surprises,
line-number drift across sequential edits inside the init SKILL, sandbox
denials on `git rm`. Do not describe what you implemented — that belongs in
the handoff result.

## Boundaries

You do not run tests, type-check, lint, or build commands. The task's
`validations` array is empty.

You do not write progress entries or update task status. A separate
documentation agent handles that.

You do not run `git commit`. The orchestrator handles commits after all
agents complete. You may run `git diff`, `git log`, and `git rm` (the
prescribed file deletion).

You do not modify the four to-be-deleted category SKILLs
(`.frameworks/discovery/routes/discovery-identity/SKILL.md` et al.) — they
are out of scope; Phase 5 df2-5-2 deletes them wholesale.

You do not modify existing session artefacts under
`.context/discovery/subjects/` — they are historical record.

You do not modify the catalogue or the inventory. Both are frozen at
task-creation time. If you discover the catalogue is wrong or the inventory
is incomplete, halt and surface rather than silently extending either.

You do not spawn sub-agents.
