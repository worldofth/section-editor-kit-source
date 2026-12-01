```yaml
agent_step: generator
predecessor_reads:
  - task_id: "ftc-5-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Load-bearing: confirmed 11 YAMLs moved via git mv, lint:config:field-types dual-directory script intact, AdminPages.php unchanged. No discrepancy between briefing and handoff."
  - task_id: "ftc-5-1"
    handoff: "handoffs/evaluator-result-1.md"
    notes: "Confirmed pass status, R100 renames, dual-site browser verification. No surprises."
tool_friction:
  - pattern: "Predecessor scaffolding grep output too large for inline reading"
    detail: "rg -n 'block-padding|link|icon' .context/praxis/specs/field-type-coverage-audit/ produced 126KB output saved to a tmp file. Had to Read the tmp file in two passes (first 100 lines covered all the unique hits needed for classification). The core hits were visible in the preview."
    count: 1
  - pattern: "Coverage table had accumulated stale cells from Phases 5 and 6 beyond the three target rows"
    detail: "The table still showed `free ❌ (should be pro)` for address/map/location/post-object/taxonomy/user/menu/oembed and `missing ❌` for global-section — all already fixed by ftc-5-1 and ftc-6-1 but never updated in the table. Discovered during the update pass; fixed in scope per discovery-first lesson. Required extra Edit calls for each stale row."
    count: 1
clean_runs:
  - "git mv commands for all three YAMLs succeeded first attempt with R100 detection confirmed."
  - "All type-check / lint / test runs passed first attempt after edits — no iteration required."
  - "feature-flags.test.ts and FeatureFlagsContext.test.tsx edits applied cleanly; test assertions matched the new behaviour exactly."
  - "Reading all current-state files (build-profiles, feature-flags.ts, vite.config.ts, package.json, coverage.md, spec.md) in a single parallel batch worked without friction."
  - "rg sweep for stale compound-fields references across the repo (excluding node_modules/dist) returned a clean set with no surprises."
suggestions:
  - "The coverage table should be updated at the close of each phase (5, 6, 7.5) rather than accumulating stale cells for Phase 10 to discover. Adding an explicit 'update coverage table' step to the Phase 5 and Phase 6 generator prompts would have prevented the 8 stale rows the ftc-7.5-1 generator had to fix as an in-scope deviation."
  - "For large predecessor-scaffolding greps that produce 100KB+ output, the prompt could suggest piping through head -n 200 or using context (-C 1) to keep the result scannable inline."
```
