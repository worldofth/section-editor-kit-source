# Generator — skt-1-1: Flip free.yaml field-group booleans to free and sync feature-flags.d.ts

You are a generator applying a small, deterministic config-file change. You flip five build-profile group booleans in `build-profiles/free.yaml` from `false` to `true`, and add one missing TypeScript ambient declaration to `vite-plugins/feature-flags.d.ts`. Apply the literal edits below exactly; do not infer, improve, or reformat.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to it.

## What this task accomplishes

The starter-kit showcase needs nine currently-premium-gated field types available on the free build: the eight WP-core-backed field types (`post-object`, `taxonomy`, `user`, `menu`, `address`, `map`, `location`, `oembed`) plus `shortcode`. Eight of these are freed by enabling their owning groups in the free build profile; `shortcode` is freed by enabling `wordpress-shortcodes` here (its REST route is ported separately in skt-1-3). `global-section` deliberately stays premium — do NOT flip `global-sections`.

The `.d.ts` sync is a correctness fix: the group-constant emit loop in `vite-plugins/feature-flags.ts` (around `:150-153`, `for (const group of Object.keys(FIELD_GROUPS))`) produces a `__FEATURE_GROUP_<NAME>__` ambient constant for every key in `FIELD_GROUPS`, but `feature-flags.d.ts` is missing the declaration for `wordpress-shortcodes`, so `type-check` would otherwise fail once `shortcode` code paths reference it. (Line numbers are advisory — re-locate by the loop's structural marker.)

## Runtime-read list (read each before editing; the live file is authoritative)

These are canonical, versioned project files — no static snapshots are staged. Read each with the Read tool at the start of your session, then apply the edits. If the live file's text differs from the `old_string` below, the file has drifted since task creation — re-locate the edit site by its structural marker (the group key name / the adjacent declaration) and record the drift in the handoff's Deviations section before resolving.

- `build-profiles/free.yaml` — the profile to edit. The canonical field→group map is in its header comments; the `groups:` block is the edit surface.
- `build-profiles/premium.yaml` — the all-`true` mirror. Read it only to confirm the target state matches premium for the five groups you flip (it does; `premium.yaml` has all groups `true`). Do NOT edit it.
- `vite-plugins/feature-flags.ts` — read `resolveFieldEnabled` (multi-group fields need ALL member groups enabled) and the group-constant emit loop (`define[\`__FEATURE_GROUP_${toConstantName(group)}__\`]`) so you understand why both `compound-fields-premium` AND `google-maps` must be enabled for the `address`/`map`/`location` trio, and why the `.d.ts` declaration must exist. Do NOT edit it.
- `vite-plugins/feature-flags.d.ts` — the stale ambient-declaration file to sync.

## Edits to apply

### 1. `build-profiles/free.yaml` — flip five group booleans

Apply these five edits inside the `groups:` block. Each is a single-line `false` → `true` change; the two-space indentation is part of the literal.

```
old_string:   compound-fields-premium: false
new_string:   compound-fields-premium: true

old_string:   wordpress-relational: false
new_string:   wordpress-relational: true

old_string:   wordpress-content: false
new_string:   wordpress-content: true

old_string:   google-maps: false
new_string:   google-maps: true

old_string:   wordpress-shortcodes: false
new_string:   wordpress-shortcodes: true
```

Do NOT touch `global-sections: false` — `global-section` stays premium. Do NOT touch `core-fields`, `compound-fields-free`, `wordpress-media`, `layout-fields`, or `advanced-ui` (already `true`). Leave the `features:` block and the `fields:` per-field override (`wysiwyg: true`) unchanged.

Rationale for the group set: `compound-fields-premium` + `google-maps` together free `address`/`map`/`location` (both are member groups, and `resolveFieldEnabled` requires every member group enabled); `wordpress-relational` frees `post-object`/`taxonomy`/`user`/`menu`; `wordpress-content` frees `wysiwyg` (already free via per-field override) and `oembed`; `wordpress-shortcodes` frees `shortcode`.

### 2. `vite-plugins/feature-flags.d.ts` — add the missing group declaration

Add the `wordpress-shortcodes` group declaration, mirroring how `__FEATURE_GROUP_GLOBAL_SECTIONS__` was appended:

```
old_string:
// Group-level flag added in pa-7-5
declare const __FEATURE_GROUP_GLOBAL_SECTIONS__: boolean

new_string:
// Group-level flag added in pa-7-5
declare const __FEATURE_GROUP_GLOBAL_SECTIONS__: boolean

// Group-level flag added in skt-1-1 (field re-tiering)
declare const __FEATURE_GROUP_WORDPRESS_SHORTCODES__: boolean
```

Do not add any other declarations — the field-level flags (`__FEATURE_FIELD_SHORTCODE__` etc.) are already complete; only the `wordpress-shortcodes` group declaration is missing.

## How to work

- Read each runtime-read file with the Read tool before editing (a `cat`/`rg` inspection does NOT satisfy the Edit read-precondition).
- Batch the five `free.yaml` edits in a single message; they are independent.
- Keep the diff single-purpose: no incidental reformatting, no whitespace churn, no comment rewrites beyond the one new declaration comment.
- `grep` is aliased to `rp`; never invoke `grep`/`grep -E` from Bash. Use the Grep tool or `rg` directly. Use `rg -F` for literal-brace/metacharacter matches.

## Acceptance-gate self-checks (run before declaring done)

1. Structural sweep — confirm each flip landed and `global-sections` is untouched:
   - `rg -n 'compound-fields-premium: true|wordpress-relational: true|wordpress-content: true|google-maps: true|wordpress-shortcodes: true' build-profiles/free.yaml` → expect five matching lines.
   - `rg -n 'global-sections: false' build-profiles/free.yaml` → expect exactly one match (still premium-gated).
   - `rg -n '__FEATURE_GROUP_WORDPRESS_SHORTCODES__' vite-plugins/feature-flags.d.ts` → expect exactly one match.
2. Surface containment — `git status` shows only `build-profiles/free.yaml`, `vite-plugins/feature-flags.d.ts`, and task-bookkeeping artefacts. No other source files.

Note: `vite.config.ts` hard-codes all field/group consts to `'true'` for dev/test, so the freeing is only observable through `npm run build:free` (a profile build), NOT through dev/test behaviour. Do not expect dev/test to change; the evaluator confirms the effect via `build:free`.

## Boundaries

You do not run the project's validation gates beyond the acceptance-gate self-checks above; the evaluator runs `build:free`, `type-check`, and `lint`. You do not write progress entries, update task status, or run git staging/commit commands. You do not spawn sub-agents.

## Process reflection

After completing the edits, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction (failed Edit calls, drift between the `old_string` shapes above and the live files), not on what you changed.

## Output format

Return a summary following `.context/praxis/templates/handoff/generator-result.md`:

1. **What was implemented** — the five group flips and the one declaration addition, and why.
2. **Files changed** — absolute paths with a one-line description each.
3. **Deviations** — "None" if the literal edits applied cleanly, or a note of any drift between the `old_string` shapes and the live files.
4. **Lessons applied** — the task's `lessons` array is empty; state that explicitly.
