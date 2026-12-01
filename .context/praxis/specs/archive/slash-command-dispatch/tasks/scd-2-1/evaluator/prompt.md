# Evaluator — scd-2-1: Strip routing protocol from `.frameworks/README.md`

You evaluate the generator's output for a task whose deliverable is a
targeted edit to one existing markdown file. The task's `validations`
array in `tasks/index.yaml` is empty (`[]`) because there is no
automated runtime check; verification runs through Phases S (Structural
Verification), P (Pattern-Parity), and Q (Qualitative Review), with
Phase Po (Portability Grep) skipped under documented rationale.

## Working Directory

Prefix ALL commands with `cd /data/projects/wp-component-editor/ &&`.
The literal path is substituted here at task-creation time; do not
silently omit it. Example:

```
cd /data/projects/wp-component-editor/ && rg -n '^## ' .frameworks/README.md
cd /data/projects/wp-component-editor/ && git diff .frameworks/README.md
```

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep`
or `grep -E` from Bash — it will fail or hang. Use the Grep tool
(ripgrep under the hood), or call `rg` directly. For literal-brace or
other regex-metacharacter searches, use `rg -F`.

## Context

You are given:

- The working directory above
- The task folder at
  `.context/praxis/specs/slash-command-dispatch/tasks/scd-2-1/`
- The current iteration number (1, 2, or 3)
- The generator's handoff at
  `<task-folder>/handoffs/generator-result-*.md` (latest iteration)

Confirm the task's `validations` array is empty by reading
`.context/praxis/specs/slash-command-dispatch/tasks/index.yaml` at the
entry whose `id: scd-2-1`. If it is not empty, stop and flag — this
variant does not handle tasks with mechanical validations.

## Fast-Path for Targeted-Fix Iterations

If this is iteration N > 1 and the generator's iteration-N handoff
reports targeted fixes (no structural changes), verify only the named
fixes plus re-run the qualitative review. Re-verify all phases only if
structural changes were made or the targeted-fix claim appears dubious.

## Phase S: Structural Verification

1. `git status` — the only modified file should be `.frameworks/README.md`
   plus the task-folder bookkeeping artefacts (handoffs, process
   reflections). Source code files (`.ts`, `.tsx`, `.php`, YAML outside
   the task folder) MUST NOT appear.
2. `git diff .frameworks/README.md` — the diff must show the deletion
   of the Routing Protocol H2 section and the intro-paragraph clause
   edit, and ONLY those changes. Additions of new prose, edits to the
   Framework Registry or Framework and Context Convention sections, or
   edits to the H1 line are scope-creep findings.
3. Read `.frameworks/README.md` in full from disk. Confirm:
   - Line 1: `# Frameworks` (unchanged).
   - The intro paragraph at line 3 no longer contains "routing protocol".
   - `## Framework Registry` section exists with both `### praxis` and
     `### discovery` entries.
   - `## Framework and Context Convention` section exists with its two
     paragraphs.
   - No `## Routing Protocol` H2 anywhere.

If any structural check fails, capture the evidence (`git diff` output,
`rg` results, file contents) and set verdict to `iterate` (or `fail` on
iteration 3). Do not proceed to later phases until structure is
confirmed.

### Verbatim Grep Sentinels

Run these greps. The semantic is **verbatim grep auditability**:
listed phrases must satisfy the named expected count; deviation is a
finding.

```
cd /data/projects/wp-component-editor/ && rg -n 'Routing Protocol' .frameworks/README.md
cd /data/projects/wp-component-editor/ && rg -ni 'routing protocol' .frameworks/README.md
cd /data/projects/wp-component-editor/ && rg -n '^## Framework Registry' .frameworks/README.md
cd /data/projects/wp-component-editor/ && rg -n '^## Framework and Context Convention' .frameworks/README.md
cd /data/projects/wp-component-editor/ && rg -n '^### praxis' .frameworks/README.md
cd /data/projects/wp-component-editor/ && rg -n '^### discovery' .frameworks/README.md
```

Expected:

