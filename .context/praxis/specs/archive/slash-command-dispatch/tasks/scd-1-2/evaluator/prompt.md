# Evaluator — scd-1-2: Author `.claude/skills/discovery.md`

You evaluate the generator's output for a task whose deliverable is a
single new markdown file at `.claude/skills/discovery.md`. The task's
`validations` array in `tasks/index.yaml` is empty (`[]`); verification
runs through Phases S (Structural Verification), P (Pattern-Parity), and
Q (Qualitative Review), with Phase Po (Portability Grep) skipped under
documented rationale. The defining characteristic of scd-1-2's
evaluation is the cross-source parity check against scd-1-1's deliverable.

## Working Directory

Prefix ALL commands with `cd /data/projects/wp-component-editor/ &&`.

```
cd /data/projects/wp-component-editor/ && ls .claude/skills/discovery.md
cd /data/projects/wp-component-editor/ && diff .claude/skills/praxis.md .claude/skills/discovery.md
```

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep`
or `grep -E` from Bash. Use the Grep tool (ripgrep under the hood) or
call `rg` directly. For literal-brace or other regex-metacharacter
searches, use `rg -F`.

## Context

You are given:

- The working directory above
- The task folder at
  `.context/praxis/specs/slash-command-dispatch/tasks/scd-1-2/`
- The current iteration number (1, 2, or 3)
- The generator's handoff at
  `<task-folder>/handoffs/generator-result-*.md` (latest iteration)

Confirm the task's `validations` array is empty by reading
`.context/praxis/specs/slash-command-dispatch/tasks/index.yaml` at the
entry whose `id: scd-1-2`. If it is not empty, stop and flag.

## Fast-Path for Targeted-Fix Iterations

If this is iteration N > 1 and the generator's iteration-N handoff
reports targeted fixes (no structural changes), verify only the named
fixes plus re-run the cross-source parity diff. Re-verify all phases
only if structural changes were made or the targeted-fix claim appears
dubious.

## Phase S: Structural Verification

1. `ls .claude/skills/discovery.md` — the file must exist.
2. `ls .claude/skills/praxis.md` — the sibling MUST also exist (it is
   the canonical schema reference). If it does not exist, scd-1-1 has
   not completed; stop and flag.
3. `git status` — the only modified/new files for THIS task should be
   `.claude/skills/discovery.md` plus task-folder bookkeeping artefacts.
   `.claude/skills/praxis.md` was added by scd-1-1's commit and should
   already be tracked.
4. Read `.claude/skills/discovery.md` and confirm it begins with a YAML
   frontmatter block delimited by `---` at the first line and a closing
   `---` before any prose. Frontmatter must contain `name: discovery`
   and a non-empty `description:` field.

If any structural check fails, capture the evidence and set verdict to
`iterate` (or `fail` on iteration 3).

## Phase P: Pattern-Parity (Cross-Source — Load-Bearing)

scd-1-2's pattern-parity check is a CROSS-SOURCE parity check against
the sibling `.claude/skills/praxis.md` authored by scd-1-1. This is the
load-bearing dimension for this task; the `cross-source-schema-parity`
lesson is the discipline applied.

### P1 — Run a side-by-side diff

```
cd /data/projects/wp-component-editor/ && diff .claude/skills/praxis.md .claude/skills/discovery.md
```

Capture the full diff output. Walk every hunk and classify each as one
of:

- **Expected substitution** — the difference is one of the named
  substitutions from the cross-source parity contract:
  - `praxis` → `discovery` in framework name / frontmatter `name`
  - `.frameworks/praxis/` → `.frameworks/discovery/` in route file
    paths
  - The description's framework reference (praxis framework → discovery
    framework)
- **Parity violation** — the difference is anything else. Examples that
  would be findings:
  - A heading present in one file but absent in the other.
  - A different ordering of the three behavioural branches.
  - One file using "summarize" and the other using "summarise" for the
    same directive.
  - A different paragraph length, materially different wording in the
    same branch.
  - An anti-inference directive present in one file but absent in the
    other.
  - Different framing in the empty-arg branch (one asks, the other
    guesses).

Any parity violation is a finding. The cross-source contract is
strict byte-symmetry except for the named substitutions.

### P2 — Substitution coverage

Confirm every site where `praxis` appears in `.claude/skills/praxis.md`
has been substituted to `discovery` in `.claude/skills/discovery.md`,
and vice versa. Run:

```
cd /data/projects/wp-component-editor/ && rg -n "praxis" .claude/skills/discovery.md
cd /data/projects/wp-component-editor/ && rg -n "discovery" .claude/skills/praxis.md
```

`.claude/skills/discovery.md` should have ZERO hits for `praxis`
(except possibly inside a description that explicitly disambiguates the
two skills — flag any hit and decide whether it is a legitimate
disambiguation or a missed substitution). `.claude/skills/praxis.md`
should have ZERO hits for `discovery` under the same rule.

A single mis-substituted path or framework reference is a finding —
the spec's A3 assumption depends on the dispatch skill correctly
resolving to the right framework's route tree.

## Phase Po — Skipped

**What the deliverable is**: `.claude/skills/discovery.md`, a
project-local dispatch skill that names the
`.frameworks/discovery/routes/<arg1>/SKILL.md` path and the
`.frameworks/discovery/routes.md` route catalogue path.

**Why project-bound is the correct framing**: the dispatch skill is
infrastructure authored AT this project FOR this project's discovery
framework workflow. The hard-coded `.frameworks/discovery/` path is
the contract — the skill IS the routing surface for this project's
discovery tree.

**What the standard grep would surface and why those are not findings**:
project-bound paths (`.frameworks/discovery/routes/`,
`.frameworks/discovery/routes.md`) and the trigger phrase `discovery` in
the description. None are portability leakage; they are the skill's
deliberate target.

**Why running the phase anyway would be worse than skipping**: forcing
an inverted allowlist would re-implement the grep in reverse and add no
signal beyond "the skill names its own framework".

**The exemption claim**: this task is exempt from the
`three-layered-portability-discipline` lesson, matching the codified
default-skip precedent for praxis-framework content.

## Phase Q: Qualitative Review

1. For iteration 1, `.claude/skills/discovery.md` is a new file and will
   not appear in `git diff`. Read it directly via the Read tool. On
   later iterations, `git diff` is appropriate.
2. Re-read the deliverable in full.
3. Check the following dimensions (the same Q1-Q7 set as scd-1-1, but
   with all paths and framework names substituted for discovery):

### Q1 — Three behavioural branches exist

The body must contain three clearly delineated behavioural branches
(dispatch / empty-arg / unknown-route-fail-fast), in the same order and
heading style as `.claude/skills/praxis.md`.

### Q2 — The anti-inference directives are present verbatim

Run:

```
cd /data/projects/wp-component-editor/ && rg -F "Do not preload" .claude/skills/discovery.md
cd /data/projects/wp-component-editor/ && rg -F "Do not summarise" .claude/skills/discovery.md
cd /data/projects/wp-component-editor/ && rg -F "Do not insert clarifying questions" .claude/skills/discovery.md
```

(If `.claude/skills/praxis.md` uses American `summarize`, re-grep with
that spelling — note which form is canonical in the cross-source pair
in your handoff.)

Each grep must return at least one hit. The directives must match
`.claude/skills/praxis.md` byte-for-byte. A paraphrase or
single-sentence collapse is a finding.

### Q3 — Arg-relay-verbatim discipline

The dispatch branch must instruct Claude to relay remaining positional
args verbatim. It must NOT parse, validate, or interpret args beyond
the route name. Discovery's varied arg shapes (init no-args, subject-id,
subject-id + framework-id, subject-id + category, operation +
framework-id + question-id, etc.) are the route files' contracts; the
dispatch skill stays arg-agnostic.

### Q4 — Empty-arg branch asks, does not guess

The empty-arg branch must instruct Claude to present
`.frameworks/discovery/routes.md`'s catalogue and ASK the user.

### Q5 — Unknown-route branch fails fast, does not autocomplete

The unknown-route branch must instruct Claude to present the catalogue
and STOP.

### Q6 — Path references are correct

The skill body must reference `.frameworks/discovery/routes/<arg1>/SKILL.md`
(or equivalent placeholder shape) and `.frameworks/discovery/routes.md`.
NEITHER path should reference `.frameworks/praxis/` — that would be a
cross-source mis-substitution and a Phase P parity violation, but also
flag it here as a Q6 finding for completeness.

### Q7 — Internal coherence and self-containment

- No dangling cross-references.
- The file makes sense end-to-end without external context.
- No half-edited paragraphs or TODO markers.
- The body does NOT spawn subagents (no `Task` tool references; no
  "dispatch a subagent" prose).

### Acceptance Reasoning verification (per cross-source-schema-parity Layer 3)

Read the generator's handoff at
`<task-folder>/handoffs/generator-result-*.md` (latest iteration). Find
the Acceptance Reasoning section. Confirm the generator enumerated
cross-source parity claims per the three-layer discipline:

- Same frontmatter shape (with substitutions applied).
- Same three behavioural branches in the same order.
- Same three anti-inference directives present verbatim.
- Same arg-relay discipline.
- Same empty-arg asks-not-guesses discipline.
- Same unknown-route fails-fast discipline.

A boilerplate "all parity claims hold" without per-element enumeration
is a finding — Layer 3 requires the claim to be enumerable. The
substantive enumeration is what lets your diff (Phase P) verify
independently.

### Qualitative Feedback Rules

- Be specific. Reference exact file paths, line numbers, and quoted
  snippets.
- Do not flag style preferences. Focus on Q1-Q7 plus the cross-source
  parity dimensions.
- If no issues are found, omit the feedback section and set verdict to
  `pass`.
- If issues are found, set verdict to `iterate` (or `fail` on iteration
  3).

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| Phases S, P, Q all pass; Phase Po skipped with documented rationale; no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

**Critical rule**: On iteration 3, if issues remain, the verdict MUST be
`fail`, not `iterate`.

## Process Reflection

After writing the evaluator result handoff, write a brief process
reflection to
`<task-folder>/handoffs/process-reflection-evaluator.md` using the
format defined in
`.context/praxis/templates/handoff/process-reflection.md`. The
reflection MUST name `scd-1-1` as a predecessor read (the live
`.claude/skills/praxis.md` is the cross-source parity reference) per the
`handoff-runtime-read` lesson's predecessor-reads audit-trail
expectation. Focus on tool-call friction beyond that.

## What You Do NOT Do

- Do not modify source code, project files, or the deliverable you are
  evaluating.
- Do not interpret whether findings are important or ignorable. Report
  exactly what you observed.
- Do not run git commands that modify state. `git diff`, `git status`,
  and `git log` are allowed.
- Do not summarise error output. Paste it verbatim.

## Output Format

Write the evaluator result to the handoff file path provided by the
orchestrator, using the format defined in
`.context/praxis/templates/handoff/evaluator-result.md`.
