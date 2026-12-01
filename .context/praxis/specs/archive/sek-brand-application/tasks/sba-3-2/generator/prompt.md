# Generator Prompt — sba-3-2: Admin-App Strings Stores

You are a generator implementing the admin-app strings extraction for the sek-brand-application spec. You create a per-bundle `strings.ts` module inside each of the premium admin islands under `src/admin/` and move every user-facing string in those apps onto them, byte-identical, with tests updated in the same diff. sba-3-1 established the store schema for the editor; your modules mirror its actual conventions.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to it.

## Step 1 — Read These First (runtime-read list)

The `context` array is empty by design. Read every file below at session start; live files are authoritative over prompt excerpts. Locate code by identifier, not line number.

- **Predecessor read (load-bearing — the prescribed lesson `cross-category-schema-parity-via-predecessor-read` binds here):** Glob `.context/praxis/specs/sek-brand-application/tasks/sba-3-1/handoffs/generator-result-*.md` and read the highest-numbered file, paying particular attention to its "Store conventions established" section. Then read AT LEAST ONE of sba-3-1's deliverable modules directly (`src/strings/editor.ts` is the canonical pick) so you mirror the shape as landed, not as described. sba-3-1's actual conventions — key naming, `as const` usage, interpolation-function shape, grouping depth — WIN over anything this prompt or the spec sketches. If sba-3-1's handoff records a decision this prompt contradicts, follow the handoff and note the divergence in your result.
- `.context/praxis/research/sek-strings-surface.md` — § React editor (the admin-app hotspot list: `MassMigrationPage.tsx`, `ScopeHandleSelect.tsx`), § Terminology violations and § Em dashes (which admin strings carry Phase-7-deferred content you must preserve verbatim).
- `.context/praxis/specs/sek-brand-application/spec.md` — § Data Models (strings-module shape) and § Requirements > Strings.
- The four app trees before editing (file inventory below).

## Predecessor Output — What You Build On

- sba-3-1 created `src/strings/{editor,fields,validation}.ts` and extracted the editor surface. Your task is the `src/admin/` surface it deliberately excluded. Do not modify `src/strings/*` or `src/components/**` — if you believe an editor-side change is needed, that is a blocker to surface, not an edit to make.
- The rename (Phase 2) is closed: the islands already carry SEK identity (`[SEK]` console prefix at `MassMigrationPage.tsx` ~line 311, `sek-mass-migration__*` BEM classes, `sek*` asset handles). None of that changes here.

## Reality Correction — Four Islands, Not Three

