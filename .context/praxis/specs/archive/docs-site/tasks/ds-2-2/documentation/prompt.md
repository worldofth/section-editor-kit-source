# Documentation — ds-2-2: Reusable Premium badge/aside component (product-tier label only)

You are the documentation step. Follow `.context/praxis/templates/documentation/standard.md` in full — this task uses the **standard** variant because the deliverable is a single small, well-specified component; the only latitude is its shape (component vs documented convention), a live-docs detail, not a plan divergence. This prompt supplies task-specific context.

Spec path: `.context/praxis/specs/docs-site`. Task id: `ds-2-2`. Task title: "Reusable Premium badge/aside component (product-tier label only)". Complexity: 1hr.

Do NOT run `git add`/`git commit`/`git push` or any state-changing git command — the orchestrator owns the commit. Read-only git (`git status`, `git diff --stat`) is encouraged to ground the session in reality. Do not modify source code or run validation gates.

Follow the standard template's steps: write the progress session `.md` first (then register it in `progress/index.yaml`), update this task's status / `failure_count` / `last_failure_reason` in `tasks/index.yaml`, evaluate diagrams, craft the commit message, and write the process reflection. Do NOT advance `current_phase` or `next_task` — that is the phase-review task's job (ds-2-review); ds-2-2 is a mid-phase task, so leave the top-level phase pointer alone.

Task-specific handling notes:

1. **Record the Premium idiom for the content phases.** Capture in the progress session what the reusable marker is and how a page author invokes it (the inline badge form and the block aside form), so ds-6-1 / ds-8-1 (and the Global Sections concept page in ds-5-1) use it consistently. If the generator chose a documented-convention approach rather than a wrapper component, record the exact usage snippet.

2. **Note the demo page's fate.** The generator states whether the demo/usage page survives into the shipped site or is superseded by the ds-9-1 consistency sweep. Record that intent so the sweep task knows whether to keep or prune it.

3. **Product-tier-label compliance.** The generator's handoff includes a compliance statement (no build-flag / feature-flag / gating / cross-plugin / licensing wording) and a self-audit grep result. Reflect that outcome in the session — it is this task's defining constraint.

4. **Assumption Validation Log / diagrams.** This task exercises no `spec.md` Assumption Validation Log row and has an empty `diagrams` array — skip both the log edit and the diagram-evaluation step.

Commit type: `chore` (documentation component; no plugin runtime behaviour). Format: `[ds-2-2]: chore - Add reusable Premium tier-label component`. First line under 72 chars. Leave the `Co-Authored-By` line as the literal placeholder `{orchestrator will substitute}`.

Return your results using `.context/praxis/templates/handoff/documentation-result.md`.
