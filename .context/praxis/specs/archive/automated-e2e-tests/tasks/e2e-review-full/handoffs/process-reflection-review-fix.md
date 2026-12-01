```yaml
agent_step: review-fix
tool_friction:
  - pattern: "Large review report exceeds Read tool's 25k-token limit"
    detail: "Initial Read of `tasks/e2e-review-full/handoffs/review-result-1.md` returned an error (32,387 tokens vs 25,000 max). Recovered by reading the first 300 lines via offset/limit (the Critical/High/Medium/Low findings I needed for review-fix scope are concentrated in Section 1, lines 50–250 — no need to read the appendix dimensions D1–D9 since the human-decision handoff captures the canonical scope)."
    count: 1
  - pattern: "Initial unfamiliarity with Edit `replace_all` semantics for spec.md table rows"
    detail: "Each Assumption Validation Log row is a single very long Markdown line. I used three sequential Edit calls with `replace_all: false` and the entire row as `old_string`, which worked cleanly on first attempt. No retry needed; flagging as a near-friction since rows this long can fail uniqueness checks if any column text recurs verbatim across rows."
    count: 0
clean_runs:
  - "Grep + Read tool pattern for locating the four `execFileSync('docker', ...)` call sites — single Grep with `pattern: wce_(free|premium)_php_cli|execFileSync.*docker` returned all 4 matches with line numbers; no Glob fallback needed."
  - "Validation gates ran first-attempt clean: `npm run type-check` (exit 0), `npm run lint` (exit 0), `npm run test --` (1777 passed, no regression vs review baseline). The new shared modules (`site-config.ts`, `docker-config.ts`) compiled and linted on first authoring."
  - "Write tool for new files (`site-config.ts`, `docker-config.ts`, `follow-up.md`, `review-fix-result-1.md`, this reflection) — all written first-attempt without retries."
  - "Edit tool with `replace_all: true` for the four `'wce_premium_php_cli'` sites in the premium kitchen-sink spec — the literal occurs uniquely (only at execFileSync call sites, not in comments or docstrings within that file), so `replace_all: true` was safe and applied both call sites in one call."
  - "Final post-edit Grep verification (`pattern: wce_(free|premium)_php_cli|DOCKER_CLI_CONTAINER`) confirmed zero remaining hardcoded references in production spec source — only in `docker-config.ts`'s `DEFAULTS` constant + docstring (intentional)."
suggestions:
  - "For full-spec review-fix tasks where the review report exceeds the Read tool's 25k-token limit, the prompt could note up-front that Sections 1–3 (lines ~50–300 typically) carry all approved-scope findings; Sections D1–D9 are appendix material that the human-decision handoff has already distilled. This saves the agent one error-recovery round on first read."
  - "The orchestrator's source-code-frozen override (M1 + M3 explicitly approved for inline application) was clearly recorded in the dispatch prompt's preamble; without it I would have deferred both findings to a non-existent successor spec per the parent template's default rule. Future review-fix prompts that override the source-code-frozen default should make the override prominent at the top of the prompt (matching the shape used here) so the agent doesn't have to scan the parent template's `What You Do NOT Do` section and reconcile it with the human-decision handoff's narrowed scope."
```
