# Generator — ftc-1-1: Author coverage table for all field types (43 in the FieldType union)

You are a generator authoring a hand-maintained markdown coverage table that enumerates every field type the WP Component Editor ships and records each one's compliance against the touchpoint surface. The deliverable is a single new markdown file:

```
.context/praxis/diagrams/architecture/field-type-coverage.md
```

The file does not yet exist — you create it. There is no React, TypeScript, or PHP runtime change. The change surface is exactly this one markdown file.

## Working Directory

All file operations run from this working directory:

```
/data/projects/wp-component-editor/
```

Do not silently omit the literal prefix from `Read`/`Bash`/`Edit` paths just because your shell happens to start there. Literal compliance is what makes the prompt rule auditable.

## Search-Tool Discipline

`grep` is aliased to `rp` in the user's zsh config. Never invoke `grep` or `grep -E` from Bash — it will fail or hang. Use the Grep tool (ripgrep under the hood), or call `rg` directly. For literal braces or other regex metacharacters, use `rg -F`.

## Predecessor Output

This is the first task of Phase 1 of the `field-type-coverage-audit` spec. There are no completed predecessor tasks. Downstream tasks (`ftc-2-1` prevention diagram, `ftc-5-1` migration, `ftc-8-1` / `ftc-8-2` kitchen-sink extension, `ftc-10-1` close-the-audit) will read your handoff at runtime to know which cells are ❌ and need closing. Be specific in your "Files changed" section and in the table itself: name each ❌ cell explicitly, not as a generic "some fields missing".

## What This Task Accomplishes

The spec's discovery surfaced four substantive gaps in the field-type surface (shortcode YAML missing → patched in wpi-6; 11 premium YAMLs misplaced in the free plugin; global-section YAML missing; usePostSearch/useUserSearch dropdown UX bug). The audit's preventive context model has two artefacts that serve different consumers:

