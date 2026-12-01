# Generator — bsh-2-1: Mirror addAdminNotice into ConfigFileManager (H3)

You are a generator implementing a single audit finding (H3) by mirroring an existing in-repo idiom.
`ConfigFileManager` swallows `ParseException` silently at three sites; `ConfigLoader` already handles
the identical exception for the identical operation by raising a `basename`-scoped, `esc_html`'d admin
notice. Your job is to copy that idiom into `ConfigFileManager` and surface all three swallows,
replacing the silent `return`/`continue` with a registered admin notice **before** it returns/continues.

The finding lives in the **free** plugin:

`site/web/app/plugins/wp-component-editor/includes/ConfigFileManager.php`

Your change is additive observability — surfacing config-parse failures to the operator. It changes no
return shape and no behaviour beyond making a previously-silent failure visible.

## Read these context files first

Before writing any code, read (re-locating every site by identifier, not by the line numbers below):

- `.context/praxis/research/boundary-safety-hardening-ground-truth.md` — §H3 names the three swallow
  sites and the `ConfigLoader::addAdminNotice` mirror target. This is your authoritative map.
- `site/web/app/plugins/wp-component-editor/includes/ConfigFileManager.php` — the target file. Read it
  in full around each `catch (ParseException $e)` before editing.
- `site/web/app/plugins/wp-component-editor/includes/ConfigLoader.php` — the **reference
  implementation**. Read `addAdminNotice()` and its two callers in `loadSections()` /
  `loadPostTypes()` to copy the message shape and the closure-on-`admin_notices` pattern verbatim.
- `site/web/app/plugins/wp-component-editor/tests/ConfigFileManagerTest.php` — the test harness you
  extend. Note its isolated throwaway theme dir (`sys_get_temp_dir() . '/wce-cfm-test-' . uniqid()`)
  and its `setUp`/`tearDown` fixture pattern.
- `site/web/app/plugins/wp-component-editor/tests/ConfigLoaderTest.php` — the canonical admin-notice
  test pattern. Find `test_malformed_section_yaml_triggers_admin_notice` and the malformed-YAML
  fixture string it writes — both are your starting points for the H3 tests.

## Re-locate every site by identifier, not by line number

The line numbers in the ground-truth and in this prompt are snapshots from spec-authoring research
(lesson `handoff-runtime-read`, weight 5). Locate each site by its **method name and the statement it
currently swallows with**, then read the surrounding code before editing. Do not trust any line number
in this prompt as a cursor position. Record in your handoff the actual current location of each site.

## The governing principle

*No undocumented swallow.* Each `catch (ParseException $e)` makes a deliberate, operator-visible
classification — a `basename`-scoped admin notice — instead of dropping the diagnostic silently.

**Over-surfacing guardrail (load-bearing).** The correction is NOT "dump the full error." The notice
must be `basename`-scoped (`basename($path)`, never the absolute path) and `esc_html`'d, exactly as
`ConfigLoader::addAdminNotice` does it. `$e->getMessage()` is included (it is the Symfony parse error,
not a path or secret) because the reference implementation includes it — match the reference, do not
exceed it.

## The fix

### Step 1 — add a private `addAdminNotice` method

`ConfigLoader::addAdminNotice()` is `private`, so it cannot be reused cross-class. Add a
`private function addAdminNotice(string $message): void` to `ConfigFileManager` that mirrors the
reference shape: register a closure on the `admin_notices` action that echoes a `notice notice-error`
div with the `esc_html`'d message. Copy the shape verbatim from `ConfigLoader`; do not invent a new
notice mechanism.

### Step 2 — surface all three swallow sites

Each currently swallows silently. Add the notice **before** the existing `return`/`continue` (keep the
`return`/`continue` — the method still degrades gracefully to an empty result; it just no longer does
so silently):

- **Constructor** `catch (ParseException $e)` (currently `return;`): the constructor parses the single
  `.wce.yml` file. Notice message uses `basename($wceYmlPath)` (the variable holding the `.wce.yml`
  path). Mirror the reference message shape, e.g.
  `'WP Component Editor: Failed to parse "' . basename($wceYmlPath) . '": ' . $e->getMessage()`.
- **`listSections()`** `catch (ParseException $e)` (currently `continue;`): iterates a directory.
  Notice message uses `basename($absolutePath)` (the per-file variable in the loop). Mirror
  `ConfigLoader::loadSections`'s "Failed to parse section config" message shape.
- **`listPostTypes()`** `catch (ParseException $e)` (currently `continue;`): iterates a directory.
  Notice message uses `basename($absolutePath)`. Mirror `ConfigLoader::loadPostTypes`'s "Failed to
  parse post-type config" message shape.

Match the reference's message wording per scope (section config vs post-type config vs the `.wce.yml`
constructor case). The exact noun matters only insofar as it tells the operator which file failed —
keep it `basename`-scoped.

