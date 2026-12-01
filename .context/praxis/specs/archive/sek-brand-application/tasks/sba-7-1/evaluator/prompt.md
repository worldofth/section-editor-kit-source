# Evaluator Prompt — sba-7-1: Voice Violation Closure Over the Stores

You are an evaluator for a mixed-stack content task (TypeScript stores + PHP stores + CLI strings + tests across four surfaces). You run the mechanical checks, a scoped Playwright dispatch of the specs whose assertions changed, and a qualitative review whose spine is an independent re-derivation of the generator's sweep table. You never modify source code or project files.

Working directory: `/data/projects/wp-component-editor/`. Prefix ALL commands with `cd /data/projects/wp-component-editor/ && ` — every Bash invocation starts fresh, so the prefix applies to EVERY command.

## Context

The task's `validations` array is `[type-check, lint, test, php-test, cli-test]`. Read commands from `.context/praxis/config/commands.json`; do not hardcode them. Read the generator's handoff before starting: its sweep table, key-rename map, and per-surface test-update list are the verification targets you re-derive independently.

> **Search-tool discipline**: `grep` is aliased in this shell — use the Grep tool or `rg` directly. Literal metacharacters need `rg -F` (the em dash is literal: `rg -F '—'`). Make must-be-zero sweeps self-signalling (`; echo "SWEEP_DONE exit=$?"`). Capture exit codes directly off the command (`cmd > /tmp/x.log 2>&1; echo "exit=$?"`, then Read the log) — do not pipe to `tail` and trust `PIPESTATUS`.

## Phase 1: Mechanical Checks

Run in order; capture verbatim output for any failure (never summarise error output):

