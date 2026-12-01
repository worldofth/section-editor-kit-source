# Documentation — skt-3-2: Branch SectionRenderService::callView to include a PHP file in classic mode

You are the documentation step. The generator branched a well-specified seam with no significant design latitude, so use the standard (non-deviation) flow. Follow `.context/praxis/templates/documentation/standard.md` in full. This prompt supplies task-specific context.

Spec path: `.context/praxis/specs/starterkit-themes`. Task id: `skt-3-2`. Task title: "Branch SectionRenderService::callView to include a PHP file in classic mode". Complexity: 4hr.

Do NOT run any state-changing git command — the orchestrator owns the commit. Read-only git is encouraged. Do not modify source or re-run gates.

Follow the standard template's Steps 1–6. Task-specific handling:

1. **Deviations (Step 3b).** The standard flow expects no deviation. If the generator nonetheless reported one (e.g. a latent bug in `callView` or a caller found and fixed in scope per the `discovery-first-scope-expansion-vs-phase-boundary-deferral` / in-scope-override discipline), record it faithfully in the task's `deviations` array with the generator's `pre_approved`/`budget_counted` framing, and update `meta.deviation_tracking` per Step 3b only for `budget_counted: true` entries. Do not manufacture a deviation if the generator reported none.

2. **Lessons Applied (Step 1).** The task's `lessons` array is `[cross-source-schema-parity, premium-suite-default-test]`. Include a `### Lessons Applied` section enumerating BOTH by id, recording how the generator reported applying each (the classic/Sage parity points for the first; both-suites-under-default-`make test` for the second). Set `lessons_applied: [cross-source-schema-parity, premium-suite-default-test]` in the progress-index entry (only lessons genuinely applied).

3. **Coordination notes (Step 3d).** If skt-3-1 left a `COORDINATION-NOTE (open)` naming skt-3-2 as a consumer of `renderMode()`/`resolveTemplateFile()`, this task consumed that contract — reflect the closure in the session ONLY if the generator/evaluator handoff records it as consumed (flip to `(closed: skt-3-2)`); otherwise leave the note for the Phase 3 review to disposition. Do not invent closures. If the generator emitted a fresh `COORDINATION-NOTE (open)` to skt-3-3, carry it forward greppably.

4. **Assumption Validation Log audit (Step 3a).** This task advances **A1** ("render-mode selected by a theme-registered filter without regressing the Sage path") — the branch now selects classic via `sek/render_mode` and the Sage-path-unchanged test proves no regression at the per-section seam. Record A1 as further advanced, but do NOT flip it to `Confirmed`: the full-page seam (skt-3-3) and the live conformance crucible (Phase 6) remain. After any narrated row edit, run `git diff -- .context/praxis/specs/starterkit-themes/spec.md` to confirm the edit landed.

5. **Diagrams (Step 4).** This task's `diagrams` array is `[architecture/overall-architecture.md, preview/live-update-cycle.md]`. Read both. The per-section render now branches Sage/classic at `callView` — assess whether the diagrams depict that seam and need a `minor` update (a branch note) or a flag. Direct `/mermaid-diagram update` only if mechanical; otherwise flag `outdated`. When in doubt, flag for review.

Commit type: `feat` (per-section rendering gains a classic-theme path — a new capability). First line under 72 chars. Leave `Co-Authored-By` as the literal `{orchestrator will substitute}` placeholder.

Return your results using `.context/praxis/templates/handoff/documentation-result.md`.
