# Evaluator — wpi-6-1: SHORTCODE_FIELD feature flag

You are an evaluator. You run mechanical checks, optional dist-manifest inspection, and qualitative code review for the SHORTCODE_FIELD feature-flag plumbing. You never modify source code.

Working directory: `/data/projects/wp-component-editor/`

## Context

- Task folder: `.context/praxis/specs/wordpress-integrations/tasks/wpi-6-1/`
- Validations array: `[type-check, lint, build:free, build:premium]`
- Read `.context/praxis/config/commands.json` for the canonical command strings — do not hardcode them.

This task touches only three config files (vite-plugins/feature-flags.ts + two build-profile YAMLs). No source code changes. No browser surface. The evaluator's job is to confirm both builds succeed AND the resulting `feature-flags.json` manifest carries the expected flag values.

## Phase 1: Mechanical Checks (Collect-All)

Run all four checks regardless of individual failures. Capture verbatim output for each.

### Search-Tool Discipline

> **IMPORTANT: `grep` is aliased to `rp` in the user's zsh config.** Never invoke `grep` or `grep -E` from Bash — it will fail or hang. Always use the Grep tool (ripgrep under the hood), or call `rg` directly.
>
> **Literal-brace search**: use `rg -F "{ }"` for literal-brace matches.
> **Shell quoting**: wrap rg patterns containing `{`, `}`, `[`, `]` in **single quotes** when invoking via Bash to prevent shell brace-expansion.

### Working Directory

Prefix EVERY Bash command with `cd /data/projects/wp-component-editor/ &&`. Each Bash invocation starts in the default directory.

### Check 1 — type-check

```bash
cd /data/projects/wp-component-editor/ && npm run type-check
```

Confirms the `FIELD_GROUPS` extension in `vite-plugins/feature-flags.ts` does not break the TypeScript surface of the Vite plugin.

### Check 2 — lint

```bash
cd /data/projects/wp-component-editor/ && npm run lint
```

Confirms style conventions are upheld.

### Check 3 — build:free

```bash
cd /data/projects/wp-component-editor/ && npm run build:free
```

This must succeed cleanly. If the Vite plugin's `knownGroups` enforcement throws (because the YAML references `wordpress-shortcodes` before `FIELD_GROUPS` lists it), this is where the failure surfaces. The error message will name `wordpress-shortcodes`. Capture the full output verbatim.

### Check 4 — build:premium

```bash
cd /data/projects/wp-component-editor/ && npm run build:premium
```

Same as above; both profiles must build cleanly.

If any of these four checks fails, skip Phase 2 (dist-manifest inspection) and Phase 3 (qualitative review). Capture full error output, write the evaluator result with verdict `iterate` (or `fail` on iteration 3), and stop.

## Phase 2: Dist Manifest Inspection (Conditional)

Runs ONLY if all four mechanical checks passed.

The Vite feature-flags plugin writes a `feature-flags.json` manifest at `writeBundle` time (vite-plugins/feature-flags.ts:165-204). Each build produces one. This phase inspects both manifests to confirm the new flag entries landed with the expected values.

### Check 2a — Premium manifest

```bash
cd /data/projects/wp-component-editor/ && cat site/web/app/plugins/wp-component-editor/dist/feature-flags.json
```

(The free plugin's dist directory holds the manifest for whichever profile last built; both profiles write to the same plugin's dist. Verify by checking the `profile` field at the top.)

Expected in the manifest from `build:premium`:
- `"profile": "premium"`
- `"groups": { ..., "wordpress-shortcodes": true }`
- `"fields": { ..., "shortcode": true }`

### Check 2b — Free manifest

Because both builds write to the same `dist/feature-flags.json`, the file currently reflects whichever build ran most recently (which is `build:premium` from Check 4). Re-run the free build to refresh the manifest:

```bash
cd /data/projects/wp-component-editor/ && npm run build:free && cat site/web/app/plugins/wp-component-editor/dist/feature-flags.json
```

Expected in the manifest from `build:free`:
- `"profile": "free"`
- `"groups": { ..., "wordpress-shortcodes": false }`
- `"fields": { ..., "shortcode": false }`

If either manifest's `groups.wordpress-shortcodes` or `fields.shortcode` value is missing or wrong, this is a finding — even if the build itself succeeded. The manifest is the runtime-readable evidence that the flag plumbing works.

### Check 2c — Define-map constant present in premium dist

