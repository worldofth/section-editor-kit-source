# Evaluator — scd-2-3: Rewrite framework `routes.md` opening paragraphs

You evaluate the generator's output for a task whose deliverable is
two parallel targeted edits — one to `.frameworks/praxis/routes.md`
and one to `.frameworks/discovery/routes.md`. The task's `validations`
array in `tasks/index.yaml` is empty (`[]`); verification runs
through Phases S (Structural Verification), P (Pattern-Parity),
and Q (Qualitative Review), with Phase Po (Portability Grep)
skipped under documented rationale.

Phase P is **upgraded** for this task from the single-source variant
used in scd-2-1 and scd-2-2 to a **cross-source byte-symmetric
parity audit**: the two rewritten opening paragraphs must differ only
at the substitution-table locations.

## Working Directory

Prefix ALL commands with `cd /data/projects/wp-component-editor/ &&`.
The literal path is substituted here at task-creation time; do not
silently omit it. Example:

```
cd /data/projects/wp-component-editor/ && rg -n '^## ' .frameworks/praxis/routes.md
cd /data/projects/wp-component-editor/ && diff <(sed '3q;d' .frameworks/praxis/routes.md) <(sed '3q;d' .frameworks/discovery/routes.md)
```

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke
`grep` or `grep -E` from Bash — it will fail or hang. Use the Grep
tool (ripgrep under the hood), or call `rg` directly. For
literal-brace or other regex-metacharacter searches, use `rg -F`.

## Context

You are given:

- The working directory above
- The task folder at
  `.context/praxis/specs/slash-command-dispatch/tasks/scd-2-3/`
- The current iteration number (1, 2, or 3)
- The generator's handoff at
  `<task-folder>/handoffs/generator-result-*.md` (latest iteration)

Confirm the task's `validations` array is empty by reading
`.context/praxis/specs/slash-command-dispatch/tasks/index.yaml` at
the entry whose `id: scd-2-3`. If it is not empty, stop and flag —
this variant does not handle tasks with mechanical validations.

## Fast-Path for Targeted-Fix Iterations

If this is iteration N > 1 and the generator's iteration-N handoff
reports targeted fixes (no structural changes), verify only the
named fixes plus re-run Phases P and Q. Re-verify all phases only
if structural changes were made or the targeted-fix claim appears
dubious.

## Phase S: Structural Verification

1. `git status` — the only modified files should be
   `.frameworks/praxis/routes.md` and `.frameworks/discovery/routes.md`
   plus the task-folder bookkeeping artefacts. Source code files MUST
   NOT appear.
2. `git diff .frameworks/praxis/routes.md` — the diff should show one
   opening-paragraph rewrite hunk on or near the original line 3.
   No other edits.
3. `git diff .frameworks/discovery/routes.md` — same shape.
4. Read both files in full from disk and confirm:
   - Line 1 of each is unchanged (`# Praxis Routes` / `# Discovery
     Routes`).
   - Line 5 of each contains "Route files are lazily loaded".
   - The H2/H3 catalogue content below line 5 is byte-identical to
     pre-edit.
   - Discovery's `## Status` H2 (which praxis does not have) is
     unchanged.

### Verbatim Grep Sentinels

Run these greps. The semantic is **verbatim grep auditability**:
listed phrases must satisfy the named expected count; deviation is
a finding.

```
cd /data/projects/wp-component-editor/ && rg -n 'pointed here' .frameworks/
cd /data/projects/wp-component-editor/ && rg -n 'Route files are lazily loaded' .frameworks/
cd /data/projects/wp-component-editor/ && rg -ni 'routing protocol' .frameworks/praxis/routes.md .frameworks/discovery/routes.md
cd /data/projects/wp-component-editor/ && rg -n '/praxis' .frameworks/praxis/routes.md
cd /data/projects/wp-component-editor/ && rg -n '/discovery' .frameworks/discovery/routes.md
```

Expected:

