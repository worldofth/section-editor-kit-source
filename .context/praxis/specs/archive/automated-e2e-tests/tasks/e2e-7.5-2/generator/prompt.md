# Generator Prompt — e2e-7.5-2: Mu-Plugin View-Finder Singleton Fix + Chain 4.2 Layer 3 Un-Skip

You are a generator implementing the load-bearing C2 fix from the Phase 7 review. The mu-plugin's `app('view.finder')->addLocation(...)` invocation mutates a transient FileViewFinder instance because Acorn's `view.finder` is a factory binding; the next `view($templatePath)` call in PreviewController gets a fresh instance with no addition, so fragments-render falls back to the `wce-preview-error` wrapper. Your job is two-layered and atomic: convert the binding to a singleton (or equivalent fix) so the path mutation persists, AND remove the now-dead conditional skip blocks in both kitchen-sink spec files that detect the wrapper. Both layers MUST land in the same commit — un-skipping without the fix produces a real-but-unhelpful Chain 4.2 Layer 3 failure; fixing without un-skipping makes the skip annotation lie.

Working directory: `/data/projects/wp-component-editor/`. All file operations and commands use this base.

## Read First

Before any work, read the static context file `generator/c2-finding-and-singleton-bug.md` in this task folder. It contains:

- The C2 finding text (verbatim from `phase-7-review.md`)
- The e2e-7-1 deviation (e) text describing the bug mechanism (verbatim)
- The current mu-plugin state at task-creation time (line numbers, structural markers)
- The empirical bug-verification probe (`spl_object_hash`)
- Three fix candidates (option a recommended, b and c as fallbacks) with worked code shapes
- The current state of both spec files' skip blocks (line ranges + structural markers)
- Predecessor handoff runtime-read targets per `handoff-runtime-read` lesson
- The explicit out-of-scope list

**The notes file is the runbook.** Reading it first prevents wasted iterations on the wrong fix shape, on stale line-number references, or on accidentally violating the mu-plugin's env-gate or function_exists discipline.

## Predecessor Output (Phase 7.5 dependency: e2e-7.5-1)

This task depends on `e2e-7.5-1` (Sage activation on free Docker site). Before starting, runtime-read e2e-7.5-1's generator handoff at `.context/praxis/specs/automated-e2e-tests/tasks/e2e-7.5-1/handoffs/generator-result-{N}.md` (latest iteration) and confirm:

- Sage is the active theme on the free site (`wp theme list --status=active --field=name` returns `sage`).
- `app('view.finder')` is callable on free (`wp eval 'function_exists("app")'` returns `callable`).

If either assumption does not hold, surface as a finding and route back rather than proceeding. Without Sage active on free, the singleton fix has no effect on free's Chain 4.2 Layer 3.

Per the `handoff-runtime-read` lesson (weight 4), also runtime-read these earlier handoffs because they previously mutated the mu-plugin file you are about to edit:

- `.context/praxis/specs/automated-e2e-tests/tasks/e2e-3-1/handoffs/generator-result-{N}.md` (initial mu-plugin author; latest passing iteration)
- `.context/praxis/specs/automated-e2e-tests/tasks/e2e-3-3/handoffs/generator-result-{N}.md` (path-parity carry-forward fix that shifted line numbers; latest passing iteration)

Line numbers in the static context file's structural-marker citations are accurate at task-creation time but may drift if any other task lands edits before this one runs. Always locate edit sites by structural markers (`add_action('wp_loaded'`, comment-block prefixes like `// STRUCTURAL GAP`), not by hardcoded line numbers.

## Task

### Step 1 — Empirically confirm the bug

Before applying any fix, run the bug-verification probe on both environments and capture the output:

```bash
docker exec wce_premium_php_cli wp eval 'echo spl_object_hash(app("view.finder")) . " | " . spl_object_hash(app("view.finder"));'
docker exec wce_free_php_cli wp eval 'echo spl_object_hash(app("view.finder")) . " | " . spl_object_hash(app("view.finder"));'
```

Both pre-fix outputs should be two distinct hex hashes separated by `|`. Capture verbatim into your handoff. If either environment shows identical hashes pre-fix, the bug has somehow already been resolved — investigate before continuing.

### Step 2 — Apply the singleton fix

In `tests/e2e/mu-plugin/wce-e2e-fixtures.php`, locate the `wp_loaded` action callback by structural marker (the `add_action('wp_loaded', function () {` line). The current invocation `app('view.finder')->addLocation(WCE_E2E_FIXTURES_DIR . '/views');` is the bug.

