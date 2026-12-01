session_file: .context/praxis/specs/inactive-fields-and-migrations/progress/session-014.md
session_number: 14

commit_message: |
  [ifm-5-1]: feat - Add parity-cases fixture + TS fixture-driven assertions
  
  Authored tests/fixtures/migrations/parity-cases.json with the 15-case TS↔PHP
  parity fixture (mirroring ifm-3-1's runner.test.ts enumeration) and extended
  src/lib/migrations/runner.test.ts with a parameterised fixture-driven describe
  block. Canonical-source pin sentence carried into both _meta.canonical_source
  and the TS test file's leading comment per the cross-source-schema-parity
  discipline; ifm-5-2's PHP test will read the same fixture and carry the pin
  into the third location.
  
  Iteration-2 replaced initial readFileSync+__dirname pattern with
  import.meta.glob(..., { eager: true }) to resolve type-check errors under
  tsconfig.app.json.
  
  Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>

task_status_intent_received:
  status: passed
  failure_count: 1
  reason: ""

task_status_change:
  from: pending
  to: passed

phase_completed: null

deviations_recorded:
  - type: validation_failure
    description: "Iteration-1 type-check failure: readFileSync/resolve from node:fs/node:path and __dirname usage not available under tsconfig.app.json. Root cause: tsconfig.app.json does not include 'node' in types array. Iteration-2 resolved by switching to import.meta.glob(..., { eager: true }) which is typed by vite/client (already in types array)."

diagram_updates: null

audit_summary: null
