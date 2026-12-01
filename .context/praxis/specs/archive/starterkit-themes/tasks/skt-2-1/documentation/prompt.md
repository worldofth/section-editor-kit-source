# Documentation — skt-2-1: Add a Google Maps API key setting and emit it into the editor runtime config payload

You are the documentation step. The generator implemented a settings surface whose exact shape was an open design question (spec A7), so it may have recorded a design deviation. Follow `.context/praxis/templates/documentation/deviation.md` in full. This prompt supplies task-specific context.

Spec path: `.context/praxis/specs/starterkit-themes`. Task id: `skt-2-1`. Task title: "Add a Google Maps API key setting and emit it into the editor runtime config payload". Complexity: 2hr.

Do NOT run any state-changing git command — the orchestrator owns the commit. Read-only git is encouraged. Do not modify source or re-run gates.

Follow the deviation template's Steps 1–7. Task-specific handling:

1. **Record any deviation (Step 4).** Read the generator handoff's Deviations section. If the generator followed the pinned settings design (array option `sek_google_maps`, Settings-API submenu, static getter), there is no deviation — record `deviations: []` for the task and do NOT add `skt-2-1` to `tasks_with_deviations`. If the generator departed (two options instead of one, a filter instead of the Settings API, different page placement), record it: because the settings-surface shape was flagged as an open design decision at task-creation time, a reasonable design departure is `pre_approved: true`, `budget_counted: false` (settled-at-design-time, not a runtime scope surprise) — do NOT increment `meta.deviation_tracking.current_count`, but DO add `skt-2-1` to `tasks_with_deviations`. A departure that expanded scope (a general settings framework, unrelated settings) is a real runtime deviation — `pre_approved: false`, `budget_counted: true`, increment the count. Judge from the handoff, do not assume.

2. **Lessons Applied.** None prescribed (`lessons: []`). Record none unless the generator/evaluator surfaced one worth capturing; if so, note it descriptively but do not fabricate a prescription.

3. **Assumption Validation Log audit (Step 3a).** `spec.md` has an Assumption Validation Log (confirm with `rg -n 'Assumption Validation Log' .context/praxis/specs/starterkit-themes/spec.md`). This task is the first half of resolving **A7** ("The Maps key can be moved to a runtime global fed by an editable setting"). The editable setting now exists and its value reaches `data-cms` (proven by the browser check) — but A7's full closure ("read from the runtime global") is not complete until skt-2-2 rewires the React consumers. Record in your "Assumption Log audit" block that A7 is **partially advanced** (the setting + emit half is done and browser-verified); do NOT flip A7 to `Confirmed` on this task's evidence alone — that closure belongs to skt-2-2 / the Phase 2 review. Do not overclaim.

4. **Diagrams (Step 4/5).** This task's `diagrams` array is `[architecture/wordpress-integration-bridge.md]`. Read `.context/praxis/diagrams/architecture/wordpress-integration-bridge.md` and assess whether adding the Maps key/map-id to the `data-cms` runtime config payload changes what it depicts (the runtime config channel / PHP→React contract). Direct `/mermaid-diagram update` only if mechanical and unambiguous; otherwise flag `outdated`. When in doubt, flag for review.

Commit type: `feat` (a new editable setting ships and a new value flows into the editor runtime payload — a user-visible capability). First line under 72 chars. Leave `Co-Authored-By` as the literal `{orchestrator will substitute}` placeholder.

Return your results using `.context/praxis/templates/handoff/documentation-result.md`.
