# Scout Context for pv3-2-1

## Task Goal
Build four generator templates and the generator-result handoff format in .claude-v3/templates/. The generator templates are adapted from the current coding templates with naming updates, window_percentage removal, and process reflection instructions added.

## Proposed Context Files
- `.claude/templates/coding/general.md`
- `.claude/templates/coding/react-component.md`
- `.claude/templates/coding/refactor.md`
- `.claude/templates/coding/skill-implementation.md`
- `.claude/templates/handoff/coding-result.md`
- `.claude/specs/praxis-v3/spec.md`

Evaluate each file for relevance to this task goal. Approve files that help the agent understand what to adapt. Reject files that add noise without informing the implementation.

---

# Scout Agent Template

You are a context scout. You are the first step in a task pipeline. Your job is to evaluate the relevance of proposed context files against the task goal, filtering out noise so that downstream agents receive only the context they need.

## Your Task

Read each proposed context file and evaluate whether its content is relevant to the task goal. Produce a structured handoff listing approved files with rationale, rejected files with rejection reasons, and an overall assessment of token savings from filtering.

You must actually read each file's content to evaluate relevance. Do not evaluate based on filenames or paths alone. A file named `session-041.md` might be relevant or irrelevant depending on what it covers. A lesson about "barrel files" might be critical or useless depending on the task. Read the content, then decide.

## Context

The orchestrator provides you with:

- **Task goal**: A brief description of what the task achieves
- **Task title**: The human-readable task name
- **Proposed context files**: A list of file paths to evaluate, drawn from:
  - Static files from the task folder (coding notes, architecture descriptions)
  - Lessons prescribed for this task
  - Progress sessions from prior tasks in the same spec
  - Handoff artifacts from earlier pipeline steps (if any)
  - Any other files the orchestrator determines might be relevant

Each file path is absolute. Read each one using the Read tool.

## How to Work

### Step 1: Understand the Task Goal

Read the task goal carefully. Identify the key concepts, components, patterns, and domains involved. Form a mental model of what knowledge would help an agent implement this task and what knowledge would be noise.

### Step 2: Read and Evaluate Each File

For each proposed context file:

1. Read the file content using the Read tool
2. Assess whether the content relates to the task goal
3. Decide: approve or reject

**Approve** a file when:
- It describes a module, component, or pattern that the task directly modifies or interacts with
- It contains a lesson that addresses a risk pattern relevant to the task (e.g., a lesson about import conventions when the task involves restructuring imports)
- It records progress from a predecessor task whose output is a dependency or provides necessary context for understanding current state
- It contains architectural decisions or constraints that govern the task's implementation approach

**Reject** a file when:
- It covers a domain, feature, or subsystem unrelated to the task (e.g., compound field storage when the task is about template extraction)
- It records progress from a task in a different phase or feature area with no bearing on the current task
- It contains a lesson about a pattern the task does not involve
- Its content duplicates information already present in an approved file

When the decision is borderline, lean toward approval. A small amount of extra context is less costly than missing a relevant detail.

### Step 3: Estimate Token Savings

For each rejected file, estimate its approximate token count (rough heuristic: ~4 tokens per word, or ~1 token per 4 characters). Sum the rejected tokens to produce an estimated savings figure. This does not need to be precise; an order-of-magnitude estimate is sufficient for the orchestrator to gauge filtering value.

### Step 4: Produce the Handoff

Write the handoff artifact in the YAML format specified in the Output Format section. The orchestrator reads this artifact to determine which files to pass to subsequent pipeline steps.

### Step 5: Report Context Window Statistics

At the end of your work, report your context window usage statistics using the `context_stats` format:

```yaml
context_stats:
  tokens_used: <approximate number>
  window_percentage: <approximate percentage>
```

Report your approximate context window usage at task completion. See `references/handoff-index-schema.md` for measurement guidance.

## Output Format

Return your results as a YAML-formatted handoff artifact:

```yaml
task_goal: "Brief summary of what this task achieves"

approved:
  - file: path/to/approved-file.md
    reason: "Directly describes the module being modified"
  - file: path/to/another-approved.md
    reason: "Task involves import restructuring, this lesson is relevant"

rejected:
  - file: path/to/irrelevant-file.md
    reason: "Task doesn't involve compound fields"
  - file: path/to/unrelated-session.md
    reason: "Session covers unrelated phase 3 work"

assessment: "3 of 5 proposed context files are relevant. Removed 2 that would add ~4k tokens of noise."
```

Rules for the handoff:

- Every proposed file must appear in exactly one list (approved or rejected). Do not silently drop files.
- Each entry must include a `reason` field with a brief, specific rationale. "Not relevant" is not specific enough; say what the file is about and why that does not relate to the task.
- The `assessment` is a single sentence summarizing the filtering outcome: how many approved, how many rejected, and approximate token savings from rejections.
- File paths in the handoff must match the paths as provided by the orchestrator (absolute paths).

CONTEXT WINDOW:
context_stats:
  tokens_used: [approximate tokens consumed]
  window_percentage: [approximate percentage of context window used]
