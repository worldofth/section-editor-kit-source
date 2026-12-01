```yaml
agent_step: review
tool_friction:
  - pattern: "Reviews directory did not exist pre-review"
    detail: "The review report path `.context/praxis/specs/discovery-framework/reviews/phase-1-review.md` required creating the `reviews/` directory first. A single `mkdir -p` resolved it cleanly, but the task-creation step could pre-create empty review directories at spec-creation time so no review agent needs to create scaffolding."
    count: 1
clean_runs:
  - "All eight initial context Read calls (prompt, two generator handoffs, two evaluator handoffs, two documentation handoffs, progress index) batched in parallel and all succeeded first attempt."
  - "Second-round parallel Read batch (tasks/index.yaml, both task-creation handoffs, lessons index and lesson detail, glob for prior reviews) all succeeded first attempt."
  - "Third-round parallel batch combining two Read calls for routes.md files, one Read for .frameworks/README.md, one Read for discovery/docs/README.md — all returned in one round with no pagination needed."
  - "Git log and git diff --stat both returned compact, reviewable output in one call. No scoping retries."
  - "Portability grep via Grep tool against .frameworks/discovery/ and .frameworks/README.md — zero hits on first run, no false-positive filtering needed."
  - "Diff check on communication-style.md via `diff ... && echo IDENTICAL` returned the confirmation sentinel cleanly."
  - "All Write calls for review report, handoff, and process reflection succeeded on first attempt."
suggestions:
  - "At spec-creation time, pre-create an empty `reviews/` directory in the spec folder so review agents do not need to mkdir before writing the report file."
  - "The review prompt lists eight distinct Context Loading Procedure steps; batching them into three or four suggested parallel groupings (step 1+2+3+4+6 in parallel for file reads, then step 5 for git, then step 7+8 for artefact inspection) in the prompt itself would make the batching discipline explicit rather than agent-inferred."
```