Apply Option (a) from the static context file's "Fix candidates" section as your default approach: resolve `view.finder` once via `$container->make('view.finder')`, mutate the resolved instance with `addLocation()`, then bind it back as a singleton via `$container->instance('view.finder', $finder)`.

The replacement closure body shape:

```php
add_action('wp_loaded', function () {
    if (!function_exists('app')) {
        return;
    }
    $container = app();
    $finder = $container->make('view.finder');
    $finder->addLocation(WCE_E2E_FIXTURES_DIR . '/views');
    $container->instance('view.finder', $finder);
});
```

If Option (a) fails empirically (post-fix `spl_object_hash` probe still reports distinct hashes), drop down to Option (b) (config-based path extension) or Option (c) (full singleton rebind with constructor). Document the choice and the empirical reason for the fallback in your generator-result handoff's `Deviations` section.

### Step 3 — Verify the fix takes effect

After the mu-plugin edit, restart the FPM containers so the file reload is picked up (if necessary; some Docker setups hot-reload mu-plugins automatically — check by running the probe first). Then re-run:

```bash
docker exec wce_premium_php_cli wp eval 'echo spl_object_hash(app("view.finder")) . " | " . spl_object_hash(app("view.finder"));'
docker exec wce_free_php_cli wp eval 'echo spl_object_hash(app("view.finder")) . " | " . spl_object_hash(app("view.finder"));'
```

Both post-fix outputs must show identical hashes (same instance returned across calls). Capture verbatim.

Note: `wp eval` runs through `wce_*_php_cli`, NOT through FPM. The cli binding behaviour is a useful proxy but not identical to the FPM-served request path. The definitive verification is the kitchen-sink dispatch in Step 5; the spl_object_hash probe is the cheap smoke test.

### Step 4 — Un-skip Chain 4.2 Layer 3 in both spec files

In **`tests/e2e/premium/kitchen-sink.spec.ts`**, locate the skip block by the comment marker `// STRUCTURAL GAP (mu-plugin view-finder singleton bug)`. Remove:

- The multi-line `// STRUCTURAL GAP ...` comment block (currently 16 lines starting around line 530)
- The `if (html.includes('class="wce-preview-error"')) { ... return; }` block that follows it (currently around lines 546–557)

Leave the Layer 3 assertions that come after (`expect(html).toContain('class="test-data-dump"');` and the JSON.parse + toMatchObject block) intact — they are the Layer 3 contract this task makes reachable.

In **`tests/e2e/free/kitchen-sink.spec.ts`**, locate the skip block by the comment marker `// Free-site structural gap surfacing`. Remove:

- The multi-line `// Free-site structural gap surfacing` comment block (currently around lines 416–421)
- The `if (html.includes('class="wce-preview-error"')) { ... return; }` block that follows it (currently around lines 422–430)

Leave the Layer 3 assertions that come after intact.

**Do NOT remove the Chain 4.1-precondition skip block** (the `if (createdPostId === null || nonce === null) { ... test.skip(true, 'Layer 3 readback requires Chain 4.1 success'); }` block). That guards against an unrelated failure mode and remains necessary.

### Step 5 — Sweep for sibling call sites

Apply `lessons/coordinated-fix.md`'s sweep discipline. Run a ripgrep across the project for any other `app('view.finder')->addLocation(` invocation:

```bash
rg -F "app('view.finder')->addLocation(" --type php
rg -F 'app("view.finder")->addLocation(' --type php
```

Expected after fix: zero hits in `tests/e2e/mu-plugin/wce-e2e-fixtures.php` (the only call site, now replaced by the singleton-binding pattern).

