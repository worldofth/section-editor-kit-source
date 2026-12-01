agent_step: generator
tool_friction:
  - pattern: "Prompt ambiguity requiring multi-source cross-reference"
    detail: "The prompt specified `sections: views/blocks` in the .wce.yml template but simultaneously listed section YAML files at `tests/e2e/fixtures/sections/` and a lint-config run targeting that same directory. Resolving the contradiction required reading ConfigLoader.php to understand that the sections: value is a directory path ConfigLoader resolves for YAML discovery. Once the code was read, the correct value (`sections: sections`) was obvious. Could have been caught by a note in the prompt: 'the sections: value must resolve to the directory where the YAML files live'."
    count: 1
clean_runs:
  - "All five Write tool calls succeeded on the first attempt — no retries needed."
  - "Both lint-config runs passed on first execution with zero errors."
  - "Cross-source parity check via rg -F matched expected forms in all hits."
  - "npm run type-check and npm run lint exited 0 with no output — YAML and Blade files not in scope for either tool, confirming the no-op expectation."
  - "npm run test -- completed with 1761/1761 passing, no new failures."
suggestions:
  - "The prompt's .wce.yml template shows `sections: views/blocks` but places YAML files in `sections/`. A single sentence clarifying 'the sections: value must be the path where section YAML configs reside (not where Blade views reside — those are registered separately via addLocation)' would eliminate the ambiguity without adding verbosity."
