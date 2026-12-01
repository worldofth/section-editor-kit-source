agent_step: generator
predecessor_reads:
  - task_id: "ftc-8-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Load-bearing for Chain 1 shape decision (1.0 vs 1.2), chain-split decision, and helper-reuse discipline. Confirmed Chain 1.0 chosen; no split; no new helpers extracted."
  - task_id: "ftc-6-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Confirmed global-section.yaml was produced; noted REST endpoint shape (wce/v1/global-sections). Superseded by direct RestController.php read which was more authoritative."
  - task_id: "ftc-1-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Skimmed for field-type coverage table references; scope.md was the authoritative per-task source."

# Iteration 2 — two targeted fixes from evaluator-result-1. No new predecessor reads required;
# all context carried from iteration 1. Evaluator-result-1 was the load-bearing artefact.

tool_friction:
  - pattern: "FieldRenderer.tsx path mismatch (iteration 1)"
    detail: "Prompt referenced `src/components/FieldRenderer.tsx` but the file lives at `src/components/fields/FieldRenderer.tsx`. First Glob returned no results; second Bash `find` located the correct path."
    count: 1
  - pattern: "kitchen-sink-premium.blade.php path mismatch (iteration 1)"
    detail: "Prompt referenced `site/web/app/themes/sage/resources/views/blocks/kitchen-sink-premium.blade.php` but the file lives at `tests/e2e/fixtures/views/blocks/kitchen-sink-premium.blade.php`. Direct Read failed; needed Bash `find` to locate."
    count: 1
  - pattern: "Static context REST response key inaccuracy (iteration 1)"
    detail: "fixture-instance-registration.md described global-section POST response as `{ uuid: string }` but RestController.php returns `{ unique_id, section_data, name }`. Required runtime read of RestController.php lines 728–780 to correct before authoring spec."
    count: 1
  - pattern: "global.yaml fixture not pre-read in iteration 1 (iteration 1 → evaluator caught)"
    detail: "The generator did not read `tests/e2e/fixtures/post-types/global.yaml` in iteration 1. The evaluator's dispatch revealed that adding a `type: global-section` field to kitchen-sink-premium.yaml caused a ConfigLoader::n() RuntimeException because global.yaml listed kitchen-sink-premium in its allowed sections. Fix was trivial once identified (remove one YAML line) but required an extra iteration."
    count: 1

clean_runs:
  - "All Edit operations applied cleanly on first attempt — no conflict with previous content."
  - "lint:config:field-types and lint:config passed 0 errors on first run after YAML extension."
  - "type-check, lint, and npm test all passed without iteration."
  - "Both build:free and build:premium passed cleanly."
  - "Cross-source schema parity grep produced expected counts first attempt."
  - "Iteration 2 fixes were minimal (two targeted edits); all 32 Playwright tests passed on first dispatch after fixes."

suggestions:
  - "For the FieldRenderer path friction: update the prompt's Step 1 reading list to use `src/components/fields/FieldRenderer.tsx` (not `src/components/FieldRenderer.tsx`) — the path has drifted from the original structure."
  - "For the Blade template path friction: update the prompt's Step 1 reading list to use `tests/e2e/fixtures/views/blocks/kitchen-sink-premium.blade.php` — the file lives in the fixture tree, not the theme."
  - "For the REST response key inaccuracy: update `fixture-instance-registration.md`'s Playwright test setup pattern to use `unique_id` (not `uuid`) in the response body extraction line. The static context snippet is the primary source of confusion for future generators."
  - "For the global.yaml missed read: add `tests/e2e/fixtures/post-types/global.yaml` to the Step 1 reading list in the generator prompt. Any task that adds a `type: global-section` field to a section that could appear in global.yaml's sections list needs to check for the 'globals of globals' constraint before committing the YAML change."
