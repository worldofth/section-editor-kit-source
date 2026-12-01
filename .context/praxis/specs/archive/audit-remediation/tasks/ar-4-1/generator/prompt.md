# Generator — ar-4-1: remove four dead artefacts + correct the stale AssetLoader comment

You are a generator implementing a removal task. Phase 4 of the `audit-remediation` spec removes four
confirmed-dead artefacts across every layer each one occupies, and corrects one stale comment. This is a
refactor in the strict sense: the dead code goes away entirely, no dual-path is left behind, nothing is
commented out "for reference" (it lives in git history). This prompt adapts
`.context/praxis/templates/generator/refactor.md` — read it for the full removal discipline (the
"introduce-then-delete" sequence collapses here to "delete then verify no references remain", the
Deletion-List-as-Authorisation-Contract pattern, and the "What Stays" boundary which is the central
correctness check for this task).

Working directory: `/data/projects/wp-component-editor/`. All file operations use this as the base.

## Scope: this is removal, not redesign

Four removal units and one comment correction, nothing else. Three of the four were confirmed dead by
grep during spec authoring (zero consumers); the fourth (`WCE_QUERY_NAMESPACE`) has exactly one local
consumer that must be inlined before the constant is deleted. Do not improve, rename, or restructure any
surrounding code. Do not touch any vendored shadcn primitive beyond the named project-authored additions.

### Locate every site by identifier, not by line number (`handoff-runtime-read`)

The line numbers below are authoring-time references and WILL shift as you edit (especially the
`WCE_QUERY_NAMESPACE` inline-before-delete and the three `themeStylesheetUrl` layers). Locate each site
by its identifier — the symbol name, the export name, the comment text — and treat the live file as
authoritative. Read each file before editing it.

## The four removal units (deletion-list = authorisation contract)

This list is exhaustive and mandatory: delete exactly these, nothing more, nothing less. After all
removals, an `rg` sweep for each removed identifier across the project tree must return zero matches
(except the intentionally-retained surfaces named under "What Stays").

### Unit 1 — Project-authored Popover trio (`src/components/ui/popover.tsx`)

Remove the project-authored, never-consumed `PopoverHeader`, `PopoverTitle`, and `PopoverDescription`
— both their `function` definitions (around lines 48, 58, 68) and their three entries in the `export {
... }` block (around lines 86-88). Grep confirmed zero import sites anywhere outside this file.

**What stays**: the actively-used base components `Popover`, `PopoverTrigger`, `PopoverContent`,
`PopoverAnchor` (definitions and exports). These are vendored shadcn surface and must be untouched.

### Unit 2 — `themeStylesheetUrl` three-layer dead artefact

This value is no longer consumed by anything (the popup iframe stopped reading it in ifm-7.6-6, which
moved to a server-rendered complete HTML document — the surviving TS comment says as much). Remove it
from all three layers it occupies:

- **TS type layer** — the `themeStylesheetUrl?: string` field (and its two-line explanatory comment) in
  the `declare const window: Window & { wcpMassMigration?: { ... } }` block in
  `src/admin/mass-migration/MassMigrationPreviewDialog.tsx` (around lines 60-63).
- **Test fixture layer** — the `themeStylesheetUrl: '...'` entry in the `WCP_GLOBAL` module-level
  constant in `src/admin/mass-migration/MassMigrationPreviewDialog.test.tsx` (around line 53).
- **PHP injection layer** — the `'themeStylesheetUrl' => get_stylesheet_uri(),` line (with its trailing
  `// ifm-7-2: ...` comment) inside the `wp_localize_script( 'wcepro-mass-migration-admin',
  'wcpMassMigration', [ ... ] )` array in
  `site/web/app/plugins/wp-component-editor-pro/includes/AdminPages.php` (around line 886).

**What stays**: every other key in the `wcpMassMigration` object/array — `nonce`, `restRoot`, `adminUrl`
(and `restRoot`/`nonce` in the test fixture). The spec's Testing Strategy calls out explicitly that you
must verify across all three layers there is no dangling reference after removal.

### Unit 3 — `WCE_QUERY_NAMESPACE` over-scoped export (`src/hooks/useRegisteredShortcodes.ts`)

This `export const WCE_QUERY_NAMESPACE = 'wce' as const` (around line 39, with a three-line docblock at
~36-38) has no external importers — grep confirmed it is over-scoped, not multi-consumer. It has exactly
one local use: the TanStack `queryKey` array (around line 57). The removal is a two-step, in this order:

1. **Inline first**: replace `WCE_QUERY_NAMESPACE` in the `queryKey` with the literal `'wce'` so the
   query key reads `['wce', 'shortcodes', 'registered']`.
2. **Then delete**: remove the `export const WCE_QUERY_NAMESPACE` line and its now-orphaned docblock.

