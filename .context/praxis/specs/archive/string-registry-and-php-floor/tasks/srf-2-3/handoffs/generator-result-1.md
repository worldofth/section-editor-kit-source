## What was implemented

Authored the one deliverable this task calls for: a net-new convention document,
`.context/praxis/specs/string-registry-and-php-floor/conventions/string-key-naming-convention.md`,
governing how `Strings` registry keys are named across the Phase 4/5 reshape. No code was touched —
this is a documentation-only task.

The document mirrors the format of
`.context/praxis/specs/starterkit-themes/conventions/commented-template-convention.md`: a title, a
"This document defines the **string-key naming convention**:" opener sentence, a framing paragraph
tying the doc to the spec's Requirements language and naming the phases that consume it, a **Scope
note** paragraph, a `---` rule, then a "The naming rule" section (six numbered sub-rules), a "Worked
examples" section (tabular, per the mirrored doc's terseness discipline), and a closing "Discipline"
section. I did not invent a different document shape.

All six required rules are present, each as its own numbered sub-section under "The naming rule":

1. **Name by role, never by wording** — states the `saveConfigButton` → wording-coupling failure
   explicitly, with the "Save" copy-change scenario from the prompt.
2. **Per-domain group provides the namespace** — states that groups mirror the existing banner
   grouping, that keys are flat within a group, and that the group is the namespace (so role names
   need not be globally unique).
3. **Flat camelCase** — states the exact casing rule (no nesting, no dots, no snake_case) with three
   real examples.
4. **Constant vs closure storage** — states the `'roleKey' => __('literal', DOMAIN)` shape for
   constants and the closure-with-inline-gettext shape for the `sprintf(__())`/`_n()` minority; states
   key-naming is identical across both.
5. **The forbidden pattern** — states the prohibited bare-literal-in-array-wrapped-in-a-loop pattern
   and why it silently produces zero extractable strings.
6. **The rename-ledger requirement** — names the two ledger files (`rename-ledger-free.md` /
   `rename-ledger-pro.md`), states the ledger is the audit trail/completeness artefact, and states
   translators are unaffected by renames (`.po`/`.mo` key on literal + text domain, not the PHP
   identifier).

All four worked examples are real, drawn directly from the current
`site/web/app/plugins/section-editor-kit/includes/Strings.php` (verified by reading the file before
writing):

- `insufficientPermissionsToPerformAction()` — literal `'You do not have sufficient permissions to
  perform this action.'` (lines 74–77) → illustrative role key `permissionDeniedForAction`
  (capability/security group).
- `saveConfigButton()` — literal `'Save Config'` (lines 195–198) → illustrative role key
  `saveButton` (editor group), with the explicit "if the copy later becomes 'Save'" rationale the
  prompt asked for.
- `demoContentActionFailed(string $error)` — the `sprintf(__('Demo content action failed: %s',
  DOMAIN), $error)` parameterized literal (lines 544–550) → closure-stored role key
  `demoContentActionFailed` (demo content group), keeping the `sprintf(__())` inline.
- `demoContentImported(int $createdCount)` — the `_n()` plural pair (`'Demo content imported: %d
  item created.'` / `'Demo content imported: %d items created.'`, lines 505–517) plus its
  `/* translators: %d: number of entities (media, posts, terms, users, menus) created by the
  import */` comment → closure-stored role key `demoContentImported` (demo content group), keeping
  both plural literals and the translators comment inline.

Each example row in the worked-examples table names the old method, its literal(s), the new
illustrative role key, its group, and one line on why the role key is decoupled from the wording —
matching the prompt's required per-example content, presented in a compact table rather than
narrated paragraphs (per the mirrored doc's terseness discipline).

## Files changed

- `/data/projects/wp-component-editor/.context/praxis/specs/string-registry-and-php-floor/conventions/string-key-naming-convention.md` — new file; the convention document described above.

## Deviations

None. Followed the task prompt's structure, content, and boundaries exactly: one convention doc,
no code/ledger/rename work, examples drawn verbatim from the real `Strings.php`.

## Lessons applied

- `spec-assumption-verification` (index-listed under process, weight 3): before writing the worked
  examples, I re-read the live `Strings.php` method bodies rather than trusting the prompt's
  suggested method names and literals at face value — confirmed each of the four suggested pairs
  (`insufficientPermissionsToPerformAction`, `saveConfigButton`, `demoContentActionFailed`,
  `demoContentImported`) against the current file, including the exact literal text, the plural
  pair, and the translators comment, before citing them.
- No other index-listed lessons were directly applicable — this is a net-new single-file
  documentation task with no predecessor deliverable in the same file, no fix-all-errors trigger, and
  no cross-task file overlap.
