findings: []
notes: >
  Pre-filter Command 1 (ts-prune): ts-prune is not installed as a project devDependency and
  is not available via npx on this system. `npx ts-prune --project tsconfig.json` exited 0
  with zero lines of output — no ts-prune binary found. Category catalogue notes this as a
  blocker for the unused-exports check; proceeding with Command 2 only per catalogue instructions.

  Pre-filter Command 2 (tsc --noUnusedLocals --noUnusedParameters): `npx tsc --noEmit
  --noUnusedLocals --noUnusedParameters --project tsconfig.json` exited 0 with zero lines of
  output. No unused local variables or parameters were reported across the entire project
  (which includes src/components/fields/). Additionally, tsconfig.app.json already enables
  both `noUnusedLocals: true` and `noUnusedParameters: true` in its compilerOptions, meaning
  the clean baseline type-check (type-check.txt: exit 0, zero output) already enforces this
  check continuously. The fields area contains 48 .tsx / .ts source files — all pass.

  No candidates survived the pre-filter pass. No judgment-pass findings were produced.
  Do not fabricate findings when the pre-filter is empty.