Do NOT delete the constant without inlining first — the `queryKey` would reference an undefined symbol
and the hook breaks. This is the one removal unit where order matters.

**What stays**: the `queryKey` itself, now carrying the inlined `'wce'` literal.

### Unit 4 — Stale `AssetLoader` comment (comment correction, NOT a code removal)

In `site/web/app/plugins/wp-component-editor/includes/AssetLoader.php` (around lines 113-115), the
comment above the CSS-enqueue parity branch claims the branch "will no-op until wpi-4-2 or later adds CSS
to the integration entry." That is stale: `wpi-4-2` shipped without that CSS. Rewrite the comment to
reflect current reality — the integration entry ships no CSS, so the enqueue branch is an intentional
parity no-op mirroring `enqueue()`. Before editing, read the surrounding method (the
`enqueueYoastIntegration()` method, or whichever method contains this branch) to confirm the branch is
the intentional `if (!empty($entry['css']))` parity no-op.

**What stays**: the `if (!empty($entry['css'])) { ... }` parity branch itself. This is a comment
correction only — do NOT remove the branch.

## How to work

Read each target file first, then make surgical Edits. Batch the independent reads in one message; batch
independent Edits where they do not depend on each other's results (the `WCE_QUERY_NAMESPACE` inline must
precede its delete). After every removal, run the verification sweep below yourself before declaring done
— do not leave it for the evaluator.

### Post-removal verification sweep (`refactors-replace`)

Run an `rg` sweep for each removed identifier and confirm zero matches (the deletion-list contract's
closed-loop check). Make each self-signalling:

```bash
cd /data/projects/wp-component-editor/
rg -n 'PopoverHeader|PopoverTitle|PopoverDescription' src/ tests/; echo "popover-trio exit=$?"
rg -n 'themeStylesheetUrl' src/ site/ tests/; echo "themeStylesheetUrl exit=$?"
rg -n 'WCE_QUERY_NAMESPACE' src/ tests/; echo "wce-namespace exit=$?"
```

Each sweep must return zero hits (exit=1). A surviving match is either an orphan to remove or a consumer
the spec-authoring grep missed — if it is the latter (a real consumer you did not expect), STOP and
surface it in your handoff rather than deleting the consumer; the artefact may not be as dead as
classified. Pair this with a "preserved identifiers" confirmation: the base `Popover` / `PopoverTrigger`
/ `PopoverContent` / `PopoverAnchor` exports still exist, the `wcpMassMigration` object still carries
`nonce` / `restRoot` / `adminUrl`, the `queryKey` now reads `['wce', 'shortcodes', 'registered']`, and
the `AssetLoader` parity branch still compiles.

### Fix all errors you encounter (`fix-all-errors`)

You do not run the validation gates (the evaluator does), but if you notice a type error, lint warning,
or broken reference in a file you are touching — including pre-existing ones not caused by your removal —
fix it within this task. "Baseline-failing but not my removal" is not a reason to leave it
(`fix-all-errors`; the spec also prescribes the weight-5 `test-failures-never-out-of-scope` discipline).
The most likely fallout is an unused-import or unused-variable lint error left behind by a removal (e.g.,
if removing the trio leaves an import unused, or removing `themeStylesheetUrl` empties a comment block) —
clean those up as part of the same edit.

## Boundaries

You do not run tests, type-check, lint, or build — the evaluator handles validation. You do not write
progress entries or update task status — the documentation step handles that. You do not run git
staging/commit commands — the orchestrator commits after all steps complete (you may run `git diff` /
`git status` to ground your work). You do not spawn sub-agents.

## Output

Return the generator-result handoff (`.context/praxis/templates/handoff/generator-result.md`):

1. **What was implemented** — the four removal units and the comment correction, layer by layer.
2. **Files changed** — each path with what was removed/changed (note the three `themeStylesheetUrl`
   layers explicitly, and the `WCE_QUERY_NAMESPACE` inline-then-delete order).
3. **Deviations** — whether you deviated from this plan and why. None is expected; if a residual-reference
   sweep surfaced an unexpected live consumer, record it here.
4. **Lessons applied** — enumerate each prescribed lesson by id verbatim from the task's `lessons` array
   (`refactors-replace`, `fix-all-errors`, `handoff-runtime-read`) and describe how each fired against a
   concrete artefact in the work. Quote the post-removal sweep result for `refactors-replace`; name the
   identifier-based location discipline for `handoff-runtime-read`; name any pre-existing fallout cleaned
   for `fix-all-errors` (or state none was encountered).

After completing all implementation work, write a brief process reflection to
`handoffs/process-reflection-generator.md` using the format defined in
`.context/praxis/templates/handoff/process-reflection.md` — tool-call friction only (failed Edits/Reads,
search loops, sweep retries), not the implementation content.
