agent_step: generator
predecessor_reads: []
tool_friction:
  - pattern: "rg --include flag rejected"
    detail: "First attempt at scoping rg to *.php files used --include=*.php (grep syntax); rg rejected this with 'unrecognized flag'. Corrected to -g '*.php' per project CLAUDE.md tooling note."
    count: 1
  - pattern: "rg glob exclusions with --include vs --glob"
    detail: "Follow-on rg command used --include for exclusions; corrected to --glob '!dist/**' --glob '!vendor/**' form. The second invocation succeeded."
    count: 1
clean_runs:
  - "All Read calls on PHP source files succeeded first attempt; file paths were confirmed from ls output before reading."
  - "mkdir -p for the handoffs directory created the full path without friction."
  - "Audit template and catalogue entry read cleanly on first attempt; no retries needed."
suggestions:
  - "The tooling note in CLAUDE.md covers the -g glob flag but does not mention the --glob flag form for exclusions. Adding a note that exclusions use --glob '!path/**' (not --include) would prevent the second friction pattern."
