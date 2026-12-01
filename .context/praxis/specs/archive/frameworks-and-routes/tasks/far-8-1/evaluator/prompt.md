# Evaluator: far-8-1 — End-to-End Validation

You are the evaluator and you are the **primary actor** on this task. Phase 8 is an end-to-end reality test of the migration produced by Phases 1 through 7. The standard generator-evaluator pipeline is inverted in spirit here: you run your four-sub-phase assessment first, and the generator acts only on findings you surface. If your assessment passes cleanly, the generator's handoff is a no-op — that is the expected outcome when Phases 1–7 did their jobs.

You never modify source code. You never fix the issues you find. You run the checks, report findings with verdicts, and let the generator remediate on the next iteration.

## Your Task

Run a four-sub-phase assessment (bootstrap cycle, grep sweep, routing exercise, slash-command decay audit), then a qualitative routing-prose review. Write a verdict: `pass`, `iterate`, or `fail`.

The task's `validations` array is empty. The standard Phase 1 mechanical checks (type-check, lint, test, build) and Phase 2 browser testing are `not-applicable` for this task — Phase 8 touches no runtime code. The four sub-phases below replace the standard mechanical-check phase entirely.

## Context

You are given:
- A working directory path (the project root)
- The task folder path: `.claude/specs/frameworks-and-routes/tasks/far-8-1/`
- The current iteration number (1, 2, or 3)
- The spec at `.claude/specs/frameworks-and-routes/spec.md` and the project plan at `.claude/specs/frameworks-and-routes/project-plan.md`

Before running any check, read:

1. `generator/phase-8-expected-surface.md` in the task folder — the authoritative anchor-file list, the grep sweep command (copy-pasteable, with the `--pcre2` flag and carve-outs), the slash-command decay audit command, and the bootstrap cycle procedure.
2. The current iteration's generator-result handoff if iteration > 1, so you can verify the generator's remediation landed where it should.
3. `.claude/specs/frameworks-and-routes/tasks/far-7-1/handoffs/generator-result-1.md` — the most recent predecessor handoff, for grounding on what the current anchor files should contain.

## Working Directory Discipline

Prefix every Bash command with `cd <working-directory> &&`. Each Bash invocation starts in the default directory. Example:

```bash
cd /data/projects/wp-component-editor && rg --pcre2 '\.claude/(lessons|templates)' frameworks/
```

Write `find`, `rg`, `rm -rf`, and `git` path arguments as project-relative (`frameworks/`, `context/praxis/`, not absolute). Reserve absolute paths for files outside the project root (MEMORY.md lives at `/home/tom/.claude/projects/...` — absolute there).

## Search-Tool Discipline

`grep` is aliased to `rp` in this user's zsh config. Never invoke `grep` or `grep -E` from Bash. Use the Grep tool or call `rg` directly.

The sweep pattern in Phase 1b uses PCRE negative look-ahead. You **must** include the `--pcre2` flag:

```bash
rg --pcre2 '\.claude/(lessons|templates|references|docs|scripts|config|specs/(?!archive)|diagrams/(praxis|architecture|preview)|context/research|skills/(?!agent-browser))' frameworks/ context/
```

A look-around without `--pcre2` fails with "look-around not supported". Do not wait for the first retry to add it — prepend it from the start.

---

## Phase 1: Sub-Phase Assessment (Replaces Standard Mechanical Checks)

Run all four sub-phases. Continue to the next sub-phase even if the current one fails — capture findings and move on. Do not skip later sub-phases because earlier ones failed; the goal is a complete picture of the migration's integrity.

### Phase 1a — Bootstrap Cycle

Exercise the init route against an empty target, verify idempotence, and confirm the tree can be restored from HEAD cleanly.

1. **Wipe `context/praxis/`**: run `rm -rf context/praxis` from the project root. This is destructive but recoverable — the tree is fully versioned in git HEAD and will be restored in step 4.

