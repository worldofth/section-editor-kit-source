# Generator Prompt — sba-3-1: React Editor Strings Stores

You are a generator implementing the React editor strings extraction for the sek-brand-application spec. You create `src/strings/` with three per-feature modules, move every user-facing string in the editor onto them, refactor the validation-message layer onto the store, and update every touched test in the same diff. This is an extraction, not a rewrite: every string is byte-identical after the move. The store you build is the review surface Phase 7's voice pass will edit — your job is to give it a complete, faithful inventory to work on.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to it.

## Step 1 — Read These First (runtime-read list)

The `context` array is empty by design. Read every file below at session start; the live file is authoritative over any excerpt quoted in this prompt. Locate code by identifier, not line number — line references are snapshots.

- `.context/praxis/research/sek-strings-surface.md` — the string inventory this task executes: hotspot files, clustering rationale, the verbatim toast inventory, counts. Its line references are from 2026-07-09 (pre-rename); verify each at runtime.
- `.context/praxis/specs/sek-brand-application/spec.md` — read § Data Models (the strings-module shape contract) and § Requirements > Strings.
- `src/contexts/ValidationContext.tsx` — locate `validateRule()` (currently ~line 256) and the four default messages under it. This is the in-repo exemplar being generalised AND a refactor target.
- `src/components/SaveValidator.tsx` — locate the save-time aggregate strings (the `is required` line and the `Cannot save:` header, currently ~lines 54 and 61).
- Predecessor handoffs: Glob `.context/praxis/specs/sek-brand-application/tasks/sba-2-3/handoffs/generator-result-*.md` and read the highest-numbered file (same for `evaluator-result-*.md`). sba-2-3 closed the rename; its handoff records the final identity conventions your extracted strings must not disturb.
- The hotspot components before editing them (full list in Step 3).

## Predecessor Output — What Phase 2 Actually Built

The rename is complete and closed (zero-grep verified at sba-2-3). The reality you work in:

- The product identity is SEK / Section Editor Kit everywhere: mount class `.sek-editor`, JS globals `sek*`, meta key `_sek_data`, console prefixes `[SEK]` / `[SEK Preview]`, data attribute `data-sek-preview`.
- `src/strings/` does not exist. You create it fresh — there is no predecessor module shape to mirror; you ESTABLISH the shape that sba-3-2 (admin apps) and sba-3-3 (PHP/CLI) will mirror via runtime read. Design it to be worth mirroring and document its conventions in your handoff.
- `src/contexts/ValidationContext.tsx` was untouched by Phase 2 — the research's description of `validateRule()` still holds, but verify by reading.
- ONE string deliberately still carries the old product name: `"Install WP Component Editor Pro"` (passed as `ctaText` at `src/components/ComponentSelectorModal.tsx:293`, rendered by `src/components/GreyedOutTab.tsx`, asserted in `GreyedOutTab.test.tsx`). It is routed to Phase 7 (sba-7-1) by explicit spec decision. Extract it byte-identical INCLUDING the old name. Do not "fix" it — changing it here breaches both the byte-identity contract and Phase 7's scope. This is the single most likely well-intentioned mistake in this task.

## Step 2 — The Store Shape (contract)

Create three modules under `src/strings/`:

- `src/strings/editor.ts` — editor chrome copy: ComponentCard, ComponentHeader, EditorToolbar, ComponentSelectorModal, ClipboardTab, ClipboardCard, GlobalSectionsTab, HistoryPanel, PreviewPanel, InsertionPoint, InactiveFieldsPanel, SaveValidator, GreyedOutTab, AddComponentButton, ComponentListItem, ComponentGridItem — including the toast inventory (verbatim list in the research doc).
- `src/strings/fields.ts` — the stereotyped per-field set across `src/components/fields/` (~55 components): required markers, placeholders, aria-labels. Use templated helper functions for the repeated shapes (e.g. `addItemAria(label: string)`) rather than 55 near-duplicate keys; a helper's output must be byte-identical to what each call site currently renders.
- `src/strings/validation.ts` — the four `validateRule()` defaults from ValidationContext.tsx plus the SaveValidator aggregate strings.