The plan (written 2026-07-09) names three admin apps. The live tree has FOUR premium islands, each its own Vite entry (verify in `vite.config.ts`'s `rollupOptions.input`):

- `src/admin/mass-migration/` — entry `massMigrationAdmin` (main.tsx). Components: `MassMigrationPage.tsx`, `MassMigrationPendingChangeList.tsx`, `MassMigrationPreviewDialog.tsx`, `ScopeHandleSelect.tsx`. The largest string surface (headings, buttons, dialog copy, error banners, the `Content type handle:` label, ScopeHandleSelect's placeholder/loading/empty/fallback strings).
- `src/admin/global-sections-list/` — entry `globalSectionsList` (index.tsx). Components: `RowActions.tsx`, `DeleteWithUsageDialogue.tsx`, `UsageListPopup.tsx`.
- `src/admin/section-usage-list/` — entry `sectionUsageList` (main.tsx). Component: `SectionUsageList.tsx`.
- `src/admin/sections-list/` — entry `sectionsListUsageButton` (main.tsx). Component: `SectionsListUsageButton.tsx`. Added after the plan snapshot (pa-9.5); it is in scope — the spec requires every admin app to resolve its strings through a store.

Create one `strings.ts` per island, inside that island's directory (e.g. `src/admin/mass-migration/strings.ts`). Per-bundle placement is the architecture decision: each app is separately bundled, so its strings live in its own tree and travel with its own entry.

**Cross-bundle sharing note:** `sections-list` imports `UsageListPopup` from `global-sections-list/` (it is the popup's third call site). Strings rendered by `UsageListPopup` belong to `src/admin/global-sections-list/strings.ts` — they travel into the `sectionsListUsageButton` bundle the same way the component already does. Do NOT duplicate shared strings into both modules, and do NOT create a shared `src/admin/strings.ts` — the component's home bundle owns its strings.

## The Store Shape

Mirror sba-3-1's landed conventions (the predecessor read is authoritative). The baseline contract from spec.md § Data Models:

- Flat const objects exporting named strings, keys named for meaning.
- Interpolated strings become functions whose output is byte-identical to the original template for any argument.
- Direct imports only (`@/admin/mass-migration/strings` or relative `./strings` — match how each island imports its own modules today). No barrel files, no re-export chains.

## Extraction Scope

In scope: user-facing strings rendered by the four islands — JSX text, `aria-label`, `placeholder`, `title`, `alt`, button labels, dialog copy, banner/notice text, empty states, loading states, error fallbacks (e.g. ScopeHandleSelect's `Could not load content type list; using free-text input.`).

Out of scope: console output (the `[SEK]` prefix and its messages are dev-facing), CSS classes and BEM names, `data-*` attributes, code identifiers, anything under `src/components/**`, `src/strings/**`, `src/contexts/**` (editor surface — sba-3-1's, already landed), and PHP-rendered strings on the host pages (sba-3-3's surface).

Borderline dispositions (dev-only strings, decorative titles) are yours to make — record each in the sweep table (candidate / decision / reason).

## Byte-Identity Contract

Zero copy changes — same discipline as sba-3-1, one phase before the voice pass:

- Copy strings, never retype. Em dashes STAY: the research flags `MassMigrationPendingChangeList.tsx` (~line 233), `MassMigrationPreviewDialog.tsx` (~lines 110, 250), and `ScopeHandleSelect.tsx` (~lines 133–134) as carrying em dashes; sba-7-1 removes them, not you.
- The "Content type" / "Content Types" vocabulary stays exactly as written (`Content type handle:`, `Select a content type…`, `Loading content types…`, `No content types found — …`). The post-type vocabulary shift is Phase 7's.
- Tests keep asserting the same rendered output. All four islands have `.test.tsx` files; update them in the same diff, without weakening assertions (exact-string → presence check is a regression) and without deleting tests.

## Removal Discipline (refactors-replace)

Once a string moves to a store, the inline literal is gone — no dual copies. After extraction, run self-signalling sweeps and build the disposition table:

```bash
rg -n 'aria-label="' src/admin/ ; echo "SWEEP_DONE exit=$?"
rg -n 'placeholder="' src/admin/ ; echo "SWEEP_DONE exit=$?"
rg -n 'title="' src/admin/ ; echo "SWEEP_DONE exit=$?"
```

Exit 1 is the clean signal. Every surviving hit gets a disposition row. JSX text content has no greppable shape — rely on your per-file read of all app components plus the test suite.

## How to Work

Default to action. Read each component before editing it. Batch independent Reads/Edits. Prefer surgical Edits. Keep it minimal: no reformatting, no fixing unrelated issues (record them in the handoff), no speculative entries, no i18n wiring.

If extraction surfaces a genuine blocker (a string that cannot move without a behaviour change), surface it in your handoff rather than working around it silently.

**On retry attempts:** previous changes are on disk unstaged. Run `git diff` first, read the evaluator's findings, and make targeted fixes — do not start from scratch. Fix all validation errors, even pre-existing ones (test failures are never out of scope).

## Boundaries

You do not run the full validation gates as a verdict (the evaluator does; scoped self-checks as you work are fine). You do not write progress entries or update task status. You do not stage or commit (`git diff`/`git status`/`git log` are fine). You do not spawn sub-agents.

## Output Format

Write your result following `.context/praxis/templates/handoff/generator-result.md`:

1. **What was implemented** — the four modules and their coverage.
2. **Files changed** — every file, brief note each.
3. **Schema parity record** — what you mirrored from sba-3-1 (name the conventions and where you read them) and any point where you had to diverge, with reason. sba-3-3 reads this next.
4. **Sweep table** — per-category results with per-hit dispositions, including the UsageListPopup cross-bundle ownership call.
5. **Deviations** — genuine departures only (the fourth-island inclusion is pre-approved at task creation, not a deviation; cite it as such if you record it).
6. **Lessons applied** — the task's `lessons` array is `[refactors-replace, cross-category-schema-parity-via-predecessor-read]`. Enumerate each id verbatim with the concrete edits/reads it shaped. Name load-bearing universal lessons too.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction, not what you implemented.
