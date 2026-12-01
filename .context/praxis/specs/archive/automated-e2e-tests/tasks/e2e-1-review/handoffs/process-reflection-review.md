```yaml
agent_step: review
tool_friction:
  - pattern: "rg -E flag fails because grep is aliased to rp"
    detail: "Two early Bash calls used 'grep -E ...' patterns to filter package.json content; both errored with 'rg: error parsing flag -E: grep config error: unknown encoding'. The CLAUDE.md project pointers warned that grep is aliased to rp/rg, but the muscle-memory grep -E patterns slipped in. Switched to the Grep tool with proper regex syntax and the calls succeeded immediately."
    count: 2
  - pattern: "spec.md exceeds Read tool token limit"
    detail: "First Read of project-plan.md errored with 'File content (25182 tokens) exceeds maximum allowed tokens (25000)' — though the spec.md read itself succeeded, the project-plan needs offset/limit parameters or a targeted Grep instead. Did not need project-plan.md content for the verifications (the spec.md and the prompt's Phase 1-Specific Focus Areas covered everything), so skipped re-reading it."
    count: 1
clean_runs:
  - "Initial parallel batch of 8 Read calls (prompt + 7 handoff files) all resolved cleanly in one round."
  - "Second parallel batch of validation calls (rg checks, npx playwright --version, ls cache directory, package.json greps) all resolved cleanly except the two grep -E mistakes."
  - "make test ran cleanly first time — Docker stack was already up from prior session; both PHPUnit suites completed in under 5 seconds total."
  - "make isAccessible returned HTTP 200 immediately."
  - "All Grep tool calls (using ripgrep proper) returned in one shot with the expected match counts."
  - "Write of the review report (~ 12,000 chars) and the review-result handoff both succeeded first attempt."
suggestions:
  - "For the review prompt's 'Search-Tool Discipline' section: add an explicit pre-flight reminder to use the Grep tool (not Bash + grep) for any pattern matching. The current 'never invoke grep or grep -E from Bash' note is in the prompt but landed below the focus-areas section where attention had already drifted into the verifications. Moving it earlier or restating it inline before each focus-area's grep would help."
  - "For long-spec reviews: pre-warn that spec.md/project-plan.md may exceed the Read tool's 25k-token limit. The review prompt could suggest 'use Grep to extract specific sections by heading rather than full Read' for files known to be large, saving an error-then-retry cycle."
```