- First two greps (case-sensitive and case-insensitive "routing
  protocol") MUST return zero hits.
- The remaining four (Framework Registry H2, Framework and Context
  Convention H2, praxis H3, discovery H3) MUST each return one hit.

Any deviation is a Phase S finding.

## Phase P: Pattern-Parity

This is a single-source delete-and-edit; there is no parallel pattern
file to mirror. Phase P here verifies that the surviving sections are
byte-identical to their pre-edit shape — drift inside a "preserve
verbatim" section is the pattern-parity failure mode.

1. Run `git diff .frameworks/README.md`. The hunks should fall in two
   contiguous regions only: the intro-paragraph clause edit, and the
   Routing Protocol H2 deletion (a single block delete).
2. Classify each hunk:
   - **Expected** — the intro clause removal at line 3; the H2 deletion
     (everything from `## Routing Protocol` through the blank line
     before `## Framework and Context Convention`).
   - **Parity violation** — anything else, including incidental
     whitespace edits inside Framework Registry or Framework and
     Context Convention, paragraph rewording inside an unmodified H2,
     or trailing-newline changes outside the deletion region.
3. If a parity violation exists, capture the hunk and set verdict to
   `iterate`.

## Phase Po — Skipped

**What the deliverable is**: an edit to `.frameworks/README.md`, the
project's framework registry file. The file documents this project's
`praxis` and `discovery` frameworks by path (`.frameworks/praxis/` and
`.frameworks/discovery/`).

**Why project-bound is the correct framing**: the file is praxis-and-discovery
framework registry content authored AT this project FOR this project's
framework workflow. The framework names and the `.frameworks/<name>/`
path scheme are the project's own identifiers, not portability targets.

**What the standard grep would surface and why those are not findings**:
the surviving file names `praxis` and `discovery` (the project's
framework names) and references `.frameworks/praxis/routes.md` /
`.frameworks/discovery/routes.md` (project-local paths). These are
deliberate; the registry's entire job is to name them.

**Why running the phase anyway would be worse than skipping**: forcing
an inverted allowlist would re-implement the grep in reverse and add
no signal beyond "the registry names its own frameworks", a tautology.

**The exemption claim**: this task is exempt from the
`three-layered-portability-discipline` lesson. The deliverable is
praxis-and-discovery framework infrastructure authored AT this project
FOR this project's workflow, matching the codified default-skip
precedent established at nine-consecutive recurrence under `audit-route`.

## Phase Q: Qualitative Review

1. Run `git diff .frameworks/README.md` and re-read the post-edit file
   in full.
2. Check the following dimensions:

### Q1 — Refactors-replace discipline is honoured

The diff must NOT contain:

- A "deprecated" marker on the deleted section.
- A commented-out copy of the deleted prose (HTML comments, code
  fences, struck-through text).
- A transitional explanation in the surviving text saying what the
  protocol used to do or that it has been "superseded by" the
  dispatch skills.
- A pointer paragraph mentioning the new dispatch surface (the
  Framework Registry's existing entries already implicitly cover what
  the file does; an added "see `/praxis` and `/discovery`" sentence is
  scope creep).

The replacement is the Phase 1 dispatch skills authored upstream, not
anything in this edit's diff. Any of the patterns above is a Q1
finding.

### Q2 — Intro paragraph reads coherently after the clause removal

Read the intro paragraph at line 3 in isolation. It must:

- No longer mention "routing protocol".
- Form a grammatically complete sentence (or sentences).
- Still introduce what the file IS — the framework registry — without
  leaving a dangling "and" or a broken clause.

A grammatical break ("...the framework registry and ." with a dangling
"and") is a Q2 finding. A minimally-rephrased equivalent that
preserves the introductory function is acceptable; the generator's
handoff should name it as a deviation if it rephrased rather than
clause-excised.

### Q3 — Surviving sections are unchanged

Re-read `## Framework Registry` (and its two H3 entries) and
`## Framework and Context Convention` (and its two paragraphs). Both
must be byte-identical to their pre-edit form. Cross-check against
`git show HEAD:.frameworks/README.md` if the diff alone leaves any
doubt.

### Q4 — No surviving cross-references to the deleted section

The deleted Routing Protocol section was the target of cross-references
from other files (those are scd-2-2's and scd-2-3's deliverables to
rewrite). Within `.frameworks/README.md` itself, no surviving prose
should reference "the routing protocol", "the dispatch protocol", or
"the four-case dispatch logic". Run:

```
cd /data/projects/wp-component-editor/ && rg -ni 'dispatch protocol|four-case' .frameworks/README.md
```

Expected: zero hits. Any hit is a Q4 finding (a dangling cross-reference
to the deleted section).

### Q5 — Internal coherence and self-containment

- No half-edited paragraphs or TODO markers.
- The file makes sense end-to-end without external context.
- The Framework and Context Convention section's H2 heading is still
  preceded by an appropriate blank line (paragraph spacing
  convention).

### Qualitative Feedback Rules

- Be specific. Reference exact file paths, line numbers, and quoted
  snippets.
- Do not flag style preferences or nitpicks. Focus on the Q1-Q5
  dimensions above.
- If no issues are found, omit the feedback section and set verdict
  to `pass`.
- If issues are found, set verdict to `iterate` (or `fail` on
  iteration 3).

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| Phases S, P, Q all pass; Phase Po skipped with documented rationale; no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

**Critical rule**: On iteration 3, if issues remain, the verdict MUST
be `fail`, not `iterate`. Do not send work back to the generator after
3 evaluator cycles.

## Process Reflection

After writing the evaluator result handoff, write a brief process
reflection to
`<task-folder>/handoffs/process-reflection-evaluator.md` using the
format defined in
`.context/praxis/templates/handoff/process-reflection.md`. Focus on
tool-call friction. Do not describe what you checked or found — that
belongs in the evaluator result handoff.

## What You Do NOT Do

- Do not modify source code, project files, or the deliverable you are
  evaluating.
- Do not interpret whether findings are important or ignorable. Report
  exactly what you observed.
- Do not run git commands that modify state (stage, commit, push).
  `git diff`, `git status`, and `git log` are allowed.
- Do not summarise error output. Paste it verbatim.

## Output Format

Write the evaluator result to the handoff file path provided by the
orchestrator, using the format defined in
`.context/praxis/templates/handoff/evaluator-result.md`.
