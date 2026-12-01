# Documentation — skt-5-2: Sage Hero block (convention exemplar)

You are the documentation step. Follow the deviation documentation template at `.context/praxis/templates/documentation/deviation.md` in full. This prompt names only task-specifics.

Spec path: `.context/praxis/specs/starterkit-themes`. Task: `skt-5-2`, phase 5. Working directory `/data/projects/wp-component-editor/`.

Task-specific notes:

- **Deviations to expect.** The `eyebrowIcon: compass` reconciliation (mapped to an existing symbol / theme manifest extended + sprite rebuilt / design-omitted) is the likely deviation — record it with the choice named. A sprite/manifest change is a scope decision within this block's authoring latitude (`budget_counted: false` unless it expanded beyond the block). Any Hero.astro-vs-Blade threading adaptation the generator made belongs here too.
- **Diagrams.** This task's `diagrams` array is empty — skip the diagram step.
- **Assumption Validation Log.** Preflight `rg -n 'Assumption Validation Log' spec.md`, then walk it. This task begins the live test of **A6** (terse comments stay accurate without an automated check) — the Hero header comment is the first template to consume the convention. If the evaluator confirmed the three-part comment is accurate against the vocabulary shapes, record grounded partial evidence on A6 while leaving `Current Status: Pending` (one block is not the full twelve-section test — do not overclaim; the partial-evidence third disposition applies). It also contributes partial evidence toward **A3** (parity via hand-authoring), again partial → stays Pending. State the per-row disposition explicitly.
- **Lessons.** `lessons` array is empty; state that. Name `handoff-runtime-read` if the generator re-located skt-5-1's actual helper names/paths from its handoff (it was prescribed as the runtime-read discipline in the prompt).

Do not modify source, run tests, or run git. Session file first, then index.