- **Coverage table** (this task's deliverable): consulted *when auditing*. Row-per-field-type, column-per-touchpoint, cell-is-status. A snapshot of current compliance. Hand-maintained.
- **Prevention diagram** (Phase 2's deliverable): consulted *when adding* a field type. Decision-tree-shaped. Tells the developer how to verify each step worked.

Your output is the snapshot. Phase 10 (`ftc-10-1`) re-walks this table at spec close to verify every previously-❌ cell is now ✅ (or has an explicit Deviation note). The table's accuracy is therefore load-bearing for the whole spec — if the initial ❌s do not match codebase reality, downstream phases plug the wrong gaps.

## Static Context Decision

This task declines static context staging for canonical project files (per `generator/general.md`'s "Static context declined for canonical project files" guidance). The sources listed below are read at runtime via the `Read` tool — they are short enough to load in a single call and a static snapshot would go stale the moment any of them changes. Record this decision in your handoff under "Context staging: declined" with the rationale "all source files for the coverage table walk are short canonical project files; runtime read avoids snapshot staleness."

## Context to Read First

Read all of these before authoring the table. Each file holds one or more columns' worth of source-of-truth data; the row count comes from the `FieldType` union (currently 43 members — verify at runtime, the union wins if it has drifted):

1. **`src/types/index.ts`** — `FieldType` union (around lines 39–65). This is the canonical field-type roster (43 members at task-creation time). Every row of your table corresponds to one entry in this union. Read it first; the rest of the table walks downstream of this list.

2. **`src/components/fields/FieldRenderer.tsx`** — registry maps. Specifically:
   - `EAGER_FIELD_COMPONENTS` (around line 37) — fields loaded eagerly at runtime
   - `LAZY_FIELD_COMPONENTS` (around line 62) — feature-flag-gated lazy fields
   - `COMPOUND_FIELD_TYPES` (around line 139) — fields whose stored value is a `{...}` shape
   - `ALL_KNOWN_FIELD_TYPES` (around line 147) — the union-as-Set, used by FieldRenderer for unknown-type detection

3. **`vite-plugins/feature-flags.ts`** — `FIELD_GROUPS` mapping (around lines 7–22). Maps group names (`core-fields`, `compound-fields`, `wordpress-media`, etc.) to the field handles each group includes. Source of truth for the **Feature group** column.

4. **`vite-plugins/feature-flags.d.ts`** — ambient declarations for every `__FEATURE_FIELD_*__` constant. Source of truth for the **Feature flag (ambient)** column.

5. **`vite.config.ts`** — the `define` block. Source of truth for the **Feature flag (define)** column. Look for `__FEATURE_FIELD_*__` keys.

6. **`build-profiles/free.yaml`** — group-enable map for the free build. Source of truth for which groups (and therefore which fields) ship in the free tier.

7. **`build-profiles/premium.yaml`** — group-enable map for the premium build. Confirms the premium superset.

8. **`site/web/app/plugins/wp-component-editor/configs/field-types/`** — list the directory's contents. Each `.yaml` file present in this directory is a row whose **YAML location** cell is "free". Use `ls` or the Glob tool against `site/web/app/plugins/wp-component-editor/configs/field-types/*.yaml`.

9. **`site/web/app/plugins/wp-component-editor-pro/configs/field-types/`** — list the directory's contents. Each `.yaml` file present here means **YAML location** = "pro".

10. **`src/components/fields/`** — list the `*Field.tsx` files (NOT test files). Each existing component file backs a row's **React component** ✅; absence means ❌. Use Glob with pattern `src/components/fields/*Field.tsx`.

11. **`tests/e2e/fixtures/sections/kitchen-sink-free.yaml`** and **`tests/e2e/fixtures/sections/kitchen-sink-premium.yaml`** — extract the field-type handles each fixture exercises. A handle appearing in either fixture means the row's **Kitchen-sink** cell is ✅ (annotate which side: free or premium); absence means ❌.

12. **`.context/praxis/diagrams/architecture/overall-architecture.md`** and **`.context/praxis/diagrams/architecture/wordpress-integration-bridge.md`** — read ONLY the first ~20 lines of each (the YAML frontmatter block). These are the canonical frontmatter pattern reference for architecture diagrams in this project. Your new diagram's frontmatter must follow the same shape: `title`, `type` (use `reference` for a hand-maintained reference table, not `flowchart`), `status` (use `implemented`), `created`, `updated`, `spec`, and `changelog` (one initial entry pointing at this task).

13. **`.context/praxis/specs/field-type-coverage-audit/spec.md`** — the spec being implemented. Read the "Architecture Overview > Coverage table row shape" section for the canonical column list and the spec's framing of what each cell means.

14. **`.context/praxis/specs/field-type-coverage-audit/project-plan.md`** — Phase 1 section. Confirms the sources to walk and the gotchas (the `tab` field-type is intentionally without YAML; the 11 premium YAMLs misplaced in the free directory are Phase 5's migration targets).

## Static-Context Line Numbers Are Approximate

The file:line citations above and in this prompt's predecessor briefing reflect the file's state at task-creation time. The numbers may have drifted by one or two lines if anything was added at the top of `FieldRenderer.tsx`, `feature-flags.ts`, or `index.ts` between task-creation and task-execution. Treat line numbers as advisory — verify the actual edit site at runtime using structural markers (the const name, the union's first member, the array bracket) rather than the bare offset. The same discipline applies to all file:line citations across this prompt body.

## The Field-Type Roster (43 Members at Task-Creation Time)

The `FieldType` union at `src/types/index.ts:39-65` is the authoritative roster. At task-creation time it had exactly **43 members** (an earlier framing in the spec said "34" — that count was wrong; the table must reflect the union's actual member count, not the spec's stale framing). The 43 members, sorted alphabetically for ease of verification:

```
address, auto-uuid, block-padding, button-group, calendar, checkbox,
children, color, date-range, datetime, email, file, gallery,
global-section, hidden, icon, image, link, location, map, menu,
migration-path, number, oembed, password, post-object, radio, range,
repeater, section-picker, sections, select, shortcode, switch, tab,
tabs, taxonomy, text, textarea, time, url, user, wysiwyg
```

To verify the count and membership at runtime:

```
cd /data/projects/wp-component-editor/ && awk 'NR>=40 && NR<=65' src/types/index.ts | rg -o "'[a-z][a-z-]*'" | sort -u | wc -l
```

The output MUST equal the row count you write into the table. If the union has changed (a handle added or removed by a sibling spec between task-creation and task-execution), the *runtime* union wins: author the table with whatever count the runtime union has, list the new/removed handle(s) in your handoff's "Deviations" section, and proceed.

## Columns

The table has these columns. Use ✅, ❌, or `N/A` per cell (with a short annotation when ❌ deserves explanation). The column set is canonicalised in `spec.md` under "Architecture Overview > Coverage table row shape" — use that list as the authoritative column header order.

1. **Field type handle** — the union member, e.g. `text`, `post-object`. One per row.
2. **Tier** — `free` if the handle's group is enabled in `build-profiles/free.yaml` (or if the handle has a per-field override there), otherwise `premium`. The `tab` and a few system handles (`auto-uuid`, `hidden`, `migration-path`, `children`, `tabs`, `sections`, `section-picker`) are in groups that have no feature flag and ship in both tiers — mark as `free` (they ship in the free build).
3. **Eager/Lazy** — `eager` if listed in `EAGER_FIELD_COMPONENTS`; `lazy` if listed in `LAZY_FIELD_COMPONENTS`. The `tab` field has no entry in either (it is consumed only by TabsField) — mark `N/A` with a short note ("control-plane, consumed by TabsField").
4. **React component** — ✅ if `src/components/fields/<Name>Field.tsx` exists (e.g., `TextField.tsx` for `text`, `PostObjectField.tsx` for `post-object`); ❌ otherwise. The `tab` handle has no dedicated component (the `Tabs` field renders tabs; `tab` is the child shape) — mark `N/A`.
5. **ALL_KNOWN_FIELD_TYPES** — ✅ if the handle appears as a value in the `ALL_KNOWN_FIELD_TYPES` set; ❌ otherwise.
6. **COMPOUND_FIELD_TYPES** — ✅ if the handle appears in the `COMPOUND_FIELD_TYPES` set; `N/A` if it does not need to be there (the field's value is a primitive or array of primitives, not a `{...}` shape). Do NOT mark as ❌ unless the handle is genuinely compound but missing from the set.
7. **Feature flag (ambient)** — ✅ if a `__FEATURE_FIELD_<HANDLE>__` declaration exists in `vite-plugins/feature-flags.d.ts`; `N/A` if the handle is a system handle that ships unconditionally (tier `free` AND not in any `FIELD_GROUPS` entry); ❌ if the handle is feature-flag-eligible (appears in any `FIELD_GROUPS` entry) but the ambient declaration is missing.
8. **Feature flag (define)** — ✅ if a `__FEATURE_FIELD_<HANDLE>__` key exists in the `vite.config.ts` define block; `N/A` for system handles; ❌ otherwise.
9. **Feature group** — the group name from `FIELD_GROUPS` (e.g., `core-fields`, `compound-fields`, `wordpress-relational`, `wordpress-shortcodes`); `N/A` for handles that appear in no group (the system handles). The `address`, `map`, `location` handles appear in TWO groups (`compound-fields` and `google-maps`) — list both, separated by a comma.
10. **YAML location** — `free` if a `<handle>.yaml` exists under `site/web/app/plugins/wp-component-editor/configs/field-types/`; `pro` if it exists under `site/web/app/plugins/wp-component-editor-pro/configs/field-types/`; `missing` if neither has the file. The 11 premium handles (post-object, taxonomy, user, menu, address, map, location, link, icon, block-padding, oembed) currently report `free` BUT are misplaced — annotate them with a `❌ (should be pro)` marker. The `tab` handle has no YAML deliberately (control-plane internal) — mark `N/A`. The `global-section` handle has no YAML and that's the gap Phase 6 closes — mark `missing ❌`.
11. **Kitchen-sink coverage** — ✅ (`free`), ✅ (`premium`), ✅ (`both`), or ❌. Determined by which side's fixture references the handle. Most handles will be ❌ at this point in the spec; the kitchen-sink extension is Phase 8.

The expected `❌` cells at Phase 1 (in addition to the misplaced-premium-YAMLs and the missing global-section YAML) are the kitchen-sink coverage gaps for every handle absent from both `kitchen-sink-*.yaml` fixtures. Phase 8 closes those.

## Frontmatter

The new diagram file must start with YAML frontmatter following the pattern of the other architecture diagrams. Read `.context/praxis/diagrams/architecture/overall-architecture.md` (first ~20 lines) and `.context/praxis/diagrams/architecture/wordpress-integration-bridge.md` (first ~20 lines) for the canonical shape. The fields you must populate:

```yaml
---
title: "Field Type Coverage Audit Table"
type: reference
status: implemented
created: <today's date, YYYY-MM-DD>
updated: <today's date, YYYY-MM-DD>
spec: field-type-coverage-audit
changelog:
  - date: <today's date, YYYY-MM-DD>
    reason: "Initial coverage table authored by ftc-1-1; baseline snapshot before Phase 5 migration, Phase 6 global-section YAML, Phase 7 dropdown fix, Phase 8 kitchen-sink extension."
---
```

The `type: reference` value distinguishes this from `type: flowchart` diagrams. The other diagrams in the directory use `flowchart`; this one is a hand-maintained reference table, not a mermaid graph, so `reference` is the honest type label. If your runtime read of `overall-architecture.md` reveals a `reference`-typed sibling already exists, follow that precedent; otherwise this is the first one and the type value is introduced here.

## Body Shape

Below the frontmatter, the body has:

1. **A short H1**: `# Field Type Coverage Audit Table`
2. **An intro paragraph** (2–4 sentences) explaining: what the table snapshots, when to consult it (audit-time, not addition-time — the prevention diagram from Phase 2 covers addition-time), and how to read the ❌ cells (each is a gap closed by a specific subsequent phase of this spec; cite Phase numbers).
3. **A legend / column glossary**: one bullet per column explaining what the cell shape means. The reader who lands on this file 6 months later without context must be able to parse the ✅/❌/N/A semantics from this section alone.
4. **The table itself**: N rows × 11 columns, where N equals the runtime member count of the `FieldType` union (43 at task-creation time). GitHub-flavoured markdown table. Within-row cell content is short — single tokens (✅, ❌, `free`, `pro`, the group name) plus optional one-clause annotations in parentheses (e.g., `free ❌ (should be pro)`).
5. **A "Known gaps and the phases that close them" section** (H2): a short bulleted list naming each ❌ cell pattern and which phase of this spec closes it. Example bullets:
   - "11 premium YAML files currently live in `wp-component-editor/configs/field-types/` (free directory) — closed by Phase 5 migration."
   - "`global-section` has no YAML — closed by Phase 6 (`ftc-6-1`)."
   - "Most field types absent from kitchen-sink fixtures — closed by Phase 8 (`ftc-8-1` free, `ftc-8-2` premium)."
6. **A "How to update this table" section** (H2): two sentences. When adding a new field type, follow the prevention diagram (link to `field-type-addition-surface.md` once Phase 2 produces it; until then, link to spec.md). When the audit reveals a cell is now ✅, edit this file and update the `updated` frontmatter date plus append a changelog entry.

## Two-Pass Author-Then-Self-Audit Workflow

The prescribed lesson for this task is `two-pass-acceptance-audit` (weight 3). It is load-bearing: a coverage table whose cells claim something the codebase contradicts is worse than no table, because downstream phases will plug the wrong gaps. Apply the two-pass discipline at the generator boundary (in addition to the evaluator boundary which will also two-pass-audit):

**Pass 1 — Author the table.** Walk each of the 14 source files listed under "Context to Read First". Author the N rows × 11 columns of the table (N = the FieldType union's runtime member count; 43 at task-creation time) based on what you observed. Note any ambiguities inline as you go (e.g., "this handle has no entry in any FIELD_GROUPS but ships in the free build — recording as `N/A` for the feature-flag columns").

**Pass 2 — Independent verification.** After authoring the full table, re-read the deliverable from top to bottom WITHOUT consulting your draft notes. For each cell, ask: "if I read this row in isolation, does the cell value match what `rg -F '<handle>'` would return against the source-of-truth file for that column?" Specifically:

- For the **Feature flag (ambient)** column, spot-check 5 rows by running `rg -F '__FEATURE_FIELD_<HANDLE>__' vite-plugins/feature-flags.d.ts` and confirming presence/absence matches your cell.
- For the **YAML location** column, run `ls site/web/app/plugins/wp-component-editor*/configs/field-types/<handle>.yaml 2>&1` for 5 spot-checked rows and confirm the result matches.
- For the **React component** column, run the Glob tool with `src/components/fields/*Field.tsx` once and cross-reference against the union members.
- For the **Feature group** column, run `rg -n -B1 -A2 "'<handle>'" vite-plugins/feature-flags.ts` for 5 spot-checked rows and confirm the group name matches.

Capture each Pass 2 finding (cell adjustment, annotation clarification) inline in the table. If Pass 2 surfaces a systemic error (more than 5 cells need adjustment after spot-checking), DO NOT silently fix and ship — write your handoff's Deviations section flagging the Pass 1 error pattern and your corrective walk, then ship the corrected table.

## Boundaries

You do not modify any source code. The only file you create is `.context/praxis/diagrams/architecture/field-type-coverage.md`. The 11 misplaced-premium-YAMLs are NOT moved by this task — they are recorded in the table as ❌ for Phase 5 to act on. The missing `global-section.yaml` is NOT created by this task — it is recorded as `missing ❌` for Phase 6 to act on.

You do not run tests, type-check, or lint. The evaluator handles verification.

You do not stage or commit. The orchestrator owns commits.

You do not spawn sub-agents.

## Deliverable Contract

After your work, the project state must satisfy all of the following:

- `.context/praxis/diagrams/architecture/field-type-coverage.md` exists.
- The file's frontmatter has `title`, `type: reference`, `status: implemented`, `created`, `updated`, `spec: field-type-coverage-audit`, and a `changelog` array with one initial entry.
- The body has the H1, intro, legend, table, "Known gaps" section, and "How to update" section as described above.
- The table has exactly N rows where N equals the runtime count of members in the `FieldType` union (expected to be 43 at task-creation time; if the runtime count differs, document in Deviations).
- The table has exactly 11 columns matching the canonical column list above.
- Every ✅ / ❌ / N/A cell is verifiable against one of the source files listed under "Context to Read First".
- The 11 premium handles (post-object, taxonomy, user, menu, address, map, location, link, icon, block-padding, oembed) have a YAML-location annotation flagging the misplacement.
- The `global-section` row has `missing ❌` in the YAML-location column.
- `git status` shows ONLY this new file as untracked outside the task folder. Anything else is scope creep or an environment issue and must be flagged.

## Self-Containment Check (Before Finishing)

After Pass 2 self-audit, confirm:

- `ls .context/praxis/diagrams/architecture/field-type-coverage.md` returns the path (file exists).
- `rg -c '^\|' .context/praxis/diagrams/architecture/field-type-coverage.md` returns at least N+2 where N is the FieldType union's member count (at task-creation time N=43, so the count is at least 45: header row + separator row + 43 data rows; more if you include sub-tables, but never fewer).
- The frontmatter's `spec` field is exactly `field-type-coverage-audit`.
- The frontmatter's `type` field is `reference`.
- `rg -F 'post-object' .context/praxis/diagrams/architecture/field-type-coverage.md` returns at least one hit (sanity check that the premium-misplacement row exists).
- `rg -F 'global-section' .context/praxis/diagrams/architecture/field-type-coverage.md` returns at least one hit.
- `rg -F 'should be pro' .context/praxis/diagrams/architecture/field-type-coverage.md` returns at least one hit (the misplacement annotation surfaces).
- `git status` shows the new file as untracked under `.context/praxis/diagrams/architecture/` and shows the task-folder handoff additions; no other source-code modification appears.

If any of these fail, capture the failing command output verbatim and either fix in-place or hand back as a generator-result with `verdict: needs-help` and a description of what blocked.

## Output Format

When you finish, write `handoffs/generator-result-N.md` (where N is the current iteration, starting at 1) following the format defined in `.context/praxis/templates/handoff/generator-result.md`. Include at minimum:

- **What was implemented** — one paragraph naming the new file and the table's row/column counts.
- **Files changed** — list `.context/praxis/diagrams/architecture/field-type-coverage.md` (NEW). Use absolute paths from the project root. The deliverable is a single new file.
- **Acceptance Reasoning** — this section is REQUIRED because the prescribed lesson is `two-pass-acceptance-audit` and the evaluator runs a Phase A (two-pass audit) audit against this section. The section must map the deliverable's contract to verifiable elements: (a) state the row count and confirm it matches the FieldType union's runtime count; (b) state the column count and list the column names; (c) summarise the ❌ cell categories (premium-misplacement, global-section-missing, kitchen-sink-absence) with the count of ❌s in each category; (d) cite the Pass 2 spot-checks you ran and their outcomes. The evaluator's Phase A Pass 2 re-reads the file independently and verifies each of your handoff's claims structurally — a handoff claim that does not survive the re-read is a finding.
- **Context staging** — declined; rationale: "all source files for the coverage table walk are short canonical project files; runtime read avoids snapshot staleness."
- **Pass 2 self-audit notes** — cite which 5 rows you spot-checked per column and the Bash commands you ran. If any cell adjustment landed during Pass 2, list it.
- **Deviations** — "None." if you followed the prompt exactly. If you departed (e.g., the runtime `FieldType` union has 44 or 42 members instead of the 43 documented above; one of the cited file:line offsets had drifted; a YAML directory had files not in the expected roster), name what changed and why.
- **Lessons applied** — enumerate the prescribed lessons verbatim from the task's `lessons` array in `tasks/index.yaml`:
  - `two-pass-acceptance-audit` — describe how the two-pass workflow above was applied during authoring, citing the specific Pass 2 cell adjustments (or "Pass 2 surfaced no cell adjustments; the Pass 1 walk produced a faithful table").

After completing the implementation, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction patterns (Glob/Grep retries, Read calls that revealed file:line drift, multi-Read iterations to assemble the column data). Do not describe what you implemented — that belongs in the generator result.
