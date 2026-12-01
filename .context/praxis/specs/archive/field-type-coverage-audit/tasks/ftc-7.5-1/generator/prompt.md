# Generator Prompt — ftc-7.5-1

You are a generator implementing an adhoc Phase 7.5 refactor: reclassify three field types (`block-padding`, `link`, `icon`) from premium-tier to free-tier in the build profile, re-migrate their YAMLs from the pro plugin back to the free plugin, and synchronise the cross-source artefacts that describe the free/pro distribution.

This task adapts `templates/generator/refactor.md`. Read that template first for the universal refactor disciplines (introduce-new-then-delete-old, deletion-list-as-authorisation-contract, what-stays clause, predecessor-output runtime-read, agent-git-discipline boundary). The sections below specialise the template for this task's specific shape.

## Working Directory

All paths are relative to `/data/projects/wp-component-editor/`. Use that as the literal working directory for every Bash command (`cd /data/projects/wp-component-editor/ && ...`).

## Predecessor Output

This task depends on `ftc-5-1` (YAML migration free → pro) and `ftc-7-1` (dropdown UX fix). Both passed cleanly with no budget-counted deviations.

### ftc-5-1 — what it produced

ftc-5-1 migrated 11 premium field-type YAMLs from `site/web/app/plugins/wp-component-editor/configs/field-types/` to `site/web/app/plugins/wp-component-editor-pro/configs/field-types/` via `git mv`:

```
post-object.yaml, taxonomy.yaml, user.yaml, menu.yaml, address.yaml,
map.yaml, location.yaml, link.yaml, icon.yaml, block-padding.yaml, oembed.yaml
```

ftc-5-1 also extended `package.json`'s `lint:config:field-types` script to scan both directories sequentially with `&&`. The plugin loader at `site/web/app/plugins/wp-component-editor/includes/AdminPages.php` was NOT touched — it already sweeps both directories conditional on `is_plugin_active(...)`. ftc-5-1 reported zero deviations.

**ftc-5-1's deliverable is the contract this task partially reverses for three of the 11**. After this task lands, the post-migration distribution becomes: **3 in free (block-padding, link, icon) + 8 still in pro (post-object, taxonomy, user, menu, address, map, location, oembed)** + the pre-existing pro `shortcode.yaml` (untouched) + the pre-existing 26 free-tier YAMLs (untouched) = 29 free / 9 pro after this task lands.

### ftc-7-1 — what it produced

ftc-7-1 removed `search.trim().length > 0` from the `enabled` clause of `src/hooks/usePostSearch.ts` and `src/hooks/useUserSearch.ts`, inverted four tests, added two loading-state tests, and added `wpi-5-4-fixture` to `site/web/app/themes/sage/config/post-types/main.yaml` (one-line additive). None of this is relevant to the current task — it's only a sequencing dependency because Phase 7.5 was carved off after Phase 7 closed.

### Reading order

Before editing any file, read the latest iteration of:

```
Glob '.context/praxis/specs/field-type-coverage-audit/tasks/ftc-5-1/handoffs/generator-result-*.md'
Glob '.context/praxis/specs/field-type-coverage-audit/tasks/ftc-5-1/handoffs/evaluator-result-*.md'
```

Read the highest-numbered file in each. If the diff between the briefing above and the actual handoff surfaces any discrepancy (e.g., a deviation not summarised here), trust the handoff over this briefing per `handoff-runtime-read` (weight 5).

## The Load-Bearing Scope Decision — `compound-fields` Group Narrowing

This is the highest-friction part of the task; address it explicitly before any other edit.

### The problem

The build profiles use a group-driven feature-flag pattern. `vite-plugins/feature-flags.ts` defines `FIELD_GROUPS`:

```typescript
'compound-fields': ['block-padding', 'link', 'address', 'map', 'location'],
'advanced-ui': ['icon'],
```

`build-profiles/free.yaml` currently has both groups disabled (`compound-fields: false`, `advanced-ui: false`). `build-profiles/premium.yaml` has both enabled.

If you simply flip `compound-fields: true` in `free.yaml`, you enable ALL FIVE fields in that group — including `address`, `map`, `location`, which must remain premium-only per the spec. That contradicts the task title which scopes the reclassification to `block-padding`, `link`, and `icon` only.

