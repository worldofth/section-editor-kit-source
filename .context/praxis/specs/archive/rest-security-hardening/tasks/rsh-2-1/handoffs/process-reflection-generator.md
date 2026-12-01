agent_step: generator
predecessor_reads: []
tool_friction:
  - pattern: "Docker stacks down at php-test preflight"
    detail: "make ps showed both free and premium stacks stopped; had to run `make up SITE=free` and `make up SITE=premium` sequentially, then poll `make isAccessible` before `make test`. Not an error, just a required cold-start sequence."
    count: 1
  - pattern: "Compound field value shape not in a single source"
    detail: "COMPOUND_OBJECT_TYPES value shapes (link/address/map/location sub-field keys) are not declared as TS types in src/types/index.ts; had to read the individual React field components (LinkField.tsx DEFAULT_LINK, AddressField/MapField/LocationField useState shapes) to confirm sub-field key names and which are strings vs numbers."
    count: 1
clean_runs:
  - "PSR-4 autoloading meant no composer dump was needed — new SEK\\SectionDataSanitizer + SEK\\Tests\\SectionDataSanitizerTest were discovered immediately."
  - "`make test` ran both suites green first attempt; --testdox against the single new file confirmed all 31 named tests discovered."
  - "Relocating remapFields / reconcileFields / descendFields by structural markers (function names, discriminator branches) worked cleanly despite advisory line numbers."
suggestions:
  - "The task prompt / commands.json could note that stacks are frequently down between phases, so the generator should expect the make up + isAccessible cold-start sequence before php-test rather than assuming a running stack."
  - "field-type-coverage.md could add a one-line pointer to the React field components (LinkField.tsx etc.) as the source of truth for compound-object sub-field KEY NAMES (url/thumbnail/lat/lng), since the coverage table names the neutralizer per compound type but not the exact sub-field keys the PHP descent must recognise."
