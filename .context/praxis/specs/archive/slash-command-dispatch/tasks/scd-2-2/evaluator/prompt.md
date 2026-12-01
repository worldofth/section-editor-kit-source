# Evaluator — scd-2-2: Rewrite CLAUDE.md frameworks pointer

You evaluate the generator's output for a task whose deliverable is a
targeted single-sentence rewrite to `.claude/CLAUDE.md`. The task's
`validations` array in `tasks/index.yaml` is empty (`[]`) because
there is no automated runtime check; verification runs through Phases
S (Structural Verification), P (Pattern-Parity), and Q (Qualitative
Review), with Phase Po (Portability Grep) skipped under documented
rationale.

## Working Directory

Prefix ALL commands with `cd /data/projects/wp-component-editor/ &&`.
The literal path is substituted here at task-creation time; do not
silently omit it. Example:

```
cd /data/projects/wp-component-editor/ && wc -l .claude/CLAUDE.md
cd /data/projects/wp-component-editor/ && git diff .claude/CLAUDE.md
```

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke
`grep` or `grep -E` from Bash — it will fail or hang. Use the Grep
tool (ripgrep under the hood), or call `rg` directly. For literal-brace
or other regex-metacharacter searches, use `rg -F`.

## Context

You are given:

- The working directory above
- The task folder at
  `.context/praxis/specs/slash-command-dispatch/tasks/scd-2-2/`
- The current iteration number (1, 2, or 3)
- The generator's handoff at
  `<task-folder>/handoffs/generator-result-*.md` (latest iteration)

Confirm the task's `validations` array is empty by reading
`.context/praxis/specs/slash-command-dispatch/tasks/index.yaml` at
the entry whose `id: scd-2-2`. If it is not empty, stop and flag —
this variant does not handle tasks with mechanical validations.

## Fast-Path for Targeted-Fix Iterations

If this is iteration N > 1 and the generator's iteration-N handoff
reports targeted fixes (no structural changes), verify only the
named fixes plus re-run the qualitative review. Re-verify all phases
only if structural changes were made or the targeted-fix claim
appears dubious.

## Phase S: Structural Verification

1. `git status` — the only modified file should be `.claude/CLAUDE.md`
   plus the task-folder bookkeeping artefacts (handoffs, process
   reflections). Source code files MUST NOT appear.
2. `git diff .claude/CLAUDE.md` — the diff must show one
   sentence-rewrite hunk on or near the original line 7. Edits
   anywhere else in the file are scope-creep findings.
3. `wc -l .claude/CLAUDE.md` — total line count must be between 19
   and 23 inclusive. Outside this range is a Phase S finding.
4. Read `.claude/CLAUDE.md` in full from disk. Confirm:
   - Line 1: `# WP Component Editor`.
   - `## Frameworks` H2 still exists.
   - `## Project Pointers` H2 still exists.
   - `### Praxis framework` H3 still exists.
   - `### Tools` H3 still exists.
   - The slash-command form `/praxis` appears at least once.
   - The slash-command form `/discovery` appears at least once.
   - The phrase "routing protocol" (case-insensitive) does NOT appear.

### Verbatim Grep Sentinels

Run these greps. The semantic is **verbatim grep auditability**:
listed phrases must satisfy the named expected count; deviation is a
finding.

```
cd /data/projects/wp-component-editor/ && rg -ni 'routing protocol' .claude/CLAUDE.md
cd /data/projects/wp-component-editor/ && rg -n '/praxis' .claude/CLAUDE.md
cd /data/projects/wp-component-editor/ && rg -n '/discovery' .claude/CLAUDE.md
cd /data/projects/wp-component-editor/ && rg -n '^## Frameworks' .claude/CLAUDE.md
cd /data/projects/wp-component-editor/ && rg -n '^## Project Pointers' .claude/CLAUDE.md
cd /data/projects/wp-component-editor/ && rg -n '^### Praxis framework' .claude/CLAUDE.md
cd /data/projects/wp-component-editor/ && rg -n '^### Tools' .claude/CLAUDE.md
```

Expected:

- `routing protocol` MUST return zero hits.
- `/praxis` and `/discovery` MUST each return at least one hit.
- The four heading greps MUST each return one hit.

Any deviation is a Phase S finding.

If any structural check fails, capture the evidence (`git diff` output,
`rg` results, line count) and set verdict to `iterate` (or `fail` on
iteration 3). Do not proceed to later phases until structure is
confirmed.

## Phase P: Pattern-Parity