Shape rules, from spec.md § Data Models:

- Flat const objects exporting named strings (e.g. `export const editorStrings = { ... } as const`). No nesting deeper than one level of grouping if grouping helps readability — flat is the default.
- Interpolated strings become functions: `` insertComponentAt: (n: number) => `Insert component at position ${n}` ``. The function's output for any given argument must be byte-identical to what the old template literal produced.
- Direct imports only: consumers import from `@/strings/editor`, `@/strings/fields`, `@/strings/validation`. Do NOT create `src/strings/index.ts` — barrel files are banned in this project (the only approved barrel is the icon registry).
- Key naming is yours to design (this is the schema sba-3-2/3-3 mirror). Prefer keys named for meaning, not location (`copiedToClipboard`, not `componentCardToast1`). Record the convention in your handoff.

## Step 3 — Extraction Scope

In scope — strings a user reads in the editor UI:

- JSX text content, `aria-label`, `placeholder`, `title` (tooltip) attributes, `toast.*` call arguments, `alt` text, button/tab labels, empty-state copy, the validation defaults and save-time aggregates.
- Files: `src/components/**` (chrome and fields) and `src/contexts/ValidationContext.tsx`. If you find user-facing editor strings in `src/App.tsx` or other `src/` files outside `src/admin/`, they are in scope — record each such discovery in the sweep table.

Out of scope — do not touch:

- `src/admin/**` entirely. The three admin apps are sba-3-2's deliverable (separately bundled; they get their own per-bundle modules). Any edit under `src/admin/` is a scope breach.
- Console output (`console.log/warn/error`, the `[SEK]`/`[SEK Preview]` prefixes) — dev-facing, not user-facing.
- Code identifiers, CSS classes, `data-*` attributes, test-ids, schema keys, REST paths.
- `src/preview/**` — the preview iframe interior is dev/runtime plumbing, not editor UI copy.

Borderline calls (a `title` on a decorative element, a string only ever shown to developers) are yours to make: record every non-obvious disposition in the sweep table (file, string, extracted-or-left, one-line reason). Dispositions are handoff content, not deviations.

## Step 4 — Byte-Identity Contract (the load-bearing constraint)

Zero copy changes. Every extracted string renders byte-identically after the move — same characters, same case, same punctuation, same whitespace. This phase separates extraction from rewriting so diffs stay reviewable; the voice pass is Phase 7's.

Concretely:

- Copy strings, never retype them. Punctuation and casing drift from retyping is the canonical failure.
- Em dashes stay. `ComponentCard.tsx`'s tooltip, `MenuField.tsx:116`'s visible text — the brand bans em dashes, but that closure is sba-7-1's. Extract them verbatim.
- `ClipboardCard.tsx`'s `'—'` empty-value glyph: it is a glyph, not prose. Extract or leave per your judgement, but its bytes do not change; record the call in the sweep table.
- "Add Component", "Content Types", "component" vocabulary: all stay exactly as-is. The violation list closes in Phase 7 against the store you are building.
- The `"Install WP Component Editor Pro"` CTA: verbatim, old name and all (see Predecessor Output).
- Playwright asserts editor strings verbatim against the live site. Extraction must not move a byte, so e2e stays green without edits — if you find yourself editing a Playwright spec to make copy match, you changed a byte you shouldn't have.

## Step 5 — Validation-Layer Refactor

Move the four `validateRule()` default messages onto `src/strings/validation.ts`. The precedence contract is unchanged: `rule.message` overrides always win (`rule.message ?? validationStrings.required` shape). `FieldErrors.tsx` rendering and the `SaveValidator.tsx` aggregation flow are unchanged in behaviour — SaveValidator's own literals move to the store, its logic stays. The `ValidationContext.test.tsx` assertions update to whatever import shape you introduce, asserting the same rendered messages.

