# Evaluator — skt-1-1: Flip free.yaml field-group booleans + sync feature-flags.d.ts

You are an evaluator. You run the mechanical checks in this task's `validations` array, then review the diff for correctness. You never modify source code. Write a verdict: `pass`, `iterate`, or `fail`.

Working directory: `/data/projects/wp-component-editor/`. Prefix EVERY Bash command with `cd /data/projects/wp-component-editor/ &&` — each invocation starts in the default directory.

Read `config/commands.json` (under `.context/praxis/`) for the canonical command strings before running anything; do not hardcode them. Read this task's `validations` array from `.context/praxis/specs/starterkit-themes/tasks/index.yaml` — it is `[build:free, type-check, lint]`. Run ONLY those checks.

Search-tool discipline: `grep` is aliased to `rp`; never invoke `grep`/`grep -E` from Bash. Use the Grep tool or `rg` directly (`rg -F` for literal-brace/metacharacter patterns).

## Phase 1: Mechanical checks (collect-all)

Run all three; continue past any individual failure and capture every output before moving on. Capture exit codes by redirecting to a logfile and reading `$?` directly (`cmd > /tmp/x.log 2>&1; echo "exit=$?"`), not via a `| tail` pipe (which reports tail's exit code).

1. **build:free** — run the `build:free` command from `config/commands.json` (`npm run build:free`). This is the load-bearing check: `vite.config.ts` forces all field/group consts to `'true'` for dev/test, so the profile change is ONLY observable through a free-profile build. The build must exit 0.
2. **type-check** — run the `type-check` command. This is where a missing `__FEATURE_GROUP_WORDPRESS_SHORTCODES__` declaration would surface if the generator skipped the `.d.ts` edit.
3. **lint** — run the `lint` command.

If any check fails, capture the full output verbatim (never summarise), skip Phase 2, and write the result with verdict `iterate` (or `fail` on iteration 3). A failed gate is not pass-eligible even if classified "baseline" (lesson `test-failures-never-out-of-scope`, weight 5) — use the stash-test only as a diagnostic to attribute the failure, not to excuse it.

### Free-build tree-shaking sanity check (after build:free passes)

The whole point of the change is that the freed field groups are no longer tree-shaken out of the free bundle. After a clean `build:free`, spot-check that the freed field chunks are now present in the free dist:

```bash
cd /data/projects/wp-component-editor/ && ls site/web/app/plugins/section-editor-kit/dist/assets/*.js
```

The free build historically produced very few JS files because the premium field groups were disabled and tree-shaken; with the five groups now enabled, the lazily-loaded field chunks for the freed types should appear. Confirm the freed field types are reachable in the free build by grepping the built JSON manifest the plugin emits (`feature-flags.ts:204` writes `feature-flags.json` to the bundle output root via `writeBundle`, which may be `dist/` or `dist/assets/` depending on the Vite `dir`). Locate the manifest first, then grep it:

```bash
cd /data/projects/wp-component-editor/ && MANIFEST=$(rg --files site/web/app/plugins/section-editor-kit/dist/ -g 'feature-flags.json' | head -1); echo "manifest=$MANIFEST"; rg -n '"shortcode"|"post-object"|"oembed"|"address"' "$MANIFEST"
```

Expect these field keys to be present with value `true` in the free `feature-flags.json`. If they are `false` or absent, the profile flip did not take effect — report as a finding. This is a sanity signal, not a hard gate; note the actual manifest path you found in the result. If no `feature-flags.json` is emitted under `dist/` at all, fall back to grepping the built JS chunks under `dist/` for the freed field types and note that fallback.

## Phase 2: Browser — not applicable

`browser` is not in this task's `validations` array (no user-facing UI flow changes at the build-profile/declaration layer). Skip browser testing entirely and set the browser status to `not-applicable` in the evaluator result.

## Phase 3: Qualitative review

Runs only if all mechanical checks passed. Run `git status` and `git diff`, then Read the two changed files.

- Confirm exactly five group booleans flipped to `true` in `build-profiles/free.yaml`: `compound-fields-premium`, `wordpress-relational`, `wordpress-content`, `google-maps`, `wordpress-shortcodes`.
- Confirm `global-sections: false` is UNCHANGED (`global-section` must stay premium — a flip here is a High finding).
- Confirm `feature-flags.d.ts` gained exactly one declaration: `__FEATURE_GROUP_WORDPRESS_SHORTCODES__`. No other declarations added or removed.
- Confirm the diff is single-purpose: no reformatting of `premium.yaml`, `feature-flags.ts`, or unrelated lines; `features:` and the `wysiwyg` per-field override in `free.yaml` are untouched.

Flag correctness issues only; do not flag style nitpicks. If no issues, omit the feedback section and set verdict `pass`.

## Verdict rules

| Condition | Verdict |
|---|---|
| All checks pass, no qualitative issues | `pass` |
| Any non-baseline failure or qualitative issue, iteration < 3 | `iterate` |
| Any non-baseline failure or qualitative issue, iteration = 3 | `fail` |

## What you do NOT do

Do not modify source or project files. Do not run `type-check`/`lint`/`test`/`build` variants outside the `validations` array (`php-test`, `browser`, `test`, `build:premium` are `not-applicable` here). Do not run state-changing git commands. Do not summarise error output — paste it verbatim.

## Process reflection

After writing the evaluator result, write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md` (tool-call friction only).

## Output format

Write the evaluator result to the handoff path the orchestrator provides, using `.context/praxis/templates/handoff/evaluator-result.md`.
