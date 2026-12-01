agent_step: generator
predecessor_reads:
  - task_id: "ftc-3-1"
    handoff: "handoffs/generator-result-1.md"
    notes: "Load-bearing for schema path, shape of generated field-type.schema.json, and confirmation that post-process pipeline applied oneOf discriminators. Confirmed schema $id is relative './field-type.schema.json' — key insight that led to Deviation 2."
  - task_id: "ftc-3-1"
    handoff: "handoffs/evaluator-result-1.md"
    notes: "Confirmed pass verdict and schema shape via Sub-phase X.4 sanity check (top 40 lines, $ref/$schema/$id/$title all present)."
tool_friction:
  - pattern: "Bedrock vs plugin vendor split — wrong composer.json targeted first"
    detail: "Task prompt directed editing site/composer.json (Bedrock root). After running make composer update SITE=premium, opis was installed to site/vendor/. First make test run produced 36 Class not found errors because the plugin bootstrap loads vendor/autoload.php from the plugin directory (site/web/app/plugins/wp-component-editor/vendor/), not site/vendor/. Had to discover the plugin-level composer.json, add the dependency there, and run composer update inside Docker at the plugin directory. Adds ~1 tool-call round-trip and a make test-setup invocation."
    count: 1
  - pattern: "Opis relative $id rejection — ParseException at runtime"
    detail: "After fixing the vendor split, 33 tests still failed with Opis\\JsonSchema\\Exceptions\\ParseException: Schema id must be a valid URI. The generated schema has $id='./field-type.schema.json'. Had to read Opis source (Validator.php, SchemaLoader.php, SchemaResolver.php, ValidationError.php, DataInfo.php, ErrorFormatter.php — six files) to understand the resolution flow, then devise the $id override in buildSchemaValidator(). Iterative: first run with URI-based validate() call + registerRaw() failed; second run after $id override fix succeeded."
    count: 1
  - pattern: "loadFieldTypes() private — test method calls failed at runtime"
    detail: "Three test methods called $this->adminPages->loadFieldTypes() directly but the method is private on AdminPages. Only discovered at make test time (PHP fatal). Fixed by adding callLoadFieldTypes() reflection wrapper to the testable subclass and updating the three test methods. One round of test→fail→fix."
    count: 1
clean_runs:
  - "All five parallel reads at session start (prompt, lessons/index.yaml, progress/index.yaml, ftc-3-1 generator handoff, ftc-3-1 evaluator handoff) resolved in a single message without friction."
  - "AdminPages.php, ConfigFormHandler.php, wp-component-editor.php, composer.json, field-type.schema.json top-40 reads all succeeded first attempt."
  - "make up SITE=premium container start and make composer update opis/json-schema SITE=premium both succeeded on first invocation."
  - "All four Edit calls to AdminPages.php landed cleanly without old_string uniqueness failures."
  - "npm run type-check and npm run lint both passed green first attempt after implementation."
suggestions:
  - "The task prompt should note that this project uses a two-composer-stack architecture (Bedrock root at site/composer.json + plugin-level at site/web/app/plugins/wp-component-editor/composer.json) and that runtime PHP dependencies must be added to BOTH. Currently the prompt only mentions site/composer.json — a generator that follows the prompt literally will produce 36 Class not found errors on first make test."
  - "The post-process-schema.js deviation in ftc-3-1 left the generated schema with a relative $id. The task prompt could note that Opis requires absolute URIs and that the $id override in buildSchemaValidator() is the intended workaround, pre-approving it to avoid an unexpected deviation."
  - "The prompt could note that loadFieldTypes() is private and that test methods should use either the callLoadFieldTypes() reflection wrapper pattern (same as scanFieldTypesDirectory()) or reach it through renderFieldTypeLoadErrors() — this would prevent the private-method-call runtime failure."
