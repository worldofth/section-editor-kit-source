agent_step: generator
tool_friction:
  - pattern: "IDE diagnostic false positive on new class"
    detail: "After editing wp-component-editor.php to add ConfigFormHandler instantiation, the IDE emitted P1009 'Undefined type WCE\\ConfigFormHandler'. The class was just created and is resolvable via PSR-4 autoloading — the indexer simply hadn't picked it up yet. No action required."
    count: 1
clean_runs:
  - "Reading all five context files (PostMeta.php, PostMetaTest.php, ConfigFileManager.php, wp-component-editor.php, composer.json) completed without friction — all paths were known from the prompt."
  - "ConfigFormHandler.php written in a single Write call with no retries."
  - "ConfigFormHandlerTest.php written in a single Write call covering all required test cases."
  - "wp-component-editor.php edits applied cleanly with two targeted Edit calls."
suggestions:
  - "The IDE false positive (P1009) after creating a new PSR-4 class is expected and harmless. The prompt could note this so future agents don't spend time investigating it."
