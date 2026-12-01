# String-Key Naming Convention

This document defines the **string-key naming convention**: the rule for naming every key in the
reshaped `Strings` registry, once its ~136 methods become per-domain array entries. It is what keeps
a copy change ("Save Config" → "Save") from rippling into an identifier rename across every call
site — the container's name describes the *role* the string fills, not the *words* it currently
holds.

Per the spec's Requirements: "`Strings` groups its entries into per-domain array methods (mirroring
the existing banner grouping by consuming class/surface). Keys are flat camelCase role names *within*
each group — named by the slot/intent the string fills, never by its wording — governed by the
naming-convention artefact." Phases 4 and 5 apply this convention while choosing all ~136 new keys
across the free and pro plugins; the phase reviews check every chosen key against it.

**Scope note.** This document defines the convention. It does not rename any `Strings` method, edit
`Strings.php`, or author a rename ledger — that is Phases 4–5 work. Every role key shown below is an
*illustrative* rename target, not a claim that the key already exists in the reshaped class.

---

## The naming rule

A `Strings` key names the **slot or intent the string fills** — what it is *for* — never the words
it currently contains. This is the single rule everything below elaborates.

### 1. Name by role, never by wording

The canonical failure this prevents: a key like `saveConfigButton` is named after its literal
("Save Config"). If the copy later changes to just "Save", the identifier now misdescribes what it
holds, and that mismatch tempts a `saveConfigButton` → `saveButton` rename that ripples across every
call site — for a change that carries zero semantic content. A role name (`saveButton`) is stable
across copy edits: the button's *role* (saving the config) doesn't change when its label's wording
does.

### 2. Per-domain groups organise, but keys must be globally unique

`Strings` groups entries into per-domain array methods, mirroring the existing banner grouping by
consuming class/surface (admin pages, capability/security messages, list tables, settings, demo
content, help tabs, etc.). The grouping is an **organisational** aid, not a namespace: `entries()`
is a flat `array_merge()` of every group's array and `Strings::get('key')` is a group-*unqualified*
lookup, so a key must be unique across the **entire merged `entries()` map**, not merely within its
group. A cross-group duplicate is silently destructive — `array_merge` keeps the *last* colliding
key and drops the earlier one, making that literal permanently unreachable through `get()` with no
error at any layer.

Balance this against brevity: keep role names short (rule 1 keeps them role-based, which already
tends toward short names) *and* globally unique — do not reflexively prefix a key with its group
name (`editorSaveButton`) as a collision-avoidance habit, but when two groups would genuinely both
want the same bare role name (say two surfaces each with a "delete" action), one of them must take a
distinguishing role name (`deleteConfigButton` vs `deleteFieldButton` — distinguished by the distinct
*object of the role*, not by a mechanical group prefix). The rename ledger's global distinct-key
count is the check: `rg -oP "^\s*'\K[a-zA-Z0-9_]+(?='\s*=>)" Strings.php | sort | uniq -d` must be
empty across all keys, not per group.

### 3. Flat camelCase

Keys are flat camelCase role names: no nesting, no dot-separated paths, no snake_case. `saveButton`,
`permissionDeniedForAction`, `demoImportButtonLabel` — one camelCase identifier per key, same casing
rule PHP already uses for the method names being replaced.

### 4. Constant vs closure storage

Key-naming is identical whether the entry is a constant or a closure; only the storage shape differs:

- **Constant strings** — no parameters — are stored `'roleKey' => __('literal', DOMAIN)`.
- **Parameterized strings** (the `sprintf(__())` family) and **plural strings** (the `_n()` family)
  are stored as closures. The closure body keeps the gettext call and its literal(s) inline, exactly
  as they read today — the reshape moves *where* the call lives, never *what* it looks like.

### 5. The forbidden pattern

The one thing the reshape explicitly prohibits: storing bare literals in an array and wrapping them
in a later loop (`foreach ($labels as $l) __($l, DOMAIN)`). This silently produces zero extractable
strings, because `wp i18n make-pot` parses literals at gettext call sites — not variables. Every
`__`/`_n`/`esc_*__` call must have its literal sitting directly inside it, whether that call site is
a plain array value or a closure body.

### 6. The rename-ledger requirement

Every rename (old method name → new role key, per plugin) is recorded in a rename ledger
(`rename-ledger-free.md` / `rename-ledger-pro.md`, authored during Phases 4–5). The ledger is the
audit trail and the completeness artefact for the renaming — it is how a reviewer confirms every one
of the ~136 methods landed somewhere, not just the ones sampled by eye. Renames are invisible to
translators: `.po`/`.mo` catalogs key on the source literal plus text domain, not on the PHP
identifier, so a key can be renamed freely without touching a single translation file.

---

## Worked examples

Drawn from the real free-plugin `Strings.php` (`site/web/app/plugins/section-editor-kit/includes/Strings.php`).

| Old method (real, current) | Literal(s) | New role key | Group | Why decoupled |
|---|---|---|---|---|
| `insufficientPermissionsToPerformAction()` | `'You do not have sufficient permissions to perform this action.'` | `permissionDeniedForAction` | capability/security | Names the *outcome* (permission denied, for an action) rather than echoing the sentence; the literal can be reworded (shortened, re-punctuated) without the key drifting out of sync. |
| `saveConfigButton()` | `'Save Config'` | `saveButton` | editor | If the copy later becomes just "Save", `saveButton` still fits — it names the button's role (saving the config being edited), not its current label. `saveConfigButton` would misdescribe a "Save" button, tempting a rename that touches every call site for no semantic reason. |
| `demoContentActionFailed(string $error)` | `sprintf(__('Demo content action failed: %s', DOMAIN), $error)` | `demoContentActionFailed` (closure) | demo content | Parameterized — stored as a closure so the `sprintf(__(...))` call and its `%s` placeholder stay inline exactly as written; the key still names the role (a failure notice for a demo-content action), independent of the exact wording of the error-prefix sentence. |
| `demoContentImported(int $createdCount)` | `_n('Demo content imported: %d item created.', 'Demo content imported: %d items created.', $createdCount, DOMAIN)` with `/* translators: %d: number of entities (media, posts, terms, users, menus) created by the import */` | `demoContentImported` (closure) | demo content | Plural — stored as a closure keeping both plural literals and the `/* translators: */` comment inline, unchanged; the key names the role (the demo-import success notice), not either specific singular/plural wording. |

Each example: the old method name is real and current; the new role key is illustrative (Phases 4–5
choose and ledger the actual keys); the "why" column is the one-line test to apply when naming any
of the remaining ~132 keys — does this name survive the literal being reworded?

---

## Discipline

This convention is terse by design: six rules and four worked examples, not a style guide. When
naming a key during Phases 4–5, apply rule 1 as the test (would this name survive the literal
changing?), rule 2 to keep it short *and* globally unique across the merged `entries()` map (the
group organises but does not disambiguate the lookup), and rules 3–4 for mechanical casing and
storage shape. Rules 5 and 6 are not naming rules but the two disciplines every key-namer
must carry alongside naming: never let a literal escape its gettext call, and never land a rename
without a ledger row.