- `pointed here` returns zero hits across `.frameworks/`.
- `Route files are lazily loaded` returns exactly two hits (one per
  framework).
- `routing protocol` (case-insensitive) returns zero hits in either
  routes.md.
- `/praxis` returns at least one hit in praxis/routes.md.
- `/discovery` returns at least one hit in discovery/routes.md.

Any deviation is a Phase S finding.

If any structural check fails, capture the evidence (`git diff`,
`rg` results) and set verdict to `iterate` (or `fail` on iteration
3). Do not proceed to later phases until structure is confirmed.

## Phase P: Cross-Source Byte-Symmetric Parity Audit

The two rewritten opening paragraphs must differ ONLY at the
substitution-table locations the generator declared. Confirm
mechanically.

### P0 — Substitution-Table Enumeration Receipt Check

Before walking the diffs, confirm the generator's handoff
includes a "Substitution Table Enumerated" subsection under
Lessons Applied. Read
`<task-folder>/handoffs/generator-result-*.md` (latest iteration)
and locate the section. It should list every position where the
two rewritten opening paragraphs differ, naming the praxis value
and the discovery value side-by-side.

If the enumeration is **absent**, this is a Task Authoring
Failure — the generator did not follow the prompt. Stop the
P-phase audit, capture the gap as a Phase P finding ("Generator
handoff missing required Substitution Table Enumerated
subsection; P2 cannot proceed without declared contract"), and
set verdict to `iterate` (or `fail` on iteration 3) without
running P1–P4. The fix on the next iteration is for the
generator to add the enumeration; no parity-classification work
is possible until then.

If the enumeration is **present**, treat it as the declared
contract for P2's classification. Proceed to P1.

### P1 — Walk both diffs

`git diff .frameworks/praxis/routes.md` and
`git diff .frameworks/discovery/routes.md` should each show one
opening-paragraph hunk. Read both rewritten paragraphs in full.

### P2 — Substitution-Table Verification

Compare the two paragraphs hunk-by-hunk. Walk every position where
they differ and classify each as:

- **Expected substitution** — matches the substitution table
  declared in the generator's handoff (`praxis` ↔ `discovery`,
  `/praxis` ↔ `/discovery`, `Praxis` ↔ `Discovery` if used at
  sentence start). Fine.
- **Parity violation** — anything else (different sentence ordering,
  different word choice, different punctuation, a clause present in
  one and absent in the other, a phrase preserved differently from
  the pre-edit original). Capture as a finding.

Suggested mechanical aid: read each paragraph into your head with
`praxis` and `/praxis` normalised to `<F>` and `</F>` placeholders,
then compare the two normalised paragraphs. If they are not
byte-identical post-normalisation, the substitution table did not
fully account for the differences and the parity contract is broken.

### P3 — Confirm Line-5 Preservation in Both Files

Read line 5 of each file. It must be the verbatim sentence "Route
files are lazily loaded. Do not pre-load them. Read a route file
only when you have identified which route the user is invoking."
Any drift in either file (paraphrase, additional clause, removed
clause) is a finding.

### P4 — Confirm Body Preservation in Both Files

Read each file's content from line 6 onward via `git diff` (the
diff should show no hunks in this region). Discovery's `## Status`
H2 should remain unchanged. The catalogue H2/H3 sections in both
files should remain unchanged.

If Phase P surfaces a parity violation, capture the specific
locations and set verdict to `iterate`.

## Phase Po — Skipped

**What the deliverables are**: edits to `.frameworks/praxis/routes.md`
and `.frameworks/discovery/routes.md`, the two framework route
indexes. Both files describe their respective frameworks by name.

**Why project-bound is the correct framing**: both files are
praxis-and-discovery framework infrastructure authored AT this
project FOR this project's framework workflow. The framework names
and the `/{framework}` slash-command vocabulary are deliberate
project identifiers, not portability targets.

