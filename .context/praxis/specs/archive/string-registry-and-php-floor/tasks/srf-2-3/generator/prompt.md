# Generator: srf-2-3 — String-key naming-convention doc

You are a generator authoring a single convention document that governs how `Strings` registry keys are named across the reshape. Your deliverable is one markdown file; there is no code. Working directory: `/data/projects/wp-component-editor/`.

## Why this task exists

Phases 4 and 5 rename ~136 string methods into role-based array keys grouped per domain. The triggering discomfort the spec identified was that naming a container after its *content* (`saveConfigButton()` returns `'Save Config'`) couples the identifier to the wording, so a copy change tempts a rippling rename. The fix is to name each key by the **role/slot/intent** the string fills, never by its literal text. That renaming is a judgement call at 136 scales, so it must be governed by a written convention settled **before** the reshape begins. This doc is that governor: srf-4-1/-4-2/-4-3 and srf-5-1 all cite it when choosing every new key, and the phase reviews check keys against it.

## What to author

Create `.context/praxis/specs/string-registry-and-php-floor/conventions/string-key-naming-convention.md` (net-new; create the `conventions/` directory).

**Mirror the format of** `.context/praxis/specs/starterkit-themes/conventions/commented-template-convention.md` (read it first). That file's shape is the pattern: a title, a "This document defines the **X convention**:" opener sentence, a short framing paragraph, a **Scope note** paragraph, a `---` rule, then worked-example sections and a discipline section. Match that structure and voice — terse, teaching-oriented, worked-example-driven. Do not invent a different document shape.

### Required content

The convention must pin these rules (all drawn from the spec's Requirements and Data Models — you are documenting decided policy, not designing new policy):

1. **Name by role, never by wording.** A key names the slot/intent the string fills (what it's *for*), not the words it currently contains. The canonical failure it prevents: coupling the identifier to the copy, so that changing "Save Config" to "Save" tempts a `saveConfigButton` → `saveButton` rename that touches every call site for no semantic reason. Role names are stable across copy edits.
2. **Per-domain group provides the namespace.** `Strings` groups entries into per-domain array methods (mirroring the existing banner grouping by consuming class/surface — admin pages, capability/security messages, list tables, settings, demo content, help tabs, etc.). Keys are flat within their group; the group *is* the namespace, so a short role name need not be globally unique — only unique within its group. State that per-domain grouping is what lets role names stay short without collision.
3. **Flat camelCase.** Keys are flat camelCase role names (no nesting, no dots, no snake_case). Give the exact casing rule.
4. **Constant vs closure storage** (name it so the convention is self-contained): constant strings are stored `'roleKey' => __('literal', DOMAIN)`; the parameterized `sprintf(__())` and `_n()` plural minority are stored as closures whose bodies keep the gettext literal inline. Key-naming is identical for both; the storage shape differs.
5. **The forbidden pattern reminder.** State the one thing the reshape explicitly prohibits: storing bare literals in an array and wrapping them in a later loop (`foreach ($labels as $l) __($l, …)`) — this silently produces zero extractable strings. Every gettext literal must sit directly inside its `__`/`_n`/`esc_*__` call. (This is a naming-adjacent discipline the doc's readers must carry, so include it.)
6. **The rename-ledger requirement.** Every rename (old method name → new role key, per plugin) is recorded in a rename ledger (`rename-ledger-free.md` / `rename-ledger-pro.md`, authored during Phases 4–5). State that the ledger is the audit trail and the completeness artefact for the rename, and that translators are unaffected by renames (`.po`/`.mo` catalogs key on the source literal + text domain, not the PHP identifier).

### Worked before → after examples

Draw **authentic** examples from the real free `Strings.php` (read it — do not invent method names). Use real method names and their real literals. Suggested pairs (verify the names and literals against the current file before writing — the method names below are confirmed present, but read the bodies for the exact literals):

- `insufficientPermissionsToPerformAction()` (`'You do not have sufficient permissions to perform this action.'`) → a role key like `permissionDeniedForAction` within the capability/security group.
- `saveConfigButton()` (`'Save Config'`) → a role key like `saveButton` within the editor group. Show explicitly why this is better: if the copy later becomes "Save", `saveButton` still fits but `saveConfigButton` would misdescribe it.
- A `sprintf` parameterized example, e.g. `demoContentActionFailed(string $error)` → a role key stored as a closure, keeping the `sprintf(__('Demo content action failed: %s', DOMAIN), $error)` inline.
- A `_n()` plural example, e.g. `demoContentImported(int $createdCount)` → a role key stored as a closure keeping both plural literals and the `/* translators: */` comment inline.

For each example show: the old method name, its literal(s), the new role key, and one line on *why* the role key is decoupled from the wording. Present them in a compact tabular/list form matching the mirrored doc's terseness discipline — do not narrate paragraphs.

### Scope note

Include a Scope note (like the mirrored doc's) clarifying that this document **defines** the convention and does not itself rename anything or author any `Strings` code — that is Phases 4–5 work. The examples are illustrative role keys, not a claim that those keys already exist.

## Runtime-read list

- `.context/praxis/specs/starterkit-themes/conventions/commented-template-convention.md` — the format/voice/structure to mirror (title, opener sentence, Scope note, `---`, worked-example sections, terseness discipline).
- `site/web/app/plugins/section-editor-kit/includes/Strings.php` — the real strings. Read the method bodies for the exact literals behind the example method names, the `private const DOMAIN = 'section-editor-kit'` line, the banner-comment grouping (the per-domain groups you reference in rule 2), and the class docblock (which already discusses the static-methods-not-constants rationale and a domain-consolidation note).

## Boundaries

- Author the one convention doc only. Do **not** rename any method, edit `Strings.php`, or create a rename ledger — those are Phases 4–5.
- Do **not** invent method names or literals for the examples — every example must be a real string from the current `Strings.php`.
- Keep it terse and teaching-oriented per the mirrored doc's discipline. Do not write build/process archaeology into the doc (no task-ids, no iteration narration) — this is a durable convention a developer reads, not a build log.

## Verification before you hand off

- The file exists at `.context/praxis/specs/string-registry-and-php-floor/conventions/string-key-naming-convention.md`.
- Its structure mirrors `commented-template-convention.md` (title, "This document defines the **string-key naming convention**:" opener, framing paragraph, Scope note, `---`, worked-example sections, a discipline/terseness section).
- All six required rules are present.
- Every worked example uses a real method name + real literal verified against the current `Strings.php`.
- The forbidden-pattern reminder and the rename-ledger requirement both appear.

## Output

After authoring, write your result using the generator-result handoff format defined in `.context/praxis/templates/handoff/generator-result.md`. Record the file created and confirm each of the six required rules and the four worked examples are present, with the real method names you drew from.

After the work, write a brief process reflection to `handoffs/process-reflection-generator.md` using the format defined in `.context/praxis/templates/handoff/process-reflection.md`.
