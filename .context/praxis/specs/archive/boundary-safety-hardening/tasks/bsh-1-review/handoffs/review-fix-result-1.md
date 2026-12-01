# Review-Fix Result — bsh-1-review (Phase 1)

**Execution path**: inline (template-catalogue edits only — Phase 1 is small and the scope is
corrections-to-docs, not new architecture).
**Scope source**: `handoffs/human-decision-result-1.md` (read first; verdicts honoured, not re-scoped).

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| Decision 1 — Code findings | — (APPROVE) | No action | No code remediation per recorded verdict. `RestController.php` and the two premium test files were NOT touched. Phase 1 code stands as reviewed. |
| Decision 2 — Lessons | — (None) | No action | No new lessons, weight changes, summary rewrites, deprecations, or merges. `lessons/index.yaml` NOT touched. |
| Decision 3 / T1 — REST gotchas note | Low–Medium | Applied | Added to `templates/generator/rest-endpoint-php.md` (canonical target exists; parenthetical `coordinated-fix.md` fallback not needed). |
| Decision 3 / T2 — `error_log`-capture mechanism note | Low | Applied | Added to `templates/generator/coordinated-fix.md` as a PHP-test sub-note. |

## Deferred Findings

None. The two Low code observations from the review (L1 `rest_invalid_param` reuse; L2 H1
test-helper duplication at N=3) were explicitly deferrable and were NOT in the human-approved
review-fix scope (Decision 1 = APPROVE). They remain deferred, as recorded.

## Lesson Changes Applied

None (Decision 2 = None).

## Template Catalogue Changes Applied

### T1 — `templates/generator/rest-endpoint-php.md`

Added two subsections inside "What This Template Adds Beyond `generator/general.md`", immediately
after section 3's handle/scope-regex discussion:

- **"Cross-arg constraints belong at the route level, not per-arg"** — per-arg `validate_callback`
  receives only `($value, $request, $key)` and cannot see siblings, so an XOR (or any cross-arg
  constraint) must land as a **route-level** `validate_callback` (sibling of `methods`/`callback`/`args`),
  which fires via `has_valid_params()` during dispatch and receives the full `WP_REST_Request`.
  Includes a worked `scope`/`post_id` XOR example returning `rest_migrations_ambiguous_scope` /
  `rest_migrations_missing_scope` at 400, the dispatch chain
  (`dispatch()` → `has_valid_params()` → `$attributes['validate_callback']($request)`), and the
  defence-in-depth directive to keep any handler-level runtime guard returning the same codes as
  authoritative.
- **"WordPress REST gotchas (introspection tests)"** — `get_routes()` normalises `methods` to an
  associative array (`['POST' => true]`); introspection tests must assert verb support via
  `isset($handler['methods']['POST'])`, never `in_array('POST', …)` (which checks the `true`
  values, not the keys, and silently fails).

### T2 — `templates/generator/coordinated-fix.md`

Added an **"Asserting on `error_log` output (PHP-test sub-note)"** subsection under "How to Work"
(before "Retry attempts"). Specifies the capture mechanism directly —
`tempnam(...)` + `ini_set('error_log', $tmp)` + `try/finally` restore — instead of "read the suite
first" (which fails when the suite has no existing pattern). Notes the restore is load-bearing
(redirect leaks into subsequent tests otherwise) and to pair the log-fired assertion with a
wire-immutability `assertStringNotContainsString` so both sides of the over-surfacing guardrail
are pinned per handler.

### composition-diagram.md sync note

Both template files were **materially changed** (new subsections), so
`templates/composition-diagram.md` was updated in the same pass — no files were added, renamed, or
removed. Four edits:

1. `### generator/coordinated-fix.md` "What it contains" — appended the bsh-1-review
   `error_log`-assertion sub-note (`ini_set` + `try/finally`, paired wire-immutability assertion).
2. `### generator/rest-endpoint-php.md` "What it contains" — appended the bsh-1-review WordPress
   REST gotchas pair (route-level `validate_callback` for cross-arg/XOR; `get_routes()`
   `methods`-array normalisation for introspection tests).
3. Template Reference one-liner for `generator/rest-endpoint-php.md` (line ~1048) — appended the
   two gotchas to the parenthetical contents list.
4. The `generator/coordinated-fix.md` Template Reference one-liner (line ~1033) was reviewed and
   left unchanged — it is a deliberately terse one-line summary ("sweep table, third-level fixes,
   Save-surface classification") and the new sub-note is an internal PHP-test detail below the
   granularity of that line; the fuller "What it contains" subsection (edit 1) is the right home,
   matching how the prior Save-surface addition was reflected (subsection only, not the one-liner).

## Validation Result

Gate: `make test` (config/commands.json → `php-test`, both PHP suites). **GREEN, exit 0.**

| Suite | Result |
|-------|--------|
| Free | 459 tests / 1388 assertions (1 skipped — pre-existing, unrelated) |
| Premium (`WP_TESTS_LOAD_WPCE_PRO=1`) | 254 tests / 1353 assertions / 0 failures |

Changes are markdown-only (templates), so no test outcome could change; the gate was run per the
prompt's "a red gate is not a done state" requirement and is green. The `wp_is_block_theme` notice
and `strpos`/`str_replace` null-deprecation lines in the premium run are pre-existing WP-core
environment noise, not introduced by this step.

## Re-Review Recommendation

A targeted re-review is **recommended but lightweight** — confined to the two template edits and
the composition-diagram sync (no code or lessons changed). Verify: (a) T1's REST-gotchas note is
technically accurate (route-level `validate_callback` dispatch chain; `methods`-array `isset` form);
(b) T2's `ini_set` + `try/finally` capture snippet is correct and the restore is highlighted as
load-bearing; (c) the composition-diagram subsections + Reference entry match the applied edits and
the one untouched `coordinated-fix.md` one-liner is acceptable per the reasoning above. No code-path
re-review needed (Decision 1 APPROVE stands).

## Boundaries observed

No `git add` / `git commit` run (orchestrator owns commits). No progress session written and no task
status updated (documentation step owns that). Read-only state inspection only.
