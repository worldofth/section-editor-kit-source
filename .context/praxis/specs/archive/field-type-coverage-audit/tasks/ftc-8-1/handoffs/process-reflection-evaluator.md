agent_step: evaluator
predecessor_reads:
  - task_id: "ftc-8-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Primary handoff; read for scope verification, validation results, and change summary."
  - task_id: "ftc-8-1"
    handoff: "handoffs/process-reflection-generator.md"
    notes: "Read for generator deviation documentation; confirmed recipe-vs-live-schema divergences."
tool_friction:
  - pattern: "rg -F with single-quoted handle pattern returned 0 hits"
    detail: "The cross-source parity check used `rg -F \"'${handle}'\"` (looking for JS string literals with surrounding single quotes). Spec uses handles as JS object keys (unquoted property names), so 0 hits. Had to re-run without the surrounding quote pattern: `rg -F \"${handle}\"`. Second attempt succeeded."
    count: 1
  - pattern: "FieldRenderer.tsx path discovery"
    detail: "Prompt referenced `src/components/FieldRenderer.tsx` but the actual path is `src/components/fields/FieldRenderer.tsx`. Required a Glob to locate the file before reading."
    count: 1
clean_runs:
  - "Docker preflight (make up + make isAccessible) worked first attempt; all containers running."
  - "npm run type-check / lint / test all exited 0 in first attempt."
  - "Playwright dispatch (setup-free + kitchen-sink-free) ran cleanly in first attempt; 25 passed, 2 premium-only skips."
  - "Cleanup invariant check was clean on first attempt: mu-plugins clean, themes clean, fixtures showed only the expected kitchen-sink-free.yaml modification."
  - "lint:config and lint:config:field-types both exited 0 on first attempt."
  - "Bundle mtime check confirmed both bundles post-dated all generator-touched source files."
suggestions:
  - "The evaluator prompt references `src/components/FieldRenderer.tsx` but the actual path is `src/components/fields/FieldRenderer.tsx`. Update the prompt to use the correct path or use a Glob in the instruction."
  - "The cross-source parity check instruction says `rg -F \"'<handle>'\"` expecting single-quoted JS string literals. Kitchen-sink spec uses handles as bare JS object keys (no surrounding quotes in Chain 4 sectionValues). The instruction should use `rg -F '<handle>'` (without outer single quotes) or clarify that bare key appearances count as hits."
