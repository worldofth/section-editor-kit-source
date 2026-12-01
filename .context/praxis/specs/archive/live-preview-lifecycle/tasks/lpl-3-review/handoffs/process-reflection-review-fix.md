agent_step: documentation
predecessor_reads:
  - task_id: "lpl-3-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Read the Shipped lifecycle semantics subsection to confirm the L3 empty-container behaviour before adding the Phase-4 tolerance note into the same subsection (kept the contract handoff truthful for Phase 4's runtime read)."
  - task_id: "lpl-3-1"
    handoff: "handoffs/generator-result-2.md"
    notes: "Read the iter-2 id-keyed dirty-tracking + test-reconstruction notes to source the T-rec-3 amendment-authoring guidance and confirm M2's content-equality root cause."
tool_friction:
  - pattern: "Wrong-path Read on relocated spec asset"
    detail: "Read of lessons/index.yaml under the spec folder failed (ENOENT); the lessons index lives at .context/praxis/lessons/, not per-spec. One find + retry located it."
    count: 1
  - pattern: "GlobalSectionField.tsx path guess"
    detail: "Initial Read assumed src/admin/... from the review text; the component is under src/components/fields/. A find located it before any wasted edits."
    count: 1
clean_runs:
  - "All six code/test Edits on GlobalSectionField.tsx + fields.ts + test file applied first-try (files Read before editing); the cascade of unused-import removals was caught by lint on the first run (green)."
  - "commands.json JSON validated first-try after the two edits (python json.load)."
  - "Full validation gate (type-check, lint, vitest, both builds, make test both suites) all green on the first run each."
  - "agent-browser mouse/drag subcommand syntax confirmed via a single --help grep before codifying the T-rec-2 pattern."
suggestions:
  - "For review-fix dispatch prompts on this repo, pin the two commonly-mislocated paths up front: lessons index at .context/praxis/lessons/index.yaml (NOT per-spec) and field components at src/components/fields/ — both cost a locate round-trip here."
