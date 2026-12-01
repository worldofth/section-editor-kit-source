agent_step: generator
tool_friction:
  - pattern: "IDE false-positive diagnostic for autoloaded class"
    detail: "After editing wp-component-editor.php to use \\WCE\\AdminPages, the IDE reported 'Undefined type WCE\\AdminPages' (P1009). This is a false positive — PSR-4 autoload maps WCE\\ to includes/ and AdminPages.php is in that directory. No actual error, no fix needed."
    count: 1
clean_runs:
  - "Reading all context files (main plugin, MetaBox, ConfigFileManager, MetaBoxTest, composer.json) on first attempt with no retries"
  - "Writing AdminPages.php with correct namespace, constructor pattern, and HTML output style — matched MetaBox.php conventions cleanly"
  - "Editing wp-component-editor.php to add instantiation and hook registration — two targeted Edit calls, both succeeded first try"
  - "Writing AdminPagesTest.php with WP_UnitTestCase, createMock pattern, and ob_start/ob_get_clean output capture — matched MetaBoxTest.php conventions"
suggestions:
  - "The IDE diagnostic friction is not actionable in prompts — it is a static analysis tool limitation. No prompt change needed."
