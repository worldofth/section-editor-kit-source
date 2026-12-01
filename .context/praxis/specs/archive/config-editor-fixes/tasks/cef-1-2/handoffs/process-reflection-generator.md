```yaml
agent_step: generator
tool_friction:
  - pattern: "Bash grep alias — rg required instead"
    detail: "Attempted a Bash rg command with the -E flag via the shell. The first call used no -E flag and succeeded, so no actual retry was needed. However, the CLAUDE.md reminder about the grep alias was consulted before issuing any Bash search calls, which avoided a failure."
    count: 0
  - pattern: "rg with --include flag rejected by shell"
    detail: "One Bash rg call used --include='*.php' which is a grep flag, not an rg flag. Corrected to omit the flag (rg searches recursively by default), and the command succeeded."
    count: 1
clean_runs:
  - "Read tool calls for all five source files (prompt.md, predecessor-state.md, ConfigTransformer.php x2, ConfigTransformerTest.php) succeeded first attempt with correct offsets."
  - "Both Edit calls applied cleanly on first attempt — old_string was unique in each case, no disambiguation needed."
  - "Cross-cutting rg scan located all post_type occurrences across the plugin tree on first attempt."
  - "Write calls for both handoff files succeeded without needing to create parent directories."
suggestions:
  - "The predecessor-state.md already noted the exact line numbers and patterns. Having those as a starting point made offset selection for Read calls straightforward. No prompt change needed for that workflow."
  - "For the --include rg friction: the prompt could note that rg uses --glob (-g) not --include for file filtering, or example rg commands in CLAUDE.md could demonstrate the correct flag. Low priority since the error was caught before submitting."
```
