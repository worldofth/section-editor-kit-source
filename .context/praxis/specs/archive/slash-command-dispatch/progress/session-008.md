## Session 8 - 2026-05-21T00:00:00Z

### Task: scd-3-1 - Sweep praxis docs for stale slash-command references
**Status**: passed
**Complexity**: 30min

### What was done

The task completed a mechanical sweep of five in-scope praxis documentation and diagram files, rewriting all 65 backtick-anchored bare slash-command references to their namespaced form. Every occurrence of `` `/route-name` `` (where `route-name` is one of the 16 entries in the frozen route catalogue) was rewritten to `` `/praxis route-name` ``.

**Files changed:**
- `.frameworks/praxis/docs/getting-started.md` — 11 bare-form references rewritten (five-step authoring flow, Supporting Commands section)
- `.frameworks/praxis/docs/skills-reference.md` — 19 bare-form references rewritten (all 11 section headings, inline cross-references)
- `.frameworks/praxis/docs/troubleshooting.md` — 32 bare-form references rewritten (guardrail options, phase boundary prose, deviation management, utility skills section, best practices)
- `.frameworks/praxis/docs/philosophy-guide.md` — 2 bare-form references rewritten (Living Documents section bullet-list entries)
- `.frameworks/praxis/diagrams/orchestrator-control-flow.md` — 1 bare-form reference rewritten (opening description paragraph)

The sweep was purely mechanical: no prose was reflowed, no sections were reordered, and no non-target text was edited. Each file saw only substitutions of the bare backtick form for the namespaced form, totalling exactly 65 insertions and 65 deletions across all five files.

### Verification Results

Post-sweep verification confirmed the completeness and scope containment:

- **Bare-form grep** (zero-hit requirement): ran `rg -n '`/(create-spec|create-plan|create-tasks|create-next-task|work-next|run-e2e|audit|manage-tasks|manage-progress|review-progress|compact-lessons|pause|review-spec|generate-diagram|mermaid-diagram|init)`' .frameworks/praxis/docs/ .frameworks/praxis/diagrams/` with result: **zero hits** (pass)
- **Namespaced-form count**: ran `rg -c '`/praxis (create-spec|create-plan|create-tasks|create-next-task|work-next|run-e2e|audit|manage-tasks|manage-progress|review-progress|compact-lessons|pause|review-spec|generate-diagram|mermaid-diagram|init)`' .frameworks/praxis/docs/ .frameworks/praxis/diagrams/` with per-file results: getting-started.md 11, skills-reference.md 19, troubleshooting.md 32, philosophy-guide.md 2, orchestrator-control-flow.md 1 (total 65 — matches pre-sweep baseline exactly)
- **Scope containment**: `git diff --stat .frameworks/praxis/routes/ .frameworks/discovery/ .context/praxis/lessons/ .frameworks/README.md .claude/CLAUDE.md` returned empty (pass — no out-of-scope modifications)

### Confounder Resolution

The generator identified a non-mechanical confounder at `orchestrator-control-flow.md:174`: `` `/review` `` appearing in the sentence "**No `/review` suggestion** -- When all tasks are complete, the orchestrator reports completion without suggesting a specific next action." This reference was left unchanged because it functions as a design-rationale negation (the orchestrator does NOT suggest a review action), not as a user-facing invocation of a specific route. Rewriting it to `/praxis review-spec` or `/praxis review-progress` would incorrectly narrow the meaning to a single route rather than preserving the intended "no suggestion of any review action" semantics. The evaluator independently verified this decision by reading the surrounding prose and confirming the intent.

### Diagram Evaluation

The diagram file `.frameworks/praxis/diagrams/orchestrator-control-flow.md` was edited as part of the deliverable. The opening description paragraph was updated from "This diagram maps the complete control flow of the `/work-next` orchestrator" to "This diagram maps the complete control flow of the `/praxis work-next` orchestrator". The diagram's mermaid body and control flow remain unchanged — only the descriptive paragraph was updated. The caption continues to read correctly and the diagram's flow structure is unaffected. No further diagram updates required.

### Lessons Applied

`cross-spec-test-helper-duplication-silent-drift` — The verification grep discipline honoured this lesson by running per-file greps after each Edit to confirm zero missed references, then running full-tree greps twice (once for bare-form zero-hit confirmation, once for namespaced-form count verification). The confounder at line 174 required investigation rather than guessing, consistent with the "read surrounding context" directive in the route-catalogue.

`three-layered-portability-discipline` — The three-layered discipline was honoured through Phase Sw confirmatory greps against the route catalogue, confirming that the rewrite targets match the frozen catalogue without drift or out-of-scope leakage.

### Validations

- Type-check: not-applicable (markdown/diagram edits only)
- Lint: not-applicable (no production code changes)
- Test: not-applicable (documentation sweep, no test code affected)
- Build: not-applicable (no build artefacts affected)
- Overall: **PASS** (all in-scope files rewritten, zero bare-form references remain, namespaced-form count matches baseline exactly, scope containment confirmed)

### Next action

Task scd-3-2 is the next pending task in the dependency chain. It owns the SKILL.md files and discovery route sweeps, which are disjoint from scd-3-1's scope.
