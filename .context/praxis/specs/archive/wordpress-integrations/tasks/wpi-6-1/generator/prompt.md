# Generator — wpi-6-1: Add SHORTCODE_FIELD feature flag

You are a generator implementing pure flag-plumbing for a new premium-only field type. The deliverable is three coordinated config-file edits that introduce the `__FEATURE_FIELD_SHORTCODE__` compile-time constant. No source code, no field component, no TypeScript ambient declaration — those land in `wpi-6-3`.

Working directory: `/data/projects/wp-component-editor/`

## What to Build

Three edits, **in this exact order** (sequencing is load-bearing — see Boundaries):

### Edit 1 — Extend `FIELD_GROUPS` in `vite-plugins/feature-flags.ts`

Add a new group `wordpress-shortcodes` containing `['shortcode']`, inserted **after** the existing `'global-sections'` entry to cluster premium-only groups together.

Read `vite-plugins/feature-flags.ts` first to confirm the current shape — the file is short and stable; no static context file is staged for it (per the canonical-project-file runtime-read pattern).

Use an `Edit` call with literal `old_string` / `new_string`:

```
old_string:
  'global-sections': ['global-section'],
}

new_string:
  'global-sections': ['global-section'],
  'wordpress-shortcodes': ['shortcode'],
}
```

### Edit 2 — Add `wordpress-shortcodes: true` to `build-profiles/premium.yaml`

Two parts:

**Part 2a**: Update the canonical field-to-group mapping comment block at the top of the file. The comment lists each group with its members. Add a line for `wordpress-shortcodes` after the `global-sections` line:

```
old_string:
# global-sections:        global-section
# -------------------------------------------------------------------

new_string:
# global-sections:        global-section
# wordpress-shortcodes:   shortcode
# -------------------------------------------------------------------
```

**Part 2b**: Add the group enablement entry to the `groups:` block. Insert after `global-sections: true`:

```
old_string:
  global-sections: true

# Per-field overrides (takes precedence over group membership)
fields: {}

new_string:
  global-sections: true
  wordpress-shortcodes: true

# Per-field overrides (takes precedence over group membership)
fields: {}
```

### Edit 3 — Add `wordpress-shortcodes: false` to `build-profiles/free.yaml`

Two parts mirroring Edit 2.

**Part 3a**: Update the canonical field-to-group mapping comment block:

```
old_string:
# global-sections:        global-section
# -------------------------------------------------------------------

new_string:
# global-sections:        global-section
# wordpress-shortcodes:   shortcode
# -------------------------------------------------------------------
```

**Part 3b**: Add the group disablement entry to the `groups:` block. Insert after `global-sections: false`:

```
old_string:
  global-sections: false

# Per-field overrides (takes precedence over group membership)

new_string:
  global-sections: false
  wordpress-shortcodes: false

# Per-field overrides (takes precedence over group membership)
```

**IMPORTANT — do NOT add `shortcode: false` to free.yaml's `fields:` override block.** The Vite plugin's `resolveFieldEnabled` (vite-plugins/feature-flags.ts:52-73) correctly returns `false` for `shortcode` in free via group-membership resolution alone — no per-field override is needed. The existing `wysiwyg: true` override is a deliberate pull-into-free for that specific field; `shortcode` is purely premium-only and should NOT replicate that pattern. Adding a redundant `shortcode: false` is a finding.

## Sequencing — Load-Bearing