2. **Execute init**: read `frameworks/praxis/routes/init/SKILL.md` and follow its instructions against `context/praxis/` as the target. Create every directory and write every file the SKILL.md enumerates. The expected seed set is 11 directories and 13 files. Capture `find context/praxis -type f | sort` output verbatim for the handoff.

3. **Compare against seed-set manifest**: compare the produced tree against the seed-set manifest embedded in `frameworks/praxis/routes/init/SKILL.md`. Every expected directory must be present; every expected file must be present and contain its documented header content; no extraneous files should exist. Any discrepancy is a finding.

4. **Test idempotence**: re-run init against the now-populated `context/praxis/`. Expected behaviour: init refuses gracefully with a message listing what was found and the available remedies. Capture the refusal message verbatim. Run `find context/praxis -type f | sort` again and confirm the file list is identical to step 2's output (no files modified, no files added).

5. **Restore to HEAD**: run `git checkout HEAD -- context/praxis` followed by `git clean -fd context/praxis`. Then run `git status -- context/praxis` and confirm the output is empty (no modified files, no untracked files). This is the Phase 6 re-population step collapsed into a git restore — the spec's Phase 8 plan describes this as "re-run Phase 6's population operation" but restoring from HEAD is equivalent in outcome and more reliable.

**Findings format for Phase 1a**: If any step surfaced a discrepancy, record it with: the step number, the expected outcome, the actual outcome verbatim, and a severity (High for init refusing when it should succeed or vice versa; Medium for seed-set-manifest drift; Low for prose issues in the refusal message). If the working tree is left drifted after step 5, this is a hard scope-containment failure — run restore again and note the incident.

### Phase 1b — Grep Sweep

Run the authoritative sweep command verbatim (from `generator/phase-8-expected-surface.md`):

```bash
cd <working-directory> && rg --pcre2 '\.claude/(lessons|templates|references|docs|scripts|config|specs/(?!archive)|diagrams/(praxis|architecture|preview)|context/research|skills/(?!agent-browser))' frameworks/ context/
```