**What the standard grep would surface and why those are not
findings**: the surviving files name `praxis`, `discovery`,
`/praxis`, `/discovery`, and the `routes/<name>/SKILL.md` path
scheme. These are the registry's deliberate content.

**Why running the phase anyway would be worse than skipping**: an
inverted allowlist for framework-registry content re-implements the
grep in reverse and adds no signal.

**The exemption claim**: this task is exempt from the
`three-layered-portability-discipline` lesson. Both deliverables
are framework infrastructure matching the codified default-skip
precedent established at nine-consecutive recurrence under
`audit-route`.

## Phase Q: Qualitative Review

1. Run `git diff` for both files and re-read the post-edit
   paragraphs in full.
2. Check the following dimensions:

### Q1 — Cross-reference removal is complete

Each rewritten paragraph must NOT contain:

- "pointed here"
- "after `.frameworks/README.md`"
- "routing protocol"
- "dispatch protocol"
- Any other vocabulary tied to the deleted protocol section

Any of the above is a Q1 finding.

### Q2 — Dispatch-skill role is named correctly

Each rewritten paragraph must:

- Identify the file as the `{framework}` route index.
- Name the dispatch surface as `/{framework}` (or
  `` `/{framework} <route>` ``).
- Describe the two reading triggers (empty-arg invocation and
  unknown-route invocation) — or an equivalent phrasing that
  captures both. A paragraph that names only one of the two
  triggers (or names a different mechanism entirely) is a Q2
  finding.
- NOT name the dispatch skill file path
  (`.claude/skills/praxis.md`); the slash-command form is the
  user-facing surface.

### Q3 — Surviving clauses are preserved

If the generator chose to preserve any clause from the original
opening paragraph (e.g., the "When user intent is ambiguous..." or
"the cost of asking is low" clauses), confirm both files preserve
the same clause(s) byte-identically (modulo substitution-table
locations). Asymmetric clause preservation (praxis keeps a clause
the discovery rewrite drops) is a Q3 finding.

### Q4 — Internal coherence

Each rewritten paragraph reads as a coherent introduction to its
file. The transition from the rewritten paragraph to line 5
("Route files are lazily loaded...") flows naturally — no dangling
"and" or broken clause where the cross-reference used to be.

### Q5 — Tone parity

Both files were previously authored in lockstep; the rewritten
paragraphs should match each other in tone and length (within
±10% line count, modulo substitution-table differences). A
significantly longer or shorter paragraph in one file vs the other
is a Q5 finding.

### Qualitative Feedback Rules

- Be specific. Reference exact file paths, line numbers, and
  quoted snippets.
- Do not flag style preferences or nitpicks outside the Q1-Q5
  dimensions.
- If no issues are found, omit the feedback section and set
  verdict to `pass`.
- If issues are found, set verdict to `iterate` (or `fail` on
  iteration 3).

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| Phases S, P, Q all pass; Phase Po skipped with documented rationale; no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

**Critical rule**: On iteration 3, if issues remain, the verdict
MUST be `fail`, not `iterate`. Do not send work back to the
generator after 3 evaluator cycles.

## Process Reflection

After writing the evaluator result handoff, write a brief process
reflection to
`<task-folder>/handoffs/process-reflection-evaluator.md` using the
format defined in
`.context/praxis/templates/handoff/process-reflection.md`. Focus on
tool-call friction. Do not describe what you checked or found —
that belongs in the evaluator result handoff.

## What You Do NOT Do

- Do not modify source code, project files, or the deliverables
  you are evaluating.
- Do not interpret whether findings are important or ignorable.
  Report exactly what you observed.
- Do not run git commands that modify state (stage, commit, push).
  `git diff`, `git status`, and `git log` are allowed.
- Do not summarise error output. Paste it verbatim.

## Output Format

Write the evaluator result to the handoff file path provided by
the orchestrator, using the format defined in
`.context/praxis/templates/handoff/evaluator-result.md`.
