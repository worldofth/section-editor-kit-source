# Process Reflection — Finder, tests-e2e / test-quality

audit: "2026-06-12-1"
area: tests-e2e
category: test-quality
agent_role: finder
date: "2026-06-12"

---

## Tool-call friction patterns

**LSP partial indexing of `.spec.ts` files**

The primary friction point in this dispatch was the LSP server's partial indexing of Playwright spec files. `findReferences` on `parseHiddenInputWrapper` returned only the declaration site — zero cross-file usages — despite `rg` confirming 4+ importing spec files. Similarly, `DOCKER_CLI_CONTAINER_FREE` and `DOCKER_CLI_CONTAINER_PREMIUM` had LSP references only in the two kitchen-sink specs, not in the four other spec files confirmed by `rg`. The LSP was fully usable for the key evidentiary query (the `report` variable in the `triage-summariser.test.ts` finding block) and for `documentSymbol` across both helper files. The resolution was to use `rg` as a fallback for cross-file reference claims involving `.spec.ts` files and document the limitation explicitly in the deliverable.

**`rg` output obfuscation in shell**

A second friction point was the zsh alias interaction causing `rg` to obfuscate certain identifiers in terminal output (e.g., `execFileSync` displayed as `nSync`, `import` displayed differently). This did not affect Read-based evidence since the Read tool returns raw file contents without shell processing. All cited code in the deliverable was taken from Read tool output, not from rg output, so the finding evidence is unaffected.

**No retries or failed Read/Write calls**

No Read or Write calls failed. The deliverable was written in a single Write call. The pre-filter and LSP commands all executed without errors (LSP returned zero-results cleanly rather than erroring). No retry loops were required.

## Scope containment

The assignment read all 19 candidate files from the pre-filter to sufficient depth to evaluate assertion quality, mock chain depth, and gap coverage. Only the named deliverable and this process-reflection file were created. No source files were modified. `git status` would show only the two new files under `.context/praxis/audit/2026-06-12-1/areas/tests-e2e/handoffs/`.
