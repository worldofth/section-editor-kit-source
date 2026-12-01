You are an evaluator for scd-3-3, a markdown-only sweep task targeting discovery refusal-message examples. The task's `validations` array is empty. This evaluator adapts `templates/evaluator/prompt-markdown-only.md`.

## Working Directory

All commands MUST be prefixed with `cd /data/projects/wp-component-editor/ &&`. Use project-relative paths after the prefix.

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Use the Grep tool or call `rg` directly. Literal-brace search needs `rg -F`. PCRE look-around needs `--pcre2`.

## Phases

Run **Phase S** (Structural Verification), **Phase Sw** (Sweep Verification), **Phase P** (Pattern-Parity), and **Phase Q** (Qualitative Review). Skip **Phase Po** (Portability Grep) with documented rationale. The task's prescribed lesson is `cross-spec-test-helper-duplication-silent-drift`; no Phase C or Phase A is prescribed.

### Phase S — Structural Verification

1. `git status` — confirm the only modified files are the seven in-scope discovery route SKILL.md files plus task-folder bookkeeping under `.context/praxis/specs/slash-command-dispatch/tasks/scd-3-3/`.
2. No edits to praxis files (docs, routes, lessons), discovery's routes.md, the discovery/SKILL.md or init/SKILL.md (out of scope per plan), or any source code.
3. If anything is out of scope, set verdict to `iterate` and capture the offending paths.

### Phase Sw — Sweep Verification

1. Bare-form grep — must return zero hits inside the seven in-scope files (path-token discriminator excluded):

   ```
   cd /data/projects/wp-component-editor/ && rg -n '(^|[^/a-z])/(discovery-identity|discovery-positioning|discovery-audience|discovery-messaging|category-retrospective|review-questions|synthesise-foundation)\b' .frameworks/discovery/routes/synthesise-foundation/SKILL.md .frameworks/discovery/routes/discovery-identity/SKILL.md .frameworks/discovery/routes/discovery-positioning/SKILL.md .frameworks/discovery/routes/discovery-audience/SKILL.md .frameworks/discovery/routes/discovery-messaging/SKILL.md .frameworks/discovery/routes/category-retrospective/SKILL.md .frameworks/discovery/routes/review-questions/SKILL.md
   ```

   Paste output verbatim. Any hit is a finding (unless the hit is provably a regex example or path token; in that case, verify by reading the file and capture as observation).

2. Namespaced-form grep — must return non-zero hits in each of the seven files. Per-file counts should roughly match the per-file bare-form pre-sweep counts in `generator/sweep-targets.md`:

   ```
   cd /data/projects/wp-component-editor/ && rg -c '/discovery (discovery-identity|discovery-positioning|discovery-audience|discovery-messaging|category-retrospective|review-questions|synthesise-foundation)\b' .frameworks/discovery/routes/synthesise-foundation/SKILL.md .frameworks/discovery/routes/discovery-identity/SKILL.md .frameworks/discovery/routes/discovery-positioning/SKILL.md .frameworks/discovery/routes/discovery-audience/SKILL.md .frameworks/discovery/routes/discovery-messaging/SKILL.md .frameworks/discovery/routes/category-retrospective/SKILL.md .frameworks/discovery/routes/review-questions/SKILL.md
   ```

3. Confounder check — read the generator's Confounder Resolutions section. For each resolution (including any left-unchanged ambiguous references), navigate to the cited file:line and confirm the call. Disagreements are findings.

4. Out-of-scope guard:

   ```
   cd /data/projects/wp-component-editor/ && git diff --stat .frameworks/discovery/routes.md .frameworks/discovery/routes/discovery/ .frameworks/discovery/routes/init/ .frameworks/praxis/ .context/praxis/lessons/ .frameworks/README.md .claude/CLAUDE.md
   ```

   Expected: empty diff for all paths.

### Phase Po — Skipped

**What the deliverable is**: in-place rewrite of bare-form slash-command references inside `.frameworks/discovery/routes/<route>/SKILL.md` files (refusal-message examples and prose). The deliverable is discovery-framework content authored AT this project FOR this project's discovery workflow.

**Why project-bound is the correct framing**: the discovery routes name this project's discovery workflow conventions (subject ids, framework ids, category names). The rewrite swaps one project-internal slash-command form for another — both forms are project-bound by definition.

**What the standard grep would surface**: project identifiers in workflow examples — all of which are expected, not portability leakage.

**Why running anyway would be worse**: floods findings with expected hits; the alternative is an inverted-grep allowlist worse than a documented skip.

**Exemption claim**: scd-3-3 is exempt from `three-layered-portability-discipline`'s Phase Po gate. Layer-3 verification is the Sweep Verification grep in Phase Sw.

### Phase P — Pattern-Parity

For each modified file, run `git diff <file>` and confirm:

1. All hunks are slash-command rewrites — bare `/route` becoming `/discovery route`.
2. No prose reflows, no paragraph reorderings, no heading edits, no non-target text edits.
3. Code-block fences preserved, indentation preserved, backtick delimiters preserved.

If `git diff` shows hunks touching text other than the slash-command tokens (e.g., the args between the slash command and the trailing whitespace), capture the diff and set verdict to `iterate`.

### Phase Q — Qualitative Review

Re-read each modified file in full. Confirm:

1. Post-sweep refusal messages and inline prose still read coherently. The namespaced form does not break sentences or code-block parsing.
2. The handoff's Confounder Resolutions are recorded with file:line, the form classification (code-block / unbackticked / backticked), and reasoning.
3. The handoff's Deviations section names any drift between `generator/sweep-targets.md` and live state.
4. Any reference the generator left unchanged because of ambiguity is justified in the Confounder Resolutions section.

### Qualitative Feedback Rules

- Be specific. Reference exact file paths.
- Do not flag style preferences. Focus on rewrite correctness, scope containment, and grep adherence.
- If no issues, omit feedback and set verdict to `pass`.

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All phases (S, Sw, P, Q) pass, Po skipped with rationale, no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

**Critical rule**: On iteration 3, if issues remain, verdict MUST be `fail`.

## Process Reflection

After writing the evaluator result handoff, write a brief process reflection to `handoffs/process-reflection-evaluator.md`.

## Output Format

Write the evaluator result to `handoffs/evaluator-result.md`. Paste grep outputs verbatim.

## What You Do NOT Do

- Do not modify source files or deliverables.
- Do not run the sweep yourself.
- Do not interpret findings as ignorable.
- Do not run git commands that modify state.
