```yaml
agent_step: generator
predecessor_reads: []
tool_friction:
  - pattern: "rg with -n flag produced garbled output (letter 'n' instead of line numbers)"
    detail: "Running rg -n 'pattern' path/to/dir produced output showing bare 'n' instead of line numbers. Switched to rg --line-number which worked correctly. The -n shorthand appears to interact differently with the shell alias context."
    count: 3
  - pattern: "rg scope with --exclude-dir flags produced no output"
    detail: "Running rg -n 'try \\{' site/web/app/plugins/wp-component-editor-pro/ --exclude-dir=dist --exclude-dir=vendor produced empty output. Switched to explicit absolute path targeting the includes/ directory directly, which resolved correctly."
    count: 2
clean_runs:
  - "Reading all PHP source files via Read tool worked cleanly on first attempt — all 12 includes/ files read without friction"
  - "rg --line-number with explicit absolute paths worked correctly once the -n vs --line-number confusion was resolved"
  - "Writing the findings file via Write tool worked on first attempt"
suggestions:
  - "Add a note to the pre-filter template (or the PHP area variant) that rg -n may behave unexpectedly in certain shell alias contexts; recommend rg --line-number as the safer flag for finder agents"
  - "For PHP-area finders, note that the catalogue pre-filter commands reference 'src/' which does not exist in plugin areas — agents should scope to 'includes/' and the entry file explicitly"
```
