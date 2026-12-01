agent_step: generator
tool_friction:
  - pattern: "rg regex escape required for literal braces"
    detail: "First attempt: `rg -n \"Yaml::dump|DUMP_COMPACT|{  }\"` — failed with regex parse error because `{` and `}` are unescaped quantifier delimiters in ripgrep's regex engine. Had to split into separate rg invocations."
    count: 1
clean_runs:
  - "Reading ConfigTransformer.php in full (1192 lines) on first Read call — function locations were immediately identifiable without line-number guessing"
  - "Docker PHP execution (`docker exec wce_php_cli php -r '...'`) to confirm Symfony YAML flag behavior — worked first time and immediately confirmed the {  } output and the DUMP_EMPTY_ARRAY_AS_SEQUENCE fix"
  - "All Edit calls succeeded first try — both ConfigFileManager.php write paths were uniquely identifiable"
  - "Test run via `make test` succeeded on second attempt (first run surfaced a test assertion issue with round-trip stability, which was immediately diagnosable from the output diff)"
suggestions:
  - "For the rg pattern with literal braces, the prompt's cross-cutting grep section could note that braces require escaping in ripgrep regex — e.g., use `-F` flag for fixed-string search or escape as `\\{\\  \\}`. The prompt already uses `-F` for `transformFieldsToConfig` and `Yaml::dump` but the `{  }` search uses the bare string without `-F`."
