agent_step: generator
predecessor_reads: []
tool_friction:
  - pattern: "Two-pass pre-filter required for area"
    detail: "The catalogue glob is **/*.test.{ts,tsx} but the area also contains *.spec.ts Playwright files (per approved audit plan). Two separate rg --files calls were needed: one for *.test.{ts,tsx} and one for *.spec.ts. The pre-filter command in the catalogue only covers the .test extension; the area-specific scope expansion required reading the recon plan to confirm *.spec.ts files were in scope."
    count: 1
  - pattern: "Large spec file required offset-paginated reads"
    detail: "tests/e2e/free/kitchen-sink.spec.ts is ~1300 lines and tests/e2e/premium/mass-migration-admin.spec.ts is ~1300+ lines. Both required multiple Read calls with offset parameters to cover the full file. No tool failures, but the multi-call pattern adds latency."
    count: 2
clean_runs:
  - "rg --files pre-filter ran first-time with no errors"
  - "All Read calls on files under 400 lines succeeded on first attempt"
  - "Catalogue entry at .frameworks/praxis/routes/audit/categories/test-quality.md loaded cleanly; Do NOT flag list and Exemplar findings were unambiguous"
  - "Directory creation (mkdir -p) for handoffs/ ran without errors"
suggestions:
  - "The catalogue pre-filter command should note that for areas containing *.spec.ts Playwright files, a second rg --files -g '**/*.spec.ts' call is also needed. A comment in the catalogue entry (or in the recon-plan area description) would prevent a finder from accidentally missing Playwright specs."
