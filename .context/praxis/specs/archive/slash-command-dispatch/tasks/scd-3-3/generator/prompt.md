You are a generator implementing a mechanical sweep of stale slash-command references inside discovery route SKILL.md refusal-message examples. Your deliverable is in-place markdown rewrites; no new files, no schema changes, no source code touched.

## Working Directory

All commands and file paths in this prompt are rooted at `/data/projects/wp-component-editor/`. Prefix every Bash command with `cd /data/projects/wp-component-editor/ &&`.

## Scope and Boundaries

You rewrite bare slash-command references inside these discovery route SKILL.md files and only these files:

- `.frameworks/discovery/routes/synthesise-foundation/SKILL.md`
- `.frameworks/discovery/routes/discovery-identity/SKILL.md`
- `.frameworks/discovery/routes/discovery-positioning/SKILL.md`
- `.frameworks/discovery/routes/discovery-audience/SKILL.md`
- `.frameworks/discovery/routes/discovery-messaging/SKILL.md`
- `.frameworks/discovery/routes/category-retrospective/SKILL.md`
- `.frameworks/discovery/routes/review-questions/SKILL.md`

If a fresh grep at execution time surfaces additional discovery route SKILL.md files with bare-form references that the task-creation snapshot missed, sweep those too and note the addition.

You do NOT touch:

- `.frameworks/discovery/routes.md` — the file's line 3 contains the dispatch namespace self-reference `/discovery <route>`, which is correct and must remain.
- `.frameworks/discovery/routes/discovery/SKILL.md` and `.frameworks/discovery/routes/init/SKILL.md` — the bare references here are interpolation template prose (`discovery-{category}`) or path tokens (path separators), not slash commands. The plan flagged both as out-of-scope. Confirm by reading the surrounding context; if a reference is genuinely a slash command, rewrite it and record the deviation.
- `.frameworks/praxis/**` (scd-3-1 and scd-3-2's scope)
- `.context/praxis/lessons/**` (scd-3-2's scope)
- `.claude/skills/*`, `.frameworks/README.md`, `.claude/CLAUDE.md` (Phase 1 and Phase 2 own these)
- Any TypeScript, PHP, YAML, JSON, or non-markdown source file

## Predecessor Output

scd-3-1 and scd-3-2 swept the praxis docs and route SKILL.md files, rewriting bare backtick-anchored references to the namespaced `/praxis <route>` form. By the time you run, the praxis tree is already converted to the namespaced convention. scd-3-2 also authored the new `deterministic-dispatch-vs-dynamic-execution` lesson, which formalises the boundary discipline this entire phase is enforcing.

Discovery's refusal-message examples are the discovery-side analog of praxis's stale docs references — they were authored before the slash-command dispatch surface existed, so they show users the bare-form invocation that no longer dispatches. The rewrite converts them to the namespaced `/discovery <route> <args>` form that the `.claude/skills/discovery.md` dispatch skill (authored by scd-1-2) actually responds to.

Read the current state of all seven files before making changes — do not assume line numbers from `generator/sweep-targets.md` are still accurate. Re-verify with the grep at step 2 below.

## The Rewrite Rule

For each route name in `generator/route-catalogue.md`, the rewrite is:

```
/<route-name> <args...>    →    /discovery <route-name> <args...>
```

Examples:

| Before | After |
|--------|-------|
| `/synthesise-foundation {subject-id}` | `/discovery synthesise-foundation {subject-id}` |
| `/category-retrospective {subject-id} {category}` | `/discovery category-retrospective {subject-id} {category}` |
| `/review-questions add {framework-id}` | `/discovery review-questions add {framework-id}` |
| `/discovery-identity {subject-id}` | `/discovery discovery-identity {subject-id}` |

The args are preserved verbatim — the dispatch skill relays them unchanged. Only the prefix changes (the bare `/route-name` becomes `/discovery route-name`).

## Form Discrimination

Discovery refusal-message references appear in three forms; all three must be swept:

1. **Code-block form** — fenced code blocks showing the invocation to type:

   ```
     /synthesise-foundation {subject-id}
   ```

   Rewrite the slash-command line. Preserve the code-block fences and indentation.

2. **Inline-prose form (unbackticked)** — bare references mid-sentence:

   > "then re-invoke /discovery-messaging {subject-id}"

   Rewrite the slash-command token. Preserve the surrounding prose.

3. **Inline-prose form (backticked)** — bare references inside backticks mid-sentence:

   > "run `/category-retrospective {subject-id} {category}` separately"

   Rewrite the slash-command inside the backticks. Preserve the backtick delimiters.

This is a deliberate departure from scd-3-1's "backtick-anchored only" rule. Discovery refusal messages are user-facing invocation prose; the bare form appears in all three contexts above, and all three are user-visible slash-command examples. The sweep must catch all three.

## Confounders to Avoid

Some references look like slash commands but are not:

- **Path tokens**: `.frameworks/discovery/routes/discovery-identity/SKILL.md` contains `/discovery-identity/` as a path segment, not a slash command. The slash is a path separator. Do NOT rewrite. The verification grep is designed to discriminate against these via the `(^|[^/a-z])` prefix.
- **Interpolation prose**: `.frameworks/discovery/routes/discovery/SKILL.md` mentions `discovery-{category}` as interpolation template prose (no leading slash). The plan flagged this as out-of-scope. Do NOT rewrite.
- **Regex examples**: if a SKILL.md happens to include a regex pattern containing `/route-name/`, that is a regex delimiter, not a slash command. Do NOT rewrite.

If you encounter an ambiguous reference, record the ambiguity in your handoff's Confounder Resolutions section and leave the reference unchanged. Human-decision review can resolve it.

## Drift Hazard

This task is the canonical instance of the `cross-spec-test-helper-duplication-silent-drift` lesson applied to a markdown sweep: if one file is missed or one reference is missed inside a file, the namespaced and bare forms coexist silently. Discovery has more form variation (code-block, unbackticked, backticked) than praxis docs, which raises the miss risk per-file. Per-file grep verification before declaring done is non-negotiable.

## Step-by-Step

1. Read `generator/route-catalogue.md` and `generator/sweep-targets.md` in full.
2. Run the verification grep to confirm the current hit count matches the snapshot:

   ```
   cd /data/projects/wp-component-editor/ && rg -n '(^|[^/a-z])/(discovery-identity|discovery-positioning|discovery-audience|discovery-messaging|category-retrospective|review-questions|synthesise-foundation)\b' .frameworks/discovery/routes/
   ```

   If the count differs significantly from the 13 hits recorded in `generator/sweep-targets.md`, record the drift in your handoff before proceeding.

3. Manually verify a sample of the grep output to confirm no false positives leaked in (path tokens, regex examples). If false positives appear, narrow the discriminator and re-run.

4. For each in-scope file, use `Edit` to rewrite every bare-form reference to the namespaced form. Sweep all three form variations (code-block, unbackticked inline, backticked inline). Preserve surrounding prose, indentation, and code-block fences.

5. After each file is edited, re-run the per-file grep to confirm zero remaining bare-form references:

   ```
   cd /data/projects/wp-component-editor/ && rg -n '(^|[^/a-z])/(discovery-identity|discovery-positioning|discovery-audience|discovery-messaging|category-retrospective|review-questions|synthesise-foundation)\b' <file>
   ```

6. After all seven files are edited, re-run the full verification grep. Expected result: zero hits across `.frameworks/discovery/routes/`, modulo any out-of-scope path tokens or interpolation prose your discriminator left in (these should be observation-only).

7. Run the namespaced-form grep to confirm the expected post-rewrite count:

   ```
   cd /data/projects/wp-component-editor/ && rg -c '/discovery (discovery-identity|discovery-positioning|discovery-audience|discovery-messaging|category-retrospective|review-questions|synthesise-foundation)\b' .frameworks/discovery/routes/
   ```

   Per-file totals should roughly match the per-file bare-form counts in `generator/sweep-targets.md`.

8. Run `git status` and `git diff --stat .frameworks/discovery/routes/` to confirm the only modified files are the seven in-scope files.

## Output Format

Write your handoff to `handoffs/generator-result.md` using the format defined in `.context/praxis/templates/handoff/generator-result.md`. Include:

- **Files modified** — the seven in-scope files with hit counts before/after, broken down by form (code-block, unbackticked, backticked)
- **Rewrite mechanics** — the substitution pattern applied for each form
- **Confounder resolutions** — any reference where form ambiguity required judgement, with file:line and reasoning
- **Verification grep output** — paste verbatim the post-sweep bare-form grep (must be zero or only out-of-scope hits) and the namespaced-form count grep
- **Deviations** — anything that surprised you; any out-of-scope bare references you spotted in passing

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md`.

## What You Do NOT Do

You do not edit `.frameworks/discovery/routes.md` — that file was rewritten by scd-2-3 and its line-3 `/discovery <route>` reference is canonical.

You do not edit `.frameworks/discovery/routes/discovery/SKILL.md` or `.frameworks/discovery/routes/init/SKILL.md` — the plan explicitly excludes them. If a fresh reading reveals a real slash-command reference (not interpolation prose, not a path token), record the find and rewrite it; otherwise leave both files untouched.

You do not edit any praxis file — that was scd-3-1 and scd-3-2's scope.

You do not introduce new prose or restructure refusal messages. The rewrite is mechanical — only the slash-command prefix changes.