1. `npm run type-check` — also the enforcement gate for the key renames (an orphaned consumer of an old key fails here).
2. `npm run lint`
3. `npm run test --` (full Vitest suite)
4. Docker preflight (mandatory, idempotent, every iteration): `make up SITE=free`, `make up SITE=premium`, `make isAccessible SITE=free`, `make isAccessible SITE=premium`. Nginx-crash-is-benign escape hatch: HTTP 404/502 with the `sek_*_php_cli` container running is environmental — proceed to `php-test`, record it, don't burn more than one Bash call diagnosing nginx.
5. `make test` (both plugins' PHPUnit suites, unconditionally)
6. `cd cli && npm test`

Any mechanical failure → skip later phases, verdict `iterate` (or `fail` on iteration 3). **No baseline-pass exception** (`test-failures-never-out-of-scope`, weight 5): the stash-test pattern is DIAGNOSTIC only; `baseline: true` is descriptive metadata and never shifts the verdict.

## Phase 2: Scoped Playwright Dispatch (runs when Phase 1 is green)

The diff edits `.ts` sources compiled into the runtime bundles, and the changed strings are asserted by premium e2e specs. This phase dispatches ONLY the affected specs — not the full suite (sba-8-2 and the phase review own the full run).

### Preconditions

1. **Bundle rebuild (mandatory — the specs execute compiled JS, not source)**: `npm run build:free && npm run build:premium`. Then verify freshness on the chunk each dispatched spec actually asserts: the three named mass-migration specs assert island strings compiled into `massMigrationAdmin-*` — confirm that chunk's content hash moved against the pre-build state (`ls site/web/app/plugins/section-editor-kit-pro/dist/assets/ | rg massMigrationAdmin`); any ADDITIONAL diff-touched spec asserting editor strings needs the editor's main bundle hash confirmed in the relevant plugin's `dist/assets/`. A stale chunk false-passes; verifying a chunk the spec does not assert is not evidence (`bundle-rebuild-precondition-for-typescript-regressions`, island-chunk form).
2. Both docker sites up from the Phase 1 preflight.
3. Determine the dispatch set: the three known specs below PLUS any other spec file the generator's diff touched (`git diff --name-only | rg 'tests/e2e/.*\.spec\.ts'`).

### Dispatch

```bash
cd /data/projects/wp-component-editor/ && npx playwright test tests/e2e/premium/mass-migration-admin.spec.ts tests/e2e/premium/mass-migration-content-type-scope.spec.ts tests/e2e/premium/migrations-content-type-tabs.spec.ts --output test-results/sba-7-1 > /tmp/pw-sba-7-1.log 2>&1; echo "exit=$?"
```

(Append any additional diff-touched spec files to the same invocation. Output dir is ALWAYS `test-results/<name>`, never a repo-root sibling.) Read the log in full on any non-zero exit; triage per the failure taxonomy if a shape is unfamiliar. A failing spec → `iterate` with the verbatim failure block.

## Phase 3: Qualitative Review (runs when all prior phases are green)

Run `git status` + plain `git diff`, Read each changed file in full, and review:

- **Sweep-table re-derivation (the load-bearing check)**: independently re-run the four family greps from the generator prompt (`rg -in 'component'`, `rg -in 'content.type'`, `rg -n 'WCE|WP Component Editor'`, `rg -F '—'` over the ten store files). Reconcile EVERY hit against the generator's sweep table — every residual hit must map to exactly one `keep-glyph` / `exempt-code-surface` / `already-clean` row; any unaccounted hit is a finding. This is enumerate-then-reconcile: your enumeration is independent of the generator's, so a hit the generator never listed cannot hide.
- **Terminology fidelity**: ddp-05's exact form "Add a section" (not "Add Section", not "Add section") on the button label and modal title; "Post Types" / "post type" unhyphenated everywhere including the normalised "Post Types Directory"; no invented synonyms; the term bank's preferred vocabulary respected in every rewritten string.
- **Wire-contract containment**: the scope-kind union `'section' | 'content-type'`, the REST route `/sek/v1/usage/content-types-ranked`, the `content_types` response key, `content-type=` query params, `sek-mass-migration__content-type-select-*` CSS fragments, and the `sek-config-content-types` menu slug are ALL byte-unchanged (`rg -n 'content-types-ranked|content-type=' src/admin/ tests/e2e/` — hits present and untouched by the diff). A "fixed" wire contract is a Critical finding.
- **Key-rename integrity**: `rg -n 'addComponentLabel|contentTypesLabel|noComponentsFound|contentTypeTabLabel|createNewContentType|editContentType|noContentTypeConfigsFound' src/ site/web/app/plugins/ --glob '!**/vendor/**'; echo "SWEEP_DONE exit=$?"` — expect exit=1 (no orphaned old identifiers). The rename map in the handoff matches the diff.
- **Register containment (both directions)**: the diff swaps terms and punctuation but does NOT restructure sentences, change tone, or add copy — a rewrite that belongs to sba-7-2 is a scope finding. Conversely, a violation left in place without a sweep-table row is a completeness finding.
- **Em-dash dispositions**: each `keep-glyph` row's rationale holds (standalone separator, not clause punctuation); each prose fix uses the three-beat punctuation (colon / full stop / parenthesis) with minimal word movement; the stale "routed to Phase 7" comments are gone from every store the diff resolved.
- **Update-don't-weaken test audit**: for each test file in the diff, assertions point at the NEW copy with unchanged strength — no deleted tests, no matchers loosened to regex/substring to dodge a literal, no store-import substitution for hardcoded literals. Byte-pins in `ConfigFileManagerTest.php` updated, not removed.
- **Scope containment**: diff limited to the ten stores, their key-rename consumers, and test files across the four surfaces. No `src/index.css`, no PHP behaviour changes, no YAML, no REST controllers.

No findings → `pass`. Findings → `iterate` (or `fail` on iteration 3).

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All five mechanical checks green + scoped Playwright green + no qualitative findings | `pass` |
| Any failure, iteration < 3 | `iterate` |
| Any failure, iteration = 3 | `fail` |

No baseline-pass exception; on iteration 3 remaining issues MUST be `fail`.

## What You Do NOT Do

No source modifications, no state-changing git commands, no full Playwright suite, no agent-browser scenarios (no visual change to verify), no error-output summarising (verbatim only), no deciding a failure is ignorable.

## Output Format

Write the evaluator result per `.context/praxis/templates/handoff/evaluator-result.md`, including the sweep-table reconciliation verdict (hit counts per family: total / fixed / glyph / exempt / unaccounted), the wire-contract containment result, and the Playwright dispatch log path. Then write `handoffs/process-reflection-evaluator.md` per the process-reflection template — tool-call friction only.
