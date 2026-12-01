# Documentation — ds-1-1: Scaffold docs-site/ as an isolated Astro + Starlight sub-package

You are the documentation step. Follow `.context/praxis/templates/documentation/deviation.md` in full — this task uses the **deviation** variant because the Starlight peer-range Version Gate may have forced an isolated Astro version (a planned divergence from "version-aligned vs astro@6.4.8"). This prompt supplies task-specific context and the points that need explicit handling.

Spec path: `.context/praxis/specs/docs-site`. Task id: `ds-1-1`. Task title: "Scaffold docs-site/ as an isolated Astro + Starlight sub-package". Complexity: 2hr.

Do NOT run `git add`/`git commit`/`git push` or any state-changing git command — the orchestrator owns the commit. Read-only git (`git status`, `git diff --stat`) is encouraged to ground the session in reality. Do not modify source code or run validation gates.

Follow the deviation template's steps: write the progress session `.md` first (then register it in `progress/index.yaml`), update this task's status/`failure_count`/`last_failure_reason` in `tasks/index.yaml`, update the top-level `current_phase` and `next_task`, evaluate diagrams, craft the commit message, and write the process reflection. Because this is the deviation variant, capture the generator's Deviations faithfully in the session — do not paraphrase them away.

Task-specific handling notes:

1. **Version-gate deviation (the load-bearing one).** The generator's handoff records whether `docs-site` pinned `astro@6.4.8` (aligned) or an isolated Astro version forced by Starlight's peer range. If it pinned an isolated version, that is a `pre_approved: true, budget_counted: false` deviation — record it verbatim in the session with the resolved Starlight + Astro versions. Do NOT increment `meta.deviation_tracking.current_count` for a `budget_counted: false` entry (Step 3b of the standard flow — pre-approved planner divergences are descriptive audit trail only).

2. **Assumption Validation Log audit (conditional).** `spec.md` carries an Assumption Validation Log (confirm: `rg -n 'Assumption Validation Log' .context/praxis/specs/docs-site/spec.md`). Walk it as a checklist. This task produces the evidence to close **A5** ("`@astrojs/starlight` peer range covers `astro@6.4.8`"): update A5's `Current Status` to `Confirmed` (if aligned) or `Refined` (if an isolated version was pinned — the assumption's spirit held: an isolated version is acceptable), set `Validated When` to `Phase 1 (ds-1-1)`, `Validation Method` to the registry/peer-range check + a clean `docs-build`, and `Outcome` to the resolved versions. Do NOT touch A1–A4 (not exercised by the scaffold). After any narrated row update, run `git diff -- .context/praxis/specs/docs-site/spec.md` to confirm the Edit actually landed before declaring the step complete.

3. **Diagrams (Step 4).** This task's `diagrams` array is empty — skip the diagram-evaluation step.

Commit type: `chore` (build/package/config scaffolding; no production runtime behaviour). Format: `[ds-1-1]: chore - Scaffold docs-site Astro + Starlight sub-package`. First line under 72 chars. Leave the `Co-Authored-By` line as the literal placeholder `{orchestrator will substitute}`.

Return your results using `.context/praxis/templates/handoff/documentation-result.md`.
