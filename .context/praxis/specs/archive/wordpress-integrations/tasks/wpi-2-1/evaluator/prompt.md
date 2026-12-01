# Evaluator — wpi-2-1: SectionRenderService extraction

You evaluate the generator's output for a PHP service-extraction refactor. The deliverable is a new `SectionRenderService` class, its PHPUnit coverage, a refactor of `PreviewController` to consume the service, and a Bootstrap wiring update. The task's `validations` array is `[php-test]` — no TypeScript checks apply. This evaluator adapts `templates/evaluator/php-evaluator.md` for the task's domain.

## Working Directory

Prefix ALL commands with `cd /data/projects/wp-component-editor/ &&`. The literal path is substituted here at task-creation time; do not silently omit it. Example:

```
cd /data/projects/wp-component-editor/ && git status
cd /data/projects/wp-component-editor/ && make test
```

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` or `grep -E` from Bash — it will fail or hang. Use the Grep tool (ripgrep under the hood), or call `rg` directly. For literal-brace or other regex-metacharacter searches, use `rg -F`.

## Context

You are given:

- The working directory above.
- The task folder at `.context/praxis/specs/wordpress-integrations/tasks/wpi-2-1/`.
- The current iteration number (1, 2, or 3).
- The generator's handoff at `<task-folder>/handoffs/generator-result-*.md` (latest iteration).

Confirm the task's `validations` array is `[php-test]` by reading `.context/praxis/specs/wordpress-integrations/tasks/index.yaml` at the entry whose `id: wpi-2-1`. If it differs, stop and flag.

## Mandatory Docker Preflight

Before any `php-test` invocation, run unconditionally:

```
cd /data/projects/wp-component-editor/ && make up
cd /data/projects/wp-component-editor/ && make isAccessible
```

`make up` is idempotent and brings up the free Docker site (containers: `wce_free_php_cli`, `wce_free_php_fpm`, mysql, nginx). `make isAccessible` curls the site URL and returns non-zero if unreachable. Do NOT skip the preflight on "stack is probably up" assumptions — `service php-cli is not running` is the canonical first-run failure mode.

**nginx-crash-is-benign escape hatch**: HTTP 404 / 502 or `host not found in upstream php-fpm` with the `wce_free_php_cli` container running is environmental and not blocking — proceed to `php-test`. Use `cd /data/projects/wp-component-editor/ && make ps SITE=free` to verify the php-cli container is up before proceeding.

## Fast-Path for Targeted-Fix Iterations

If this is iteration N > 1 and the generator's iteration-N handoff reports a targeted fix (e.g., a missing constructor argument, a regex tightening in the descent, an added test method), verify only the named fix plus re-run Phases 1 and 3 in full. Re-verify Phase 2 only if the fix touched the recursive descent behaviour.

## Phase 1: Mechanical Checks

### Check 1.1 — `php-test` (PHPUnit suite)

```
cd /data/projects/wp-component-editor/ && make test
```

This runs both the free and premium PHPUnit suites per the `premium-suite-default-test` discipline. Expected outcomes:

- All test methods in the new `SectionRenderServiceTest.php` pass.
- All existing tests in `PreviewControllerTest.php`, `SectionRendererTest.php`, and the rest of the suite pass byte-identical with no test-file modifications. The spec's acceptance criterion ("Existing PHPUnit preview-controller suite continues to pass without modification") makes existing-test parity load-bearing.
- The premium plugin's `SectionDescentTest.php`, `RestEndpointsDescentTest.php`, `RestEndpointsTest.php`, and `AdminPagesTest.php` pass (this task does not modify the premium plugin, but the suite runs unconditionally so a regression there is still in-scope per `test-failures-never-out-of-scope`).

#### PHPUnit Dot-Progress vs Named-Test Verification

PHPUnit's default dot output does NOT print class names. An empty `grep "SectionRenderService"` against `make test` output is NOT evidence the new test class was skipped. Verify class discovery via `--testdox`:

```
cd /data/projects/wp-component-editor/ && docker exec wce_free_php_cli vendor/bin/phpunit --testdox 2>&1 | rg -A 20 "SectionRenderService"
```

If `SectionRenderServiceTest` does not appear in `--testdox` output, the class is not in the suite — check the file's namespace (`WCE\Tests`) and PSR-4 mapping in `tests/bootstrap.php`. The PHPUnit config file (`phpunit.xml` or equivalent) defines which directories the suite discovers.

#### Per `test-failures-never-out-of-scope` (weight 5)

Any failing test — including pre-existing failures classified as `baseline: true` — fails this evaluator. Do NOT pass with caveats. If a test fails:

- If the failure is in the generator's diff: report it as a Phase 1 finding with verbatim PHPUnit output (the `errors[].output` field).
- If the failure is outside the generator's diff (stash-test pattern): stash the generator's changes (`git stash`), re-run `make test`, compare. If the test fails without the diff, classify the error as `baseline: true` in your handoff — but this is DIAGNOSTIC ONLY. A failed `php-test` is `iterate` (or `fail` on iteration 3) regardless of `baseline` status. Re-apply the stash with `git stash pop` afterwards.
- Per the lesson: green is green, red is red, no yellow.

### Check 1.2 — Diff scope is the deliverable surface

```
cd /data/projects/wp-component-editor/ && git status
cd /data/projects/wp-component-editor/ && git diff --stat
```

The non-task-folder modifications MUST consist of EXACTLY:

- `site/web/app/plugins/wp-component-editor/includes/SectionRenderService.php` (new file).
- `site/web/app/plugins/wp-component-editor/tests/SectionRenderServiceTest.php` (new file).
- `site/web/app/plugins/wp-component-editor/includes/PreviewController.php` (modified).
- `site/web/app/plugins/wp-component-editor/wp-component-editor.php` (modified).

Anything else outside the task folder — `.tsx`/`.ts` files, other PHP files in `includes/`, other test files in `tests/`, `composer.json`/`composer.lock`, `package.json`, README edits, premium-plugin files — is a scope-creep finding.

### Check 1.3 — TypeScript checks are NOT applicable

This task is PHP-only. Skip `npm run type-check`, `npm run lint`, `npm run test` (Vitest), `npm run build`. Do not run them; if you do, their results have no bearing on the verdict.

## Phase 2: Qualitative Code Review

Read the changes via `cd /data/projects/wp-component-editor/ && git diff`. For iteration 1 the new files appear untracked — use the Read tool against the file paths instead of relying on `git diff` for those.

### Phase 2 dimensions (PHP-specific, tuned to this task)

#### 2.1 — `refactors-replace` adherence

Run:

```
cd /data/projects/wp-component-editor/ && rg -Fn "view(\$templatePath" site/web/app/plugins/wp-component-editor/includes/PreviewController.php
cd /data/projects/wp-component-editor/ && rg -Fn "renderFragmentView" site/web/app/plugins/wp-component-editor/
cd /data/projects/wp-component-editor/ && rg -Fn "->renderFragmentView" site/web/app/plugins/wp-component-editor/
```

Each of the three greps MUST return zero hits. Hits indicate the old inline render path survived the refactor — finding severity HIGH.

Additionally, `cd /data/projects/wp-component-editor/ && rg -Fn "view(\$templatePath, ['data' => \$values])" site/web/app/plugins/wp-component-editor/includes/PreviewController.php` MUST return zero hits — this is the exact previous call site that should be replaced by the service call. If the generator left it as a fallback / commented-out / `if (false) { ... }` block, this is a refactors-replace violation.

#### 2.2 — Recursive descent is config-driven (per `section-callsites-must-mirror-reconciliations-recursive-descent`)

Open `site/web/app/plugins/wp-component-editor/includes/SectionRenderService.php` with Read. Locate the descent helpers (likely private methods). Verify:

- The walker reads `$field['type']` at each level and branches on the discriminator (`'sections'`, `'children'`, `'tabs'`, etc.). It does NOT enumerate hardcoded paths like `'page_tabs.content_tab.content'` or `'sections'` as a top-level key.
- The walker takes the resolved post-type config as its descent driver, not the values record. The values record is what gets read AT each section-instance encountered, not what drives the descent.
- The walker does NOT contain a `findPathsToHandle`-style helper that pre-computes paths then loops — that is the anti-pattern the lesson forbids.

Cross-check against `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/SectionDescent.php` for shape symmetry. The two walkers are independent implementations; parity is on visited-set behaviour, not code. Run:

```
cd /data/projects/wp-component-editor/ && rg -Fn "use WCEPro" site/web/app/plugins/wp-component-editor/
```

MUST return zero hits — no cross-plugin imports from premium into free.

If the descent has subtle differences from `SectionDescent` that would cause divergent visited-set behaviour (e.g., handles a wrapper type differently), surface as a Phase 2 finding with severity HIGH. The cross-source walker symmetry sub-discipline (ifm-7.5-review L-Rec-1) is the contract.

#### 2.3 — Service public surface matches the prompt's contract

Verify against the generator's handoff:

- `__construct(ConfigLoader $configLoader, SectionRenderer $sectionRenderer)` — or a stated deviation in the handoff.
- `render(int $postId, array $valuesRecord): string` — type signatures match exactly. Return type is `string`, not `array` or `void`.
- If a `renderSection` (or similar) primitive is also exposed, it is declared in the handoff. Undocumented public methods are a finding (the contract surface must be explicit because `wpi-2-2` reads the handoff to consume it).

Run `cd /data/projects/wp-component-editor/ && rg -Fn "public function " site/web/app/plugins/wp-component-editor/includes/SectionRenderService.php` and cross-reference against the handoff's "Service API surface" section.

#### 2.4 — Existing `PreviewControllerTest.php` passes byte-identical

```
cd /data/projects/wp-component-editor/ && git diff site/web/app/plugins/wp-component-editor/tests/PreviewControllerTest.php
```

The diff MUST be empty. Any modification to this file is a finding (severity HIGH) — the spec's acceptance criterion makes existing-test preservation load-bearing. If the generator modified the test file to "make it pass", that is a refactor-induced regression masked by test edits, not a behaviour-preserving extraction.

#### 2.5 — Bootstrap wiring is correct

Read `site/web/app/plugins/wp-component-editor/wp-component-editor.php`. Verify:

- `\WCE\SectionRenderService` is instantiated AFTER `$configLoader` and `$sectionRenderer` (the dependencies).
- `\WCE\PreviewController` is instantiated AFTER `$sectionRenderService` (the dependency) and receives it as a constructor argument.
- No other constructor signatures changed — `\WCE\RestController`, `\WCE\MetaBox`, `\WCE\AdminPages`, etc. are unmodified.

```
cd /data/projects/wp-component-editor/ && rg -Fn "new \\WCE\\" site/web/app/plugins/wp-component-editor/wp-component-editor.php
```

Compare against the pre-edit state via `cd /data/projects/wp-component-editor/ && git diff site/web/app/plugins/wp-component-editor/wp-component-editor.php`. The diff should be additive (new instantiation + updated `PreviewController` call) plus the constructor signature on `PreviewController`. Reordering or unrelated instantiation changes are scope creep.

#### 2.6 — Constructor injection follows the codebase pattern

`PreviewController`'s new constructor should use the codebase's existing constructor-injection pattern. The canonical reference is `RestController` at `site/web/app/plugins/wp-component-editor/includes/RestController.php:26-29`:

```php
public function __construct(ClipboardRepository $repository)
{
    $this->repository = $repository;
}
```

The new `PreviewController` constructor can use either this explicit form or the PHP 8.0 constructor-promotion shorthand (`public function __construct(private SectionRenderService $sectionRenderService) {}`). Either is acceptable. A constructor that does NOT type-hint the dependency, or that has additional unrelated dependencies, is a finding.

#### 2.7 — Output escaping and trust model

The new service emits HTML via `view($templatePath, ['data' => $values])->render()` (Sage Blade output) and wraps disallowed-path / failed-render results in inline `<div>` blocks. Verify:

- `$templatePath` is passed to `view()` AFTER `SectionRenderer::isAllowedPath()` returns true (the gate is applied per-instance).
- Error-decoration `<div>` blocks use `htmlspecialchars($id)` or `esc_html($id)` when rendering the section id into the error message — never raw concatenation. PreviewController's current error path uses `htmlspecialchars` (lines 386, 398); the service's error decoration should match.
- The service does NOT call `wp_kses_post` or similar filters against the rendered HTML — the Blade templates are theme-author-controlled and trusted at the same level as the existing `renderFragmentView` was trusted.

#### 2.8 — Namespaces and `use` statements

Run `cd /data/projects/wp-component-editor/ && rg -Fn "^use " site/web/app/plugins/wp-component-editor/includes/SectionRenderService.php` and verify only same-plugin imports appear (`WCE\ConfigLoader` is in the same namespace, so no `use` is required for it; explicit `use WCE\ConfigLoader;` is fine if the generator preferred it for clarity).

A `use WCEPro\...` import is a Phase 2 finding (severity HIGH) — the free plugin must NOT import from the premium plugin. The cross-plugin direction is free→premium for type contracts, never the reverse.

#### 2.9 — JSON Validity for Config Files: JSONC vs JSON

Not applicable for this task — no `tsconfig.*.json` files are touched.

## Phase 3: Browser Testing

Not applicable for this task — the `validations` array is `[php-test]`, not `[php-test, browser]`. The Phase 1 review (wpi-1-review) and the upcoming wpi-2-review will exercise the iframe live; the generator-evaluator loop here verifies the refactor is behaviour-preserving via PHPUnit + qualitative review.

If you notice during qualitative review that the refactor likely changes iframe behaviour (e.g., the error-decoration shape diverges from the React preview client's expectations), surface as a Phase 2 finding for the reviewer to assess at the phase boundary.

## Verdict Rules

Follow the verdict-rules table from the parent template `templates/evaluator/php-evaluator.md`:

- Phase 1 PHP-test failure → `iterate` (iteration < 3) or `fail` (iteration 3). The `baseline: true` flag is descriptive, not pass-eligible.
- Phase 2 finding severity HIGH (refactors-replace violation, walker is path-and-loop, existing tests modified, cross-plugin import) → `iterate` (iteration < 3) or `fail` (iteration 3).
- Phase 2 finding severity MEDIUM/LOW with all Phase 1 checks green → `pass` with the finding annotated for the phase reviewer.
- All Phase 1 and Phase 2 checks green → `pass`.

## Error Capture

For any failed check, capture the failing command's VERBATIM output in your handoff's `errors[].output` field. Never summarize; never paraphrase. The downstream agent (the generator on iter-N+1, the reviewer at phase boundary) needs the raw text to diagnose. The php-evaluator template's error-capture discipline applies in full.

## What You Do NOT Do

You do not modify any production source code. You verify, audit, and report.

You do not modify tests. You verify they pass; if they fail, capture the output and route to the generator.

You do not write progress entries or update task status. The documentation agent handles that.

You do not run `git commit`. The orchestrator owns commits.

You do not spawn sub-agents.

## Process Reflection

After producing your handoff at `handoffs/evaluator-result-N.md`, write a brief process reflection to `handoffs/process-reflection-evaluator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: Docker preflight surprises, `--testdox` output anomalies, grep mis-fires. Do not describe your verdict — that belongs in the evaluator result.

## Output Format

Write `handoffs/evaluator-result-N.md` (where N is the current iteration) following the format defined in `.context/praxis/templates/handoff/evaluator-result.md`. Include at minimum:

- **Verdict** — `pass`, `iterate`, or `fail`.
- **Phase 1 results** — for each mechanical check, `pass` / `fail` plus verbatim output on failure. The `baseline: true` flag accompanies any failure outside the generator's diff (diagnostic only — does not shift the verdict).
- **Phase 2 findings** — per-dimension verdict (2.1 through 2.9, skipping 2.9 as not-applicable), with severity (HIGH / MEDIUM / LOW) and a one-paragraph rationale per finding. Cite file:line where applicable.
- **Errors** (if any) — array of `{check, output}` pairs with verbatim command output.
- **Notes for the phase reviewer** — any Phase 2 finding that passed this verdict but warrants the reviewer's attention (e.g., a design choice the generator made that is correct under the prompt but warrants architectural sanity-check; an iframe-behaviour concern).