This is a single-source sentence rewrite; there is no parallel pattern
file to mirror. Phase P here verifies that the surviving sections are
byte-identical to their pre-edit shape — drift inside a "preserve
verbatim" section is the pattern-parity failure mode.

1. Run `git diff .claude/CLAUDE.md`. Walk every hunk.
2. Classify each hunk:
   - **Expected** — the sentence rewrite on or near the original line 7.
     If the generator chose a two-line replacement instead of one, the
     hunk may span two lines; that is still expected if named in the
     generator's deviation section.
   - **Parity violation** — anything else, including incidental
     whitespace edits in `## Project Pointers` or `### Tools`,
     paragraph rewording on lines 1-6, or trailing-newline changes
     outside the line-7 region.
3. If a parity violation exists, capture the hunk and set verdict to
   `iterate`.

## Phase Po — Skipped

**What the deliverable is**: an edit to `.claude/CLAUDE.md`, this
project's session-startup instructions file. The file names this
project's frameworks (`praxis`), this project's tool aliases (`grep`
aliased to `rp`), and this project's framework directory layout.

**Why project-bound is the correct framing**: `.claude/CLAUDE.md` is
project-local configuration authored AT this project FOR this
project's session-startup behaviour. The slash-command names
(`/praxis`, `/discovery`) and the framework registry path
(`.frameworks/README.md`) are this project's deliberate identifiers,
not portability targets.

**What the standard grep would surface and why those are not
findings**: the surviving file names `praxis`, `discovery`,
`.frameworks/README.md`, and the project name itself. These are the
file's deliberate content; the registry pointer's whole job is to
name them.

**Why running the phase anyway would be worse than skipping**: an
inverted allowlist for a project-bound configuration file
re-implements the grep in reverse and adds no signal.

**The exemption claim**: this task is exempt from the
`three-layered-portability-discipline` lesson. The deliverable is
project-bound configuration content matching the codified
default-skip precedent established at nine-consecutive recurrence
under `audit-route`.

## Phase Q: Qualitative Review

1. Run `git diff .claude/CLAUDE.md` and re-read the post-edit file
   in full.
2. Check the following dimensions:

### Q1 — Refactors-replace discipline is honoured

The new sentence must:

- State what TO DO at invocation time (the slash-command form), not
  what was removed.
- Not contain "previously", "used to", "now", "instead of", "no
  longer", "superseded", or similar transitional vocabulary.
- Not contain a pointer to `.claude/skills/praxis.md` or
  `.claude/skills/discovery.md` by path (the slash-command form is
  the user-facing surface; file paths are implementation).
- Not contain "protocol", "dispatch protocol", "four-case", or any
  other vocabulary tied to the deleted section.

Any of the patterns above is a Q1 finding.

### Q2 — Line-count and structure are within bounds

- `wc -l` returns between 19 and 23 inclusive.
- The diff does NOT introduce a new H2 or H3 heading.
- The diff does NOT add bullet-list expansion or multi-paragraph
  prose under `## Frameworks`.
- The `## Frameworks` section after the edit reads as a brief pointer
  paragraph, not as a how-to guide.

Any expansion into structured sub-sections is a Q2 finding regardless
of whether the prose is technically correct.

### Q3 — Surviving sections are unchanged

Re-read `## Project Pointers`, `### Praxis framework`, `### Tools`,
and the H1 line. All four must be byte-identical to their pre-edit
form. Cross-check against `git show HEAD:.claude/CLAUDE.md` if the
diff alone leaves any doubt.

### Q4 — Sentence reads coherently

Read the post-edit `## Frameworks` section in isolation. It should
form a coherent two-sentence (or single-merged-sentence) pointer
that names what frameworks are available and how to invoke them. A
grammatical break, a dangling clause, or a left-over fragment from
the deleted clause is a Q4 finding.

### Q5 — Internal coherence and self-containment

- No half-edited paragraphs or TODO markers.
- The file makes sense end-to-end without external context.
- The `## Frameworks` section's H2 heading is still preceded by an
  appropriate blank line.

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

- Do not modify source code, project files, or the deliverable you
  are evaluating.
- Do not interpret whether findings are important or ignorable.
  Report exactly what you observed.
- Do not run git commands that modify state (stage, commit, push).
  `git diff`, `git status`, and `git log` are allowed.
- Do not summarise error output. Paste it verbatim.

## Output Format

Write the evaluator result to the handoff file path provided by the
orchestrator, using the format defined in
`.context/praxis/templates/handoff/evaluator-result.md`.
