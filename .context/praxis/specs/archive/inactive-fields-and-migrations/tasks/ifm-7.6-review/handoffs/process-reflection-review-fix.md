```yaml
agent_step: review-fix
predecessor_reads:
  - task_id: "ifm-7.6-review"
    handoff: "handoffs/review-result-1.md"
    notes: "Pointer to phase review at reviews/phase-7.6-review.md; the full body of M1/M2 findings and the three lesson + four template recommendations is in that review file"
  - task_id: "ifm-7.6-review"
    handoff: "handoffs/human-decision-result-1.md"
    notes: "Authoritative scope contract for review-fix — skips L1/L2, approves L-rec-1/2/3 and T-rec-1/2/3/4, carves Bug A/B/C to Phase 7.7"
  - task_id: "ifm-7.6-3"
    handoff: "generator/architectural-question.md"
    notes: "Canonical worked example for T-rec-1 (three-outcome-categorisation template); inlined in the new shared composition template's Examples section"
  - task_id: "ifm-7.6-5"
    handoff: "generator/robustness-target.md"
    notes: "Second canonical worked example for T-rec-1; inlined alongside ifm-7.6-3"
tool_friction:
  - pattern: "Edit failure due to encoded-character mismatch in source-context match"
    detail: "The migrations-section-top-of-page.spec.ts file had a single-character typo (`/ Inline-copy` instead of `// Inline-copy`) inside the original inline-helper comment. First Edit attempt matched against the user-reported text (with `// `) and failed; had to Read the file again to capture the actual typo, then matched the on-disk text including the typo to succeed."
    count: 1
  - pattern: "Bash grep -E failure against zsh alias"
    detail: "Tried to filter `make test` output via `make test 2>&1 | grep -E 'OK|Tests|FAILURES'`; failed because the user's zsh aliases grep to rp (ripgrep). Retried with plain `tail -50` and got the same signal."
    count: 1
  - pattern: "sha256sum across container bind-mount required path discovery"
    detail: "First sha256sum attempt against `/var/www/html/tests/fixtures/migrations/parity-cases.json` failed inside the premium container (no such file). Ran `docker exec ... find / -name parity-cases.json` and discovered the bind-mount target is `/var/www/tests-fixtures/migrations/parity-cases.json` (not under `/var/www/html/`); retried with the correct path successfully."
    count: 1
clean_runs:
  - "TypeScript constant extraction + named-constant adoption in three files (failures.ts / runner.ts / useMigrationFailureDrain.ts) — type-check, lint, and vitest all passed on first invocation after the edits"
  - "Build:free and build:premium both completed cleanly on first invocation after the source edits; no stale-bundle issues"
  - "All four Playwright spec edits (replacing inline parseHiddenInputWrapper with shared-module imports) landed without conflicts; type-check confirmed all imports resolved on first run"
  - "Composition-diagram entry insertion via Edit (right after architectural-decision-context.md subsection) succeeded on first attempt; no anchor disambiguation needed"
suggestions:
  - "When a generator/review-fix task includes 'edit N spec files to import from a shared module', the prompt could pre-emptively recommend a Grep sweep for the exact function signature across `tests/` before the Edit batch — would have caught the missing fifth spec file (migrations-content-type-tabs.spec.ts) that the original review didn't enumerate (the review only listed four files; I found five via Grep)."
  - "The cross-spec helper divergence audit (T-rec-2) explicitly names the cost of single-spec evaluator scope — when the orchestrator dispatches per-spec evaluators, none of them has the cross-tree perspective the new audit codifies. Codifying it once at evaluator-template level closes the gap structurally."
```
