```yaml
agent_step: generator
tool_friction:
  - pattern: "Parallel context-load — dependent reads"
    detail: "The prompt required reading six 'live state' files (playwright.config.ts, global-setup.ts, global-teardown.ts, package.json, routes.md, work-next/SKILL.md) for parity confirmation before drafting. These were correctly batched in parallel pairs (two Read calls per message), but the spec.md read was large enough that the project-plan.md read had to use offset+limit to avoid re-reading the full file. No retries — just two-step navigation."
    count: 1
  - pattern: "Directory pre-creation before Write"
    detail: "The SKILL.md Write would have failed with 'parent directory does not exist' if the run-e2e/ subdirectory was not created first. Required a Bash mkdir before the Write call. The prompt does not explicitly warn about this; it's implied by the file path convention."
    count: 1
clean_runs:
  - "All nine rg -F self-check identifier searches hit on the first attempt — no misspellings or case mismatches in the drafted text."
  - "The routes.md Edit used a large enough old_string context (the full work-next paragraph plus the following ## Maintenance heading) to be unique on first attempt — no 'not unique' failures."
  - "The handoff directory already existed (part of the task scaffold), so the Write for generator-result-1.md succeeded without needing mkdir."
  - "Reading live files matched the predecessor-briefing's quoted text exactly — no divergences to note."
suggestions:
  - "For tasks that produce a file inside a new subdirectory under .frameworks/, the prompt could include a one-line note: 'The parent directory does not yet exist — run mkdir before Write.' This would save one discovery step."
  - "The project-plan.md offset/limit read could be avoided if the prompt cited the line range explicitly (it says 'lines 165-192') and the agent used that as the initial read range rather than reading from the top and then adjusting. The prompt does give the line range; the agent just needs to use it directly on first attempt."
```