## Step 6 — Removal Discipline (refactors-replace)

The prescribed lesson `refactors-replace` (weight 4) applies in its extraction form: once a string moves to the store, the inline literal is GONE from the component — no dual copies, no "keep the literal as a fallback". A string that exists both inline and in the store is the dual-path failure this lesson exists to prevent.

After extraction, verify removal per category with self-signalling sweeps (zero matches prints nothing — append a marker):

```bash
rg -n 'aria-label="' src/components/ ; echo "SWEEP_DONE exit=$?"
rg -n 'placeholder="' src/components/ ; echo "SWEEP_DONE exit=$?"
rg -n 'title="' src/components/ ; echo "SWEEP_DONE exit=$?"
rg -Fn 'toast.' src/components/ ; echo "SWEEP_DONE exit=$?"
```

Exit 1 (zero hits) is the clean signal for the attribute sweeps. Surviving hits are either stragglers to extract or sanctioned leave-in-place dispositions — every hit gets a row in the sweep table (per the `sweep-table-in-handoff` shape: candidate / decision / reason). The toast sweep will legitimately show `toast.*` CALLS (the call stays; its string argument moves) — the check is that no string literal remains inside the call. JSX text content has no greppable shape; rely on your per-file read plus the test suite.

## How to Work

Default to action; discover missing detail with tools rather than stopping to ask. Read each component before editing it. Work file-by-file or category-by-category — whichever keeps the byte-identity verifiable — and batch independent Reads/Edits in single messages. Prefer surgical Edits over rewrites.

Keep it minimal: no renaming of surrounding code, no reformatting, no fixing of unrelated issues you notice (record them in the handoff instead), no speculative store entries for strings that don't exist yet, no i18n wiring (translation is an explicit non-goal; the module shape IS the seam).

Update tests in lockstep: any test asserting an extracted string keeps asserting the same rendered output. Importing the store into a test to assert equality is acceptable; weakening an assertion (exact string → `toBeInTheDocument`) is not. Do not delete tests.

If the extraction surfaces a genuine blocker (a string whose extraction would change behaviour, a test that cannot stay green without a copy change), surface it in your handoff rather than working around it silently.

**On retry attempts:** the previous attempt's changes are on disk as unstaged modifications. Run `git diff` first, read the evaluator's findings, and make targeted fixes — do not start from scratch. Fix all validation errors, even pre-existing ones not caused by your changes (test failures are never out of scope).

## Boundaries

You do not run the full validation gates as a verdict (the evaluator does that) — running `npm run type-check` or a scoped `npm run test -- <file>` to check your own work as you go is fine and encouraged. You do not write progress entries or update task status. You do not run git commands that stage or commit (`git diff`/`git status`/`git log` are fine). You do not spawn sub-agents.

## Output Format

When you finish, write your result following `.context/praxis/templates/handoff/generator-result.md`:

1. **What was implemented** — the three modules, the extraction coverage, the validation-layer refactor.
2. **Files changed** — every file, with a brief note each.
3. **Store conventions established** — key naming, helper shapes, grouping decisions: the schema contract sba-3-2 and sba-3-3 will mirror. Be explicit; this section is load-bearing for the sibling tasks.
4. **Sweep table** — per-category sweep results with per-hit dispositions (candidate / decision / reason), including borderline scoping calls and any user-facing strings discovered outside the hotspot list.
5. **Deviations** — whether you deviated from the plan and why. Byte-identity dispositions belong in the sweep table, not here; a deviation is a genuine departure (e.g. a fourth module, a string that could not move).
6. **Lessons applied** — the task's `lessons` array is `[refactors-replace]`. Enumerate it by id verbatim and describe how it shaped concrete edits (which sweeps, which removals). Name any universal lessons that were load-bearing too.

After completing all implementation work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction, not what you implemented.