### The decision

**Split `compound-fields` into two groups**: `compound-fields-free` (block-padding, link) and `compound-fields-premium` (address, map, location). Update the FIELD_GROUPS mapping accordingly. Update `build-profiles/free.yaml` to enable `compound-fields-free` and `advanced-ui` (the latter contains only `icon`). Update `build-profiles/premium.yaml` to enable BOTH `compound-fields-free` AND `compound-fields-premium` (preserving the premium build's full coverage).

### Why this shape

The group-driven feature-flag pattern is the project's canonical mechanism for tier classification. Adding per-field overrides in `free.yaml` (e.g., `__FEATURE_FIELD_BLOCK_PADDING__: true` outside the group system) would break the pattern and create two parallel tier-decision surfaces. Splitting the group preserves "group membership = tier classification" as the single source of truth.

The alternative (rename `compound-fields` to `compound-fields-premium`, add a new `compound-fields-free` group) is the same shape stated differently. Pick whichever name minimises diff churn — if the existing premium build's group order is alphabetic or grouped semantically, name the new groups to fit.

### Cascading edits

- `vite-plugins/feature-flags.ts` lines 13 (or thereabouts — re-read; line numbers may drift): split the `compound-fields` entry into two entries.
- `build-profiles/free.yaml`: enable `compound-fields-free` and `advanced-ui`; ensure `compound-fields-premium` (if newly named) remains `false`.
- `build-profiles/premium.yaml`: enable the two new groups (`compound-fields-free`, `compound-fields-premium`) and remove the old `compound-fields` entry. Net effect: identical coverage on premium.
- If any other file in the repo references `compound-fields` as a group identifier (rg `compound-fields` across `src/`, `vite-plugins/`, `vite.config.ts`, `build-profiles/`, `tests/`, `docs/`), it needs renaming or splitting accordingly. **rg first** before assuming the rename is single-file.

## Step 1 — Read Current State

Before editing, read these files (issue all Reads in one batch):

- `build-profiles/free.yaml`
- `build-profiles/premium.yaml`
- `vite-plugins/feature-flags.ts`
- `vite-plugins/feature-flags.d.ts`
- `vite.config.ts` (the `define` block — locate by name; the briefing's line numbers may have drifted)
- `package.json` (to confirm the `lint:config:field-types` script still scans both directories — per ftc-5-1's edit)
- `.context/praxis/diagrams/architecture/field-type-coverage.md` (read the rows for block-padding, link, icon)
- `.context/praxis/specs/field-type-coverage-audit/spec.md` lines 130-160 (covers the "Free/pro YAML topology" subsection heading at 136, the table at 138-141, and the follow-up prose at 143)
- `.context/praxis/diagrams/architecture/field-type-addition-surface.md` (scan for any premium-only enumeration mentioning the three targets)

This confirms current state against the briefing and protects against drift since briefing-authoring time (per `handoff-runtime-read` weight 5).

## Step 2 — Edits

### Build profile + feature-flag group split

1. **`vite-plugins/feature-flags.ts`** — split the `compound-fields` entry into `compound-fields-free: ['block-padding', 'link']` and `compound-fields-premium: ['address', 'map', 'location']`. Preserve all other group entries.

2. **`build-profiles/free.yaml`** — replace `compound-fields: false` with `compound-fields-free: true` and `compound-fields-premium: false`. Change `advanced-ui: false` to `advanced-ui: true`. Preserve the rest of the file.

3. **`build-profiles/premium.yaml`** — replace `compound-fields: true` with `compound-fields-free: true` and `compound-fields-premium: true`. Preserve the rest.

4. **Sweep for stale `compound-fields` references** — `rg -n 'compound-fields' --glob '!node_modules' --glob '!dist'`. Every hit outside the three files above is a stale reference that needs renaming or splitting. Common surfaces to expect: TypeScript types that enumerate group names, build-script logging strings, tests asserting group membership. Do NOT add `--glob '!.context'` — the lessons and templates may legitimately mention the old name; update those too.

### YAML migration (pro → free)

Use `git mv` (NOT `mv` + `git add`) so git's rename detection fires and the file history chains back through ftc-5-1 to the pre-migration location:

```bash
cd /data/projects/wp-component-editor/ && git mv \
  site/web/app/plugins/wp-component-editor-pro/configs/field-types/block-padding.yaml \
  site/web/app/plugins/wp-component-editor/configs/field-types/block-padding.yaml

cd /data/projects/wp-component-editor/ && git mv \
  site/web/app/plugins/wp-component-editor-pro/configs/field-types/link.yaml \
  site/web/app/plugins/wp-component-editor/configs/field-types/link.yaml

cd /data/projects/wp-component-editor/ && git mv \
  site/web/app/plugins/wp-component-editor-pro/configs/field-types/icon.yaml \
  site/web/app/plugins/wp-component-editor/configs/field-types/icon.yaml
```

The three YAMLs are `tracked` (committed by ftc-5-1); `git mv` is the correct command per the refactor template's git-tracking-status discipline.

### `lint:config:field-types` script

The script already scans both directories (ftc-5-1's edit is intact per the briefing). Re-read `package.json` to confirm; if drift happened between briefing-authoring and execution, leave the script as-is — both directories will continue to scan correctly because the three migrated YAMLs land in the directory the free-plugin invocation scans.

### Feature-flag constants verification (`feature-flag-constants-live-in-two-places` — weight 2)

The three field types already have ambient + define constants per the briefing:
- `vite-plugins/feature-flags.d.ts` declares `__FEATURE_FIELD_BLOCK_PADDING__`, `__FEATURE_FIELD_LINK__`, `__FEATURE_FIELD_ICON__`.
- `vite.config.ts` define block sets each to `'true'` (dev/test defaults; the featureFlagsPlugin overrides them during builds based on the build profile).

These declarations remain correct after the reclassification — the constants exist regardless of tier; only the build-time enablement changes via group membership. **No edits to the ambient `.d.ts` or `vite.config.ts` define block are required for the existing per-field constants.**

If your group-narrowing edits introduce new group-level constants (the project may or may not use them — verify with `rg '__FEATURE_GROUP_' vite-plugins/ vite.config.ts`), both touchpoints must be updated together per the lesson. If only per-field constants exist (no group-level ambients), no new ambient declarations are needed.

Record the verification outcome in your handoff under "Lessons applied" — explicitly say whether you found new group-level constants requiring the two-place edit, or whether the per-field constants alone were sufficient.

## Step 3 — Cross-Source Synchronisation (`cross-source-schema-parity` — weight 5)

The three reclassified field types are referenced in multiple cross-source artefacts that describe the free/pro distribution. Each must be updated in lockstep so future readers (Phase 8's kitchen-sink author, Phase 10's audit closer, the closing full-spec review) work from accurate data.

### 3a — Coverage table

Edit `.context/praxis/diagrams/architecture/field-type-coverage.md`. For each of the three reclassified field types:

- Change the Tier column from `premium` to `free`.
- Change the YAML location column from "free ❌ (should be pro)" (current — per ftc-5-1 the YAMLs are now in pro but the table predates ftc-5-1's update or was updated to show the misplacement before the migration) to "free ✅".
- Re-read the table's row for the kitchen-sink coverage column for `link` — the briefing notes "link" appears in `kitchen-sink-premium.yaml`. After this task, `link` is a free-tier field; Phase 8 will add it (and block-padding, icon) to `kitchen-sink-free.yaml`. The coverage column for `link` may need a note that its current kitchen-sink coverage is mis-tiered (free field covered only by premium fixture); leave a `⚠️ tier-mismatch` note or similar marker so Phase 8 catches it. Use your judgement on the marker shape — the table's existing conventions are the canonical pattern.

### 3b — Spec data-model table (`spec.md` lines 136-143, Free/pro YAML topology subsection)

Read `.context/praxis/specs/field-type-coverage-audit/spec.md` lines 130-160. The "Free/pro YAML topology (after Phase 5)" subsection heading is at line 136; the table spans lines 138-141 (header + separator + Free row + Pro row); the follow-up prose paragraph is at line 143. The Pro row at line 141 currently lists `link`, `icon`, `block-padding` alongside the 8 fields that remain premium.

Edit the table:
- **Free row**: append `link`, `icon`, `block-padding` to the existing free-tier list. (The existing free list ends with `repeater`; the natural insertion point is after that, preserving the existing comma-separated shape.)
- **Pro row**: remove `link`, `icon`, `block-padding` from the comma-separated list. Keep the remaining 9 entries: `post-object, taxonomy, user, menu, address, map, location, oembed, global-section, shortcode` (note: `global-section` was added by ftc-6-1; if it's not present, the table is stale from a different cause — leave it untouched and flag in your handoff).

Add a brief note in the surrounding prose (or a parenthetical in the table) indicating the table reflects the post-Phase-7.5 distribution. The earlier "after Phase 5" framing should be updated to "after Phase 7.5" since this is the latest authoritative state.

### 3c — Prevention diagram

Read `.context/praxis/diagrams/architecture/field-type-addition-surface.md`. Search for any premium-only enumeration that names `link`, `icon`, or `block-padding`. The diagram is structured by touchpoint (not by individual field types), so direct named references are unlikely — but the "premium YAMLs live in pro" rule documented in Step 5 of the diagram may have an enumeration or example list.

If you find direct references to the three reclassified field types as premium-only, update them. If the diagram is purely structural (no per-field naming), no edit is needed — record that conclusion in your handoff.

## Step 4 — Predecessor Scaffolding Cleanup (`predecessor-scaffolding-cleanup-at-contract-shift` — weight 2)

ftc-5-1 shipped an enumeration ("11 premium YAMLs") that this task partially invalidates. Run a discriminator-grep across the relevant surfaces:

```bash
cd /data/projects/wp-component-editor/ && rg -n '11 premium' .context/praxis/
cd /data/projects/wp-component-editor/ && rg -n '11 misplaced' .context/praxis/
cd /data/projects/wp-component-editor/ && rg -n 'block-padding\|link\|icon' .context/praxis/specs/field-type-coverage-audit/
```

For each hit, classify:

- **Stale enumeration** (e.g., a docstring or task description in this spec's documents that says "the 11 premium YAMLs migrated by ftc-5-1") → update to reflect the post-7.5 distribution (8 still in pro, 3 reclassified to free).
- **Historical narrative** (e.g., ftc-5-1's task-creation-result, ftc-5-1's progress session, ftc-5-1's handoff — these record what ftc-5-1 did, which was correct at the time) → leave untouched. Historical artefacts must not be retroactively edited.
- **Forward-looking docs** (the prevention diagram's textual prose; the spec's data-model section if it claims a permanent count) → update.

Record the classification table in your handoff so the reviewer can audit it without re-running every grep.

If you find no hits, that's a valid outcome — say so explicitly in the handoff so the lesson-application audit can mark it "considered, not fired".

## Step 5 — Boundaries (What You Do NOT Do)

- **No React component edits**. The three reclassified field types' React components (`BlockPaddingField.tsx`, `LinkField.tsx`, `IconField.tsx`) are tier-agnostic — they remain unchanged.
- **No PHP edits**. The plugin loader (`AdminPages.php`) already sweeps both directories. The loader's behaviour is unchanged.
- **No Playwright spec authoring**. Per `live-user-reproductions-belong-to-agent-browser-not-playwright` (weight 4), the dual-site agent-browser scenario is the browser-gate for this task. The kitchen-sink coverage for the three reclassified field types is owned by Phase 8 (`ftc-8-1`, which has `ftc-7.5-1` as a dependency). Authoring a Playwright spec in this task scope is out-of-scope.
- **No test edits unless a config-test surfaces a build-profile schema test that depends on the old `compound-fields` group name** — in that case, update the test to reflect the new group split; this is in-scope as part of the refactor's call-site updates.
- **No git commits**. The orchestrator owns commits. Read-only git commands (`git status`, `git diff`, `git log`, `git log --follow`) are encouraged for grounding decisions.
- **No sub-agent spawning**. You are a leaf-level specialist.

## What Stays

- **The 8 remaining premium YAMLs in pro**: `post-object.yaml`, `taxonomy.yaml`, `user.yaml`, `menu.yaml`, `address.yaml`, `map.yaml`, `location.yaml`, `oembed.yaml`. These are still premium-only; do not touch them.
- **The pre-existing pro YAMLs added by other phases**: `global-section.yaml` (ftc-6-1), `shortcode.yaml` (pre-existing from wpi-6). Do not touch.
- **The 26 free-tier YAMLs in free**: unchanged.
- **`AdminPages.php` plugin loader**: unchanged.
- **`scripts/lint-config.js`**: unchanged. The script already accepts a positional directory argument; ftc-5-1's `package.json` script extension calls it twice. After this task, the same script-invocation pattern continues to work because the YAML distribution change is purely directory placement.
- **The three React components** (`BlockPaddingField.tsx`, `LinkField.tsx`, `IconField.tsx`): unchanged.
- **`useTermSearch`, `useMenuList`**: unchanged.
- **The `EAGER_FIELD_COMPONENTS` / `LAZY_FIELD_COMPONENTS` registries in `FieldRenderer.tsx`**: unchanged — eager/lazy classification is orthogonal to tier classification.

## Discovery-First Scope Expansion (`discovery-first-scope-expansion-vs-phase-boundary-deferral` — weight 3)

If during the cross-source synchronisation or scaffolding-cleanup sweep you discover a bounded production bug or doc inaccuracy directly adjacent to your edits (e.g., a coverage table row claims `link` is "lazy" but `FieldRenderer.tsx` registers it eager), apply the in-scope-fix-as-Deviation pattern: fix it in scope, record as a `pre_approved: true, budget_counted: false` deviation citing this lesson.

Bounded means: one file, one row, one obvious correction. NOT bounded: a new architectural surface, a multi-file refactor, a fix that requires reasoning about a code path you haven't touched. For unbounded discoveries, record in the handoff as a follow-up note and leave them for a future task.

## Process Reflection

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns: failed Edit/Read/Bash calls, retries, repeated search attempts, surprises during the cross-source synchronisation. Do not describe what you implemented — that belongs in the handoff result.

## Output Format

When you finish, return a summary following the generator result handoff format (`.context/praxis/templates/handoff/generator-result.md`):

1. **What was implemented** — concise description of the changes, focusing on what and why. Name the group-narrowing decision explicitly (the new group names you chose and the rationale).
2. **Files changed** — list of file paths with brief descriptions of each change. Include the three `git mv` operations explicitly. Include cross-source synchronisation edits as distinct entries (coverage table, spec.md, prevention diagram).
3. **Deviations** — whether you deviated from the task plan, and why. If the discovery-first scope-expansion fired (any in-scope-fix Deviations), enumerate each with the `pre_approved: true, budget_counted: false` annotation and the discovery-first lesson citation. If no deviations, state "None — task executed as planned" explicitly.
4. **Lessons applied** — enumerate each of the six prescribed lessons by id verbatim from the task index:
   - `refactors-replace` — describe how the refactor's "introduce-new-then-delete-old" sequence applied (the group-split as the new approach, the old `compound-fields` group removed entirely; the three YAMLs moved with `git mv` not copied).
   - `discovery-first-scope-expansion-vs-phase-boundary-deferral` — describe whether it fired (any in-scope-fix Deviations) or was considered-not-fired.
   - `predecessor-scaffolding-cleanup-at-contract-shift` — describe the discriminator-grep results: how many stale-enumeration hits, how many updated, classification table.
   - `live-user-reproductions-belong-to-agent-browser-not-playwright` — describe how the boundary held: no Playwright spec authored in this task scope; Phase 8 owns the kitchen-sink coverage carve.
   - `feature-flag-constants-live-in-two-places` — describe the verification outcome: per-field constants already exist in both places; whether new group-level constants were introduced and the two-place edit applied if so.
   - `cross-source-schema-parity` — describe the three cross-source artefacts updated in lockstep (coverage table, spec.md data-model table, prevention diagram-if-applicable) and the rationale for the parity discipline.

The `lessons` array in `tasks/index.yaml` is the source of truth. Every prescribed lesson must appear in the handoff's "Lessons applied" section with a concrete artefact reference (file path + line range OR a grep result count + classification outcome).