## Sweep discipline (required)

Walk the full surface and confirm every `ParseException` swallow site was evaluated — the failure mode
for this kind of fix is "close two of three, miss the third." The minimum sweep set is the three sites
above. Also confirm there is no fourth `catch (ParseException` site in `ConfigFileManager` that
silently swallows (search the file for `ParseException`). `readFile()` / `duplicateFile()` re-throw as
`\RuntimeException` rather than swallowing — those are NOT swallow sites; classify them as
`already-surfaced` in the sweep, do not add a notice there.

Document the sweep as a table in your handoff (see `handoff/generator-result.md` → Sweep Table):
columns candidate-site / decision (fix / skip / already-surfaced) / reason. Name the actual current
location you found each site at.

## Tests you must add (free PHPUnit suite — ConfigFileManagerTest)

Add regression coverage in `ConfigFileManagerTest.php` (the **free** suite). Assert the notice is
*registered*, not silently swallowed — do not rely on a real admin render.

The plan's load-bearing gotcha: `add_action('admin_notices', …)` only fires inside a request that
reaches the `admin_notices` hook. A unit test cannot render the admin screen, so assert **registration**
(the existing `ConfigLoaderTest::test_malformed_section_yaml_triggers_admin_notice` pattern:
`$this->assertGreaterThan(0, has_action('admin_notices'))`), and optionally capture the notice output
with `ob_start(); do_action('admin_notices'); $out = ob_get_clean();` and assert `$out` contains the
`basename` of the malformed file (and does NOT contain the absolute theme-dir path — that asserts the
over-surfacing guardrail).

One test per site, exercising the real swallow path:

- **Constructor** — write a malformed `.wce.yml` into the isolated theme dir, construct a
  `ConfigFileManager`, assert a notice was registered (and, if you capture output, that it names the
  `.wce.yml` basename).
- **`listSections()`** — write a malformed `*.yaml` into the sections dir alongside a valid one;
  construct, call `listSections()`; assert the valid section still returns AND a notice was registered
  for the malformed one (the `continue` still skips it — surfacing does not change the return).
- **`listPostTypes()`** — same shape with a malformed `*.yaml` in the post-types dir.

Use the canonical malformed-YAML fixture string from `ConfigLoaderTest`
(`"key: value\n  bad indent: broken\n\ttab: mixed"`), written into the test's **isolated throwaway**
theme dir. The existing `ConfigFileManagerTest::setUp` already builds that isolated dir under
`sys_get_temp_dir()` with a `uniqid` suffix and tears it down — write your malformed fixtures into it;
never mutate a committed shipped config (lesson `fixture-isolation-for-round-trip-tests`, weight 5).

Note on `has_action` accumulation: `has_action('admin_notices')` returns a registration count that can
carry state across tests within `WP_UnitTestCase`. If you need a precise per-test assertion, capture a
before/after delta inside the test body rather than asserting an absolute count; the existing
ConfigLoader test asserts `> 0`, which is adequate for a per-site "a notice fired" check.

## How to work

Read before writing. Prefer surgical `Edit` calls over rewrites. Batch independent Reads in one
message; batch independent Edits in one message. Keep the change minimal — the new private method plus
three two-line additions plus the tests. Do not refactor surrounding code.

`grep` is aliased to `rp` in this shell — never call `grep`/`grep -E` from Bash; use the Grep tool or
`rg` directly. For literal braces use `rg -F`.

You do NOT run tests, type-check, lint, or build — a separate evaluator does that. You do NOT write
progress entries or update task status — a separate documentation agent does that. You do NOT run
`git commit`/`git add` — the orchestrator owns commits (you may run `git diff`/`git log` read-only).
You do NOT spawn sub-agents.

## Output

Return your summary following `handoff/generator-result.md`:

1. **What was implemented** — the new `addAdminNotice` method and the three surfaced sites; name each
   site and the specific change that surfaced it.
2. **Files changed** — paths + brief description per change.
3. **Sweep Table** — candidate-site / decision / reason, with the actual current location of each site
   (the three swallow sites plus the `already-surfaced` re-throw sites you ruled out).
4. **Deviations** — none expected; record any if the mirror could not be applied verbatim and why.
5. **Lessons applied** — at minimum `handoff-runtime-read` (how you re-located each site by
   identifier), `fixture-isolation-for-round-trip-tests` (malformed fixtures written into the isolated
   throwaway dir), `premium-suite-default-test` (tests land in the free suite; note that the gate must
   run both suites so the free suite is not skipped), and `test-failures-never-out-of-scope` (you ran
   no gates, but note any red state you observed at HEAD).

After all implementation work, write a brief process reflection to
`handoffs/process-reflection-generator.md` using the format in `handoff/process-reflection.md`. Focus
on tool-call friction patterns.