If any other call site exists (in plugins, in themes, in other test infrastructure), evaluate per-site: a) is it bug-free because the call is followed by an immediate `view()` on the same line (which would resolve before the instance is GC'd), b) does it suffer the same bug and need the same fix, or c) is it a different binding altogether. Record decisions in a sweep table in your generator-result handoff per `coordinated-fix.md`'s sweep-discipline section.

### Step 6 — Build step (mandatory before browser validation)

This task does not modify any `src/` file (the deliverable is mu-plugin PHP + spec TS), so the standard "build before browser" rule does not apply. The kitchen-sink specs read fixture views, post-type YAMLs, and section YAMLs — none of which require a frontend bundle rebuild.

## Boundaries (out of scope)

Per the static context file's "What this task does NOT do" section:

- Do NOT touch any production plugin code (`site/web/app/plugins/`).
- Do NOT modify the `wpce/theme_directory` filter, `wce_e2e_test` post type registration, the env-gate, or any other mu-plugin behaviour beyond the singleton-binding fix.
- Do NOT touch Chain 5, Chain 4.3, or Chain 6 in either spec file. Those are e2e-7.5-3 and e2e-7.5-4's scope.
- Do NOT remove the `function_exists('app')` guard in the wp_loaded callback. It is correct defensive code per `generator/mu-plugin.md`.
- Do NOT add a separate test file for the singleton behaviour. The kitchen-sink Chain 4.2 Layer 3 is the regression test.
- Do NOT modify `tests/e2e/shared/global-setup.ts` or `tests/e2e/shared/global-teardown.ts`. The mu-plugin's mount lifecycle is unchanged.

## Lessons Prescribed

Two prescribed lessons:

- **`browser-crash-fallback-via-analysis`** (weight 4): if the kitchen-sink dispatch crashes for any reason during your verification, fall back to code-analysis evidence. The `spl_object_hash` probe is itself an example: it is grounded code-analysis evidence for the singleton fix's effect, distinct from a full kitchen-sink run. If full dispatch is blocked, structural reasoning + the cli probe is a valid fallback verdict.

- **`fixture-isolation-for-round-trip-tests`** (weight 5): the un-skip work makes Chain 4.2 Layer 3 reachable, which means the fragments-render path now actually exercises fixture views. Confirm the fixture views (`tests/e2e/fixtures/views/blocks/kitchen-sink-premium.blade.php`, `kitchen-sink-free.blade.php`) are byte-identical to HEAD after the dispatch — `git diff tests/e2e/fixtures/` must be empty per the cleanup invariant.

Apply each by embedding their guidance in your decisions, not by copying the lesson summaries verbatim. The bug-verification probe IS browser-crash-fallback's "code-analysis evidence" tactic; the post-dispatch git-diff check IS fixture-isolation's "fixture isn't corrupted" verification.

## Sweep Table (required per coordinated-fix discipline)

In your generator-result handoff, include a sweep table with these columns:

| Site | Owner task | Decision | Reason |

Capture every `app('view.finder')` reference found in the sweep, every spec-file edit site, and the singleton-binding edit site. The table makes the multi-file scope auditable at a glance.

## Coordination Notes (required)

Document explicitly:

- **Singleton-binding choice**: which option (a/b/c) was selected and why.
- **Empirical verification**: pre-fix and post-fix `spl_object_hash` outputs for both environments.
- **Restart requirement**: whether FPM restart was needed to pick up the mu-plugin reload, or whether the change took effect immediately.
- **Downstream signal**: confirm explicitly that Chain 4.2 Layer 3 is now reachable on both environments, so e2e-7.5-3 (global.yaml fixture) and e2e-7.5-4 (Chain 4.3) can rely on the fragments-render pipeline.

## Output Format

Write your handoff to `handoffs/generator-result.md` per `.context/praxis/templates/handoff/generator-result.md`. Required sections:

- **What was implemented**: the singleton fix, the un-skip edits, and the empirical verification.
- **Files changed**: enumerate with brief change descriptions:
  - `tests/e2e/mu-plugin/wce-e2e-fixtures.php`
  - `tests/e2e/free/kitchen-sink.spec.ts`
  - `tests/e2e/premium/kitchen-sink.spec.ts`
- **Sweep Table**: per the section above.
- **Deviations**: ALWAYS explicitly name the singleton-binding option you used (a / b / c) in the Deviations section, even if you used Option (a) (the recommended default). This is a non-optional disclosure — the evaluator's qualitative review and downstream tasks (e2e-7.5-3 / -4 / -6) reference the binding choice. If you used (a), state "Used Option (a) — singleton-instance rebind via `$container->instance('view.finder', $finder)` per recommended default; no fallback needed." If you used (b) or (c), document the empirical reason (which probe failed under (a) and what the fallback resolved). The evaluator will fail the task if the binding option is not named.
- **Coordination notes**: per the section above.
- **Lessons applied**: how `browser-crash-fallback-via-analysis` and `fixture-isolation-for-round-trip-tests` shaped your decisions.

After writing the handoff, write a brief process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: docker-exec invocation retries, wp-eval quoting issues, locating drifted line numbers via structural markers vs grep. Do not describe what you implemented — that belongs in the handoff.

## Boundaries (general)

You do not run tests or evaluator-shaped validation checks (the kitchen-sink dispatch is the evaluator's job in Phase 2 — your `spl_object_hash` probes are pre-flight smoke tests, not the formal validation).

You do not write progress entries or update task status. A separate documentation agent handles that.

You do not run git commands for staging or committing. The orchestrator handles commits after all agents complete. You may run `git status`, `git diff`, or `git log` to understand current state.

You do not spawn sub-agents. You are a leaf-level specialist.