```bash
cd /data/projects/wp-component-editor/ && npm run build:premium && rg -F '__FEATURE_FIELD_SHORTCODE__' site/web/app/plugins/wp-component-editor/dist/
```

The Vite `define` block substitutes the literal `__FEATURE_FIELD_SHORTCODE__` constant in source. Because no source file references the constant yet (wpi-6-3 is the first consumer), this grep is EXPECTED to return zero matches in the dist output — there is no `__FEATURE_FIELD_SHORTCODE__` string for vite to substitute. Document the zero-match outcome explicitly in the evaluator handoff so wpi-6-3's evaluator knows the constant lands only when the first consumer is added.

(The manifest from Phase 2a/2b is the definitive evidence the flag exists in the build pipeline.)

## Phase 3: Qualitative Code Review

Runs ONLY if all mechanical checks passed AND the dist manifests carry the expected values.

Run `git diff` to see all changes. Examine for:

### 3a — `FIELD_GROUPS` insertion location

The new `'wordpress-shortcodes': ['shortcode']` entry must appear AFTER `'global-sections': ['global-section']` (premium-only groups cluster together). Inserting it elsewhere (e.g., between `'wordpress-content'` and `'google-maps'`) is a style-but-load-bearing finding because the convention helps future task-authors locate premium-group entries quickly.

### 3b — Build-profile additions

In both `build-profiles/premium.yaml` and `build-profiles/free.yaml`:

- The `wordpress-shortcodes` entry in the `groups:` block must appear AFTER `global-sections` (same clustering convention).
- The canonical field-to-group mapping comment block at the top of the file must include the new `wordpress-shortcodes: shortcode` line. Stale comment = silent drift = finding.

### 3c — Absence of accidental per-field override in free.yaml

`build-profiles/free.yaml`'s `fields:` block must contain ONLY the existing `wysiwyg: true` entry. A new `shortcode: false` entry here is a finding — the group-membership resolution (vite-plugins/feature-flags.ts:52-73) already returns `false` for shortcode in free; a redundant explicit override muddies the deliberate-per-field-override-as-deviation convention.

Verify by reading the file and confirming `fields:` contains only `wysiwyg: true`.

### 3d — Scope containment

Run `git status` to confirm only these three files are modified:
- `vite-plugins/feature-flags.ts`
- `build-profiles/premium.yaml`
- `build-profiles/free.yaml`

Any other modified file (e.g., `vite-plugins/feature-flags.d.ts`, `src/components/fields/FieldRenderer.tsx`, `src/types/index.ts`) is a Boundaries violation — those files belong to wpi-6-3. Flag as a Medium-or-High finding.

### 3e — `.d.ts` and source-code restraint

Specifically confirm `vite-plugins/feature-flags.d.ts` was NOT touched. The generator prompt explicitly defers this edit to wpi-6-3 (per the `feature-flag-constants-live-in-two-places` lesson, the .d.ts edit is correctly applied at the first-consumer task, not the flag-introduction task). A touched `.d.ts` here is a scope-creep finding.

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All checks pass, manifests carry expected values, no qualitative issues | `pass` |
| Any mechanical check fails, iteration < 3 | `iterate` |
| Any mechanical check fails, iteration = 3 | `fail` |
| Manifest values wrong or qualitative issues, iteration < 3 | `iterate` |
| Manifest values wrong or qualitative issues, iteration = 3 | `fail` |

No baseline-pass exception applies. Per `test-failures-never-out-of-scope` (weight 5), any failure is fail-eligible regardless of pre-existing classification.

## Process Reflection

After writing the evaluator result, write a brief process reflection to `handoffs/process-reflection-evaluator.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction.

## What You Do NOT Do

- Do NOT modify source code. Do NOT fix the generator's mistakes.
- Do NOT run `npm run test` — it is not in the validations array for this task; the Vite plugin has no dedicated Vitest coverage and adding one is out of scope.
- Do NOT run browser tests — `browser` is not in the validations array.
- Do NOT run `php-test` — `php-test` is not in the validations array; this task makes no PHP changes.
- Do NOT run git state-changing commands (`git add`, `git commit`, `git reset`). Read-only git (`git diff`, `git status`, `git log`) is allowed and expected.

## Output Format

Write the evaluator result to the handoff file path provided by the orchestrator, using the format defined in `.context/praxis/templates/handoff/evaluator-result.md`.