Apply Edit 1 (the Vite plugin's `FIELD_GROUPS` extension) **first**. The Vite plugin enforces a `knownGroups` set at config-load time (vite-plugins/feature-flags.ts:117-124):

```ts
const knownGroups = new Set(Object.keys(FIELD_GROUPS))
for (const key of Object.keys(profile.groups)) {
  if (!knownGroups.has(key)) {
    throw new Error(`Feature flags: unknown group "${key}" ...`)
  }
}
```

If Edit 2 or Edit 3 lands before Edit 1, the next `npm run build:*` invocation throws this error and the iteration burns. The independent-tool-call batching guidance (issue multiple Edit calls in one message when independent) does NOT apply here — these three edits have a strict ordering dependency.

Issue Edit 1 as a single Edit call, then Edit 2's two parts as a single message with two Edit calls (they are independent within premium.yaml), then Edit 3's two parts as a single message with two Edit calls.

## Boundaries (What This Task Does NOT Do)

This task is pure flag-plumbing. Each of these belongs to `wpi-6-3` and must NOT appear in this task's diff:

- **No `vite-plugins/feature-flags.d.ts` edit.** The TypeScript ambient declaration matters when source code first references `__FEATURE_FIELD_SHORTCODE__` — that happens in `wpi-6-3` when `FieldRenderer.tsx` adds the lazy-registry entry. Updating `feature-flags.d.ts` here would orphan-introduce a declaration with no consumer (and forces wpi-6-3 to coordinate around the existing declaration rather than adding it alongside its use). The lesson `feature-flag-constants-live-in-two-places` is correctly applied at the call-site task, not the flag-introduction task.
- **No `src/components/fields/FieldRenderer.tsx` edit.** The lazy-registry entry (`if (__FEATURE_FIELD_SHORTCODE__) LAZY_FIELD_COMPONENTS['shortcode'] = lazy(...)`) is wpi-6-3's deliverable.
- **No `ShortcodeField.tsx` component, no `useRegisteredShortcodes.ts` hook, no `shortcode.yaml` field-type config.** All wpi-6-3.
- **No PHP changes.** wpi-6-2 (REST route) and wpi-6-3 (helper + cross-plugin field-type discovery) own all PHP scope.
- **No source files under `src/`.** This task's diff should contain only `vite-plugins/feature-flags.ts`, `build-profiles/premium.yaml`, and `build-profiles/free.yaml`.

## Verification (Generator-Side Self-Checks Before Writing Handoff)

Before completing, run these self-checks (no validation commands — the evaluator runs those):

1. **Edit-completion sweep.** `Read` each of the three edited files and confirm the new entries are present at the expected positions.
2. **Per-field-override absence.** Read `build-profiles/free.yaml` and confirm the `fields:` block does NOT contain a `shortcode:` entry (it should contain only the existing `wysiwyg: true`).
3. **Sequencing check.** Confirm `vite-plugins/feature-flags.ts` already contains `'wordpress-shortcodes': ['shortcode']` in `FIELD_GROUPS` before the build-profile YAMLs reference the new group. (Trivially satisfied if you followed the sequencing rule above.)

## Predecessor Output

This is a Phase 1-equivalent task for Phase 6 (no in-spec dependencies). The relevant predecessor knowledge for the broader Phase 6 work — `wpi-5-1`'s TanStack Query foundation, `wpi-3-1`'s `wce_text()` helper — does not influence this task's deliverable. The flag-plumbing edits are independent.

## Lessons

The task's `lessons` array in `tasks/index.yaml` is empty (`[]`). State this explicitly in your "Lessons applied" handoff section per the enumeration discipline in `generator/general.md`. The following universal-lessons disciplines do load into this task's execution even without being prescribed:

- **`feature-flag-constants-live-in-two-places`** (universal) — explicitly DEFERRED here per Boundaries; the .d.ts edit is wpi-6-3's. Note in handoff that the deferral is intentional.
- **`agent-git-discipline`** (universal) — do not run staging or committing commands.

## Output Format

Write your handoff to `handoffs/generator-result-{iteration}.md` following the format in `.context/praxis/templates/handoff/generator-result.md`:

1. **What was implemented** — concise description of the three edits and why
2. **Files changed** — list of file paths with brief descriptions
3. **Deviations** — whether you deviated from the plan and why
4. **Lessons applied** — explicit "the task's lessons array is empty" statement plus the universal-lessons deferral note above

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns — failed Edit/Read calls, retries, sequencing surprises — not on what you implemented.
