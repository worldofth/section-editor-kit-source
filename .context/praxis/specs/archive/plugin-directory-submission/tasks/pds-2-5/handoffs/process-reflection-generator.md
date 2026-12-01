# Process reflection: pds-2-5 generator

```yaml
agent_step: generator
predecessor_reads:
  - task_id: "pds-2-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "sek.yml -> .sek.yml rename; starter fixture shape"
  - task_id: "pds-2-2"
    handoff: "handoffs/generator-result-2.md"
    notes: "latest iteration; classic default and sek_render_sections() contract"
  - task_id: "pds-2-3"
    handoff: "handoffs/generator-result-1.md"
    notes: "load-bearing: plan()/install()/uninstall() return shapes, blocker and error codes, RuntimeException contract, manifest fields"
  - task_id: "pds-2-4"
    handoff: "handoffs/generator-result-1.md"
    notes: "load-bearing: DemoDescriptor::starter(), pageId(), remove() scoping by marker value"
tool_friction:
  - pattern: "Second wp_redirect capture filter saw the first filter's false"
    detail: "Two tests each called a helper that added a fresh wp_redirect filter returning false; the later filter received false (coerced to '') and recorded an empty URL, failing two assertions. Fixed by registering one capture filter per test and resetting it per call."
    count: 1
  - pattern: "Batched Bash command hit zsh/alias hazards"
    detail: "A `find ... -newer $(ls ...)` picked up ls colour escape codes (bfs: No such file); a chained command containing a bare `=====` separator aborted with `(eval):1: ===== not found`; `rg` is not installed inside the php-cli container, so an in-container sweep needed grep."
    count: 3
  - pattern: "Large template / lessons files exceeded the Read cap"
    detail: "general.md and lessons/index.yaml each needed a second offset Read; a cat of general.md overflowed to a persisted-output file first."
    count: 2
clean_runs:
  - "All Edit calls on AdminPages.php, DemoContentHandler.php, Strings.php and both test files landed first time (files were Read before editing)."
  - "agent-browser flow (login, snapshot -i, @ref clicks, absolute-path screenshots, set viewport) ran without a --help lookup."
  - "make make-pot, make check-pot, make test, Pass S and the msgid-set diff each ran once and passed."
  - "Mutation non-vacuity check (two mutations, red, restore, cmp) ran in one Bash call."
suggestions:
  - "Add a note to the DemoContentHandlerTest-style prompts: when a test needs several redirect captures, register one wp_redirect filter per test (WP passes the earlier filter's false to later ones)."
  - "general.md's shell-hazards list could add: `ls` output is colourised in this shell, so use a literal path (or `\\ls`) inside `$(...)`; and `rg` is not available inside the Docker containers."
```
