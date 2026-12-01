# Process Reflection — Generator bsh-2-1

## Tool-call friction patterns

**Batch reads worked well.** All five context files (prompt, ground-truth, ConfigFileManager,
ConfigLoader, ConfigFileManagerTest, ConfigLoaderTest) were read in two parallel batches. No
re-reads were needed.

**Sweep confirmation via rg.** After making edits, a single `rg "ParseException|addAdminNotice"`
call confirmed all five sites and the new method in one pass. This is the right tool for a
sweep confirmation — faster and more reliable than reading the whole file again.

**Three surgical Edits rather than a rewrite.** Each swallow site was an independent Edit call.
The `addAdminNotice` method was added as a fourth Edit. No full-file rewrite was needed. The
Edit tool's old_string uniqueness constraint required care — the `listSections()` and
`listPostTypes()` catch blocks have the same structure but are unique because the surrounding
context differs (`$results[] = ['path' => $relativePath, 'handle'` vs `'path' => $relativePath,
'label'`).

**has_action delta pattern required test-design care.** The prompt warned about
`has_action('admin_notices')` accumulation across `WP_UnitTestCase` tests. The
canonical `ConfigLoaderTest` uses `assertGreaterThan(0, has_action(...))` which is adequate
for a single test but fragile when multiple tests run in sequence. The delta pattern (capture
count before, assert `> before`) used here is a more precise alternative and is listed as a
note in the prompt. One minor friction: the `test_malformed_wce_yml_triggers_admin_notice` test
captures the delta across the constructor call, not a separate method call — that is the correct
shape since the constructor is where the parse runs for the `.wce.yml` path.

**No friction with the `addAdminNotice` mirror.** The reference implementation in
`ConfigLoader::addAdminNotice()` at lines 467-472 was a verbatim copy target. No adaptation
was needed.
