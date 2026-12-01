```yaml
agent_step: review-fix
tool_friction:
  - pattern: "Template-catalogue location discovery"
    detail: "Recommendation T2 named `generator/context-references.md` as the target file. The canonical template catalogue at `.context/praxis/templates/generator/` has no such file; `context-references.md` is a per-task static-context artefact created by `create-next-task` at Step 5, not a canonical template. Took two rounds of Grep + Bash ls across `.context/praxis/templates/`, `.frameworks/praxis/routes/create-*`, and the disc-1-1/disc-1-2 task folders to confirm the canonical home for the guidance is the skill-implementation generator template (which is what markdown-only tasks like disc-1-1 adapt as their generator starting point). The recommendation's wording conflated 'per-task file observed in Phase 1' with 'canonical template to edit'."
    count: 1
  - pattern: "Bash glob expansion under zsh (no match)"
    detail: "An initial `ls ... context-references*` probe errored with 'no matches found' under zsh's nullglob-less default. Recovered by using explicit `ls <dir>/` + `Grep` in the next round. Minor, but the zsh-vs-bash distinction caught me once."
    count: 1
  - pattern: "Parallel-tool cancellation cascade"
    detail: "First round issued two parallel Bash ls calls; the first failed (glob no-match) and the runtime cancelled the second as 'parallel tool call errored'. Had to re-issue the second ls in the next round."
    count: 1
clean_runs:
  - "All five file edits (lessons/index.yaml weight bump, three-layered-portability-discipline.md Validation-paragraph extension, skill-implementation.md two new subsections, composition-diagram.md header + new subsection + summary-list entry, create-next-task SKILL.md Step 3b additions) landed on first Edit attempt — each was reading-verified via Read beforehand so old_string uniqueness held."
  - "Write of the new evaluator/prompt-markdown-only.md file succeeded first try; no directory-creation friction because `.context/praxis/templates/evaluator/` already existed."
  - "Parallel read of the four context files at task start (review-fix prompt, review-result, human-decision, phase-1-review) batched cleanly in a single message — the prompt instruction to 'read these files for context before beginning' gave a clear batching signal."
suggestions:
  - "Template-recommendation handoffs should distinguish canonical-template edits from per-task-convention additions. The review report said 'Expand `generator/context-references.md`' but the authoritative edit target is `templates/generator/skill-implementation.md` (the template that produces the context-references file downstream) or `routes/create-next-task/SKILL.md` (the skill that creates context-references at Step 5). Naming the canonical source explicitly in the recommendation saves the review-fix agent a discovery round. This maps to the broader pattern: review recommendations should name the file-to-edit, not the file-observed-in-the-field."
  - "When a review-fix touches the template catalogue (adds or modifies a template), note whether `composition-diagram.md` needs a corresponding registry entry. T1 approved the new `evaluator/prompt-markdown-only.md` variant but did not mention the composition-diagram registration, which is the mechanism that makes `create-next-task` actually pick up the new variant. Applied it as an additive action here; future template-addition recommendations should bundle the composition-diagram sync into the recommendation itself."
  - "zsh glob quirk: prefer `ls <dir>` followed by visual scan over `ls <dir>/<prefix>*` — the latter errors under zsh's default when no match exists. Not worth a prompt change but worth a memory entry if this recurs."
```