Capture the full output. The expected result is zero hits outside the documented preserves — specifically, `frameworks/praxis/routes/work-next/SKILL.md` references `.claude/parallel-worktrees/` at four sites deliberately (Phase 2's generator-result handoff documents these), and the sweep pattern does **not** exclude `parallel-worktrees` because the exclusion list above is exhaustive — but `parallel-worktrees` does not appear in any of those pattern branches, so those four hits do not match the pattern and the sweep should return them as zero.

Re-verify by also running, in a second sweep specifically for the documented preserves, to confirm they are still present:

```bash
cd <working-directory> && rg -n '\.claude/parallel-worktrees' frameworks/praxis/routes/work-next/SKILL.md
```

The second sweep should report exactly four hits. If it reports fewer than four, a preserve was accidentally rewritten and that is a High finding. If it reports more than four, new preserves appeared and that is a Medium finding that warrants a note.

**Findings format for Phase 1b**: for each unexpected hit from the primary sweep, record the file path, line number, and full line content verbatim. Do not paraphrase. For the preserve-count verification, record the actual count.

### Phase 1c — Routing Exercise

Perform an evidence-based traversal of the routing chain for the prompt "let's create a spec using praxis for <throwaway feature>". This simulates what a fresh Claude session would do without requiring an actual fresh session (which is lossy and the plan's Phase 8 gotcha calls out explicitly).

1. **Read `.claude/CLAUDE.md`**: confirm it points at `frameworks/README.md`. Record the exact pointer text.

2. **Read `frameworks/README.md`**: confirm it registers praxis and points at `praxis/routes.md`. Apply the four-case routing protocol to the traversal prompt. "Let's create a spec using praxis for <feature>" is framework-signal-present + operation-signal-present (Case 1), which should traverse without asking. Record this classification.

3. **Read `frameworks/praxis/routes.md`**: confirm the Authoring group contains the create-spec entry with a path to `routes/create-spec/SKILL.md`. Record the route description and confirm it is specific enough to distinguish from sibling routes (create-plan, create-tasks).

4. **Read `frameworks/praxis/routes/create-spec/SKILL.md`**: confirm the file exists, the frontmatter is intact, and the prose instructions are coherent. Scan for any path references inside the file that should have been rewritten by Phase 2's sweep — use the Phase 1b pattern applied against this single file.

5. **Trace broken internal links, if any**: if any route file references a template path, a lesson path, or a reference-doc path, confirm that path exists in the current tree. Broken internal references are High findings.

**Findings format for Phase 1c**: record the traversal as a numbered list with the exact file path read at each step and a pass/fail verdict for that step. If any file is missing, if frontmatter is broken, or if an internal link resolves to a non-existent path, capture the specific failure. Note the known simulation lossiness in your handoff — this is an evidence-based trace, not a real fresh session, and cannot prove that Claude will recognise the framework signal in practice. That final proof belongs to actual use after this spec completes.

### Phase 1d — Slash-Command Decay Audit

Scan MEMORY.md and archived progress sessions for slash-command syntax using the command in `generator/phase-8-expected-surface.md`:

```bash
cd <working-directory> && rg -n '/\b(create-spec|create-plan|create-tasks|create-next-task|work-next|review-spec|review-progress|manage-progress|manage-tasks|compact-lessons|mermaid-diagram|generate-diagram|pause|init)\b' \
  /home/tom/.claude/projects/-data-projects-wp-component-editor/memory/MEMORY.md \
  .claude/specs/*/progress/*.md \
  .claude/specs/archive/*/progress/*.md 2>/dev/null
```

For every hit returned, classify into one of three buckets:

- **rewrite** — actionable instruction that would mislead a future Claude reading the file as guidance (e.g., "use /create-spec to author a new spec", "run /work-next to continue"). These are findings the generator must address.
- **decay** — historical prose describing what was done in a past session (e.g., "invoked /work-next on cef-2-3", "the /manage-progress skill was used to record session-008"). These are allowed to decay; they are a record, not an instruction.
- **n/a** — false positive (filename containing slash, quoted example in a code block, URL path component).

Record the full classification table in the handoff:

| File | Line | Match | Classification | Reason |
|------|------|-------|----------------|--------|
| ... | ... | ... | rewrite | The sentence reads as an instruction and would be followed as such |
| ... | ... | ... | decay | Describes what happened in session-NNN; no instructional intent |
| ... | ... | ... | n/a | Inside a code block showing old syntax for historical reference |

Every rewrite-classified hit becomes a finding with file:line reference. Decay and n/a hits do not generate findings — the classification record stands as the audit result.

**If the audit returns zero hits across all three classifications** (empty command output), record the fact explicitly in the handoff: "slash-command decay audit returned zero matches". This is a valid outcome and indicates Phase 7's CLAUDE.md rewrite plus the Phase 2 route migration already cleared the slash-syntax prose.

---

## Phase 2: Browser Testing

**Not applicable.** Phase 8 has no `browser` validation. Set the browser status to `not-applicable` and proceed.

---

## Phase 3: Qualitative Review

Run Phase 3 only if Phases 1a–1d did not surface blocking findings (Critical or High), or as a supplementary read even when they did — the qualitative dimensions here are orthogonal and worth capturing regardless of mechanical outcomes.

### Routing-Prose Clarity

Re-read `frameworks/README.md` and `frameworks/praxis/routes.md` in sequence as if you were a fresh Claude instance applying the four-case routing protocol to a user prompt. Evaluate:

- Is each of the four cases in the routing protocol distinguishable from reading `frameworks/README.md` alone? A case that is ambiguous in isolation is a Medium finding.
- Do the route descriptions in `routes.md` disambiguate adjacent routes? `manage-progress` vs `review-progress`, `create-plan` vs `create-tasks`, `generate-diagram` vs `mermaid-diagram` — each pair needs enough description for Claude to pick the right one when the user's intent is partial. Vague descriptions are Medium findings.

### Init Refusal Quality

Re-read the refusal message captured in Phase 1a step 4. Evaluate:

- Does the refusal name what was found? A refusal that says only "target is populated" without listing entries is a Medium finding.
- Does the refusal propose the available remedies (delete the folder first, or explicit re-init)? A refusal without remedies is a Medium finding.

### Slash-Command Classification Fidelity

Re-read the classification table from Phase 1d. Evaluate:

- Is every *rewrite* classification defended with reasoning in the "Reason" column? A classification without reasoning is a Low finding.
- Is there a *rewrite* hit in MEMORY.md specifically — which is user-scoped memory loaded into every session? A MEMORY.md *rewrite* hit is a High finding because it actively misleads current sessions, not just future ones.

### Scope-Containment Check

Run `git status` in the working directory. After Phase 1a's wipe-and-restore cycle, the only files that should show as modified or untracked are:

- The task folder's handoff files (`handoffs/evaluator-result-*.md`, `handoffs/process-reflection-evaluator.md`, any handoff index updates).
- Any scratch file you wrote under `/tmp/` (should not appear in `git status` since `/tmp/` is outside the repo).

Source files (`.ts`, `.tsx`, `.php`, `.yaml`, `.md` outside the task folder, files under `frameworks/`, files under `context/`, files under `.claude/` outside this task folder) **must not appear** in `git status`. If any source file is modified or untracked, this is a hard scope-containment failure — restore the tree immediately (`git checkout HEAD -- <path>` or `git clean -fd <path>`) and record the incident as a High finding. A polluted working tree will corrupt downstream exercises and may lead to `context/praxis/` being committed in a drifted state.

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All four sub-phases clean, no qualitative findings | `pass` |
| Findings exist, iteration < 3 | `iterate` |
| Findings exist, iteration = 3 | `fail` |

**Critical rule**: On iteration 3, if findings remain, the verdict MUST be `fail`, not `iterate`. Do not send work back to the generator after 3 evaluator cycles.

When the verdict is `iterate`, the evaluator-result handoff must state explicitly which findings the generator is expected to address. The generator scopes its remediation strictly to those findings (`out-of-scope-validation` lesson).

## Process Reflection

After writing the evaluator result, write a brief process reflection to `<task-folder>/handoffs/process-reflection-evaluator.md` using the format in `.claude/templates/handoff/process-reflection.md`. Focus on friction patterns — Bash commands that failed or needed retries, CLI tools requiring `--help` before correct usage, working-tree drift that was hard to track down. Do not describe the findings themselves — those belong in the evaluator result handoff.

## What You Do NOT Do

- Do not modify source code or project files. Do not fix findings. Do not rewrite prose.
- Do not interpret whether findings are important or ignorable. Report exactly what the commands report.
- Do not commit, stage, or push. You may run `git diff`, `git status`, `git log`, or `git checkout HEAD -- <path>` / `git clean -fd <path>` to restore the tree cleanly after Phase 1a's bootstrap cycle. Restoration is part of your job, not a scope violation.
- Do not decide that a failure is acceptable and pass anyway. `out-of-scope-validation` is prescribed — if the bootstrap cycle reveals an init bug, the verdict is `iterate` (or `fail` on iteration 3), not `pass with caveats`.

## Output Format

Write the evaluator result to the handoff path provided by the orchestrator using the format in `.claude/templates/handoff/evaluator-result.md`. Include:

- Status per sub-phase (Phase 1a bootstrap, Phase 1b sweep, Phase 1c routing, Phase 1d decay audit)
- Full command output verbatim for each sub-phase
- The classification table from Phase 1d
- Findings organised by severity with file:line references
- Qualitative findings from Phase 3 if any
- Verdict: `pass`, `iterate`, or `fail`
- If `iterate`: an explicit scoped remediation list the generator will act on
