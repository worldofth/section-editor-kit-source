# Verifier: boundary-contract-drift — lib-migrations

**Audit run:** 2026-06-12-1
**Area:** lib-migrations (`src/lib/migrations/`)
**Category:** boundary-contract-drift
**Verifier dispatch date:** 2026-06-12
**Finder handoff read:** `.context/praxis/audit/2026-06-12-1/areas/lib-migrations/handoffs/finder-boundary-contract-drift.md`
**Working tree at start:** clean (no source changes since baseline at e110c6d0)

---

## Pre-filter result

Category declares `## Deterministic pre-filter: none`. No executable pre-filter command to run. Skipped per template instruction.

---

## LSP Re-runs

### findReferences — MigrationFailure (failures.ts:49:13)

Re-ran `findReferences` at the exact identifier position cited by the finder.

**Finder cited:** "9 references across 3 files: failures.ts (declaration + buffer types), hooks/useMigrationFailureDrain.ts (consumer), lib/migrations/runner.test.ts (test fixture)"

**Verifier result:** 9 references across 3 files confirmed:
- `src/lib/migrations/failures.ts`: lines 49, 55, 57, 63, 67
- `src/hooks/useMigrationFailureDrain.ts`: lines 4, 10
- `src/lib/migrations/runner.test.ts`: lines 6, 409

Output matches the finder's claim exactly.

### findReferences — REASON_SOURCE_MISSING (failures.ts:42:14)

Re-ran `findReferences` at the exact identifier position cited by the finder.

**Finder cited:** "2 references — declaration site and FailureReason union only; no external consumer"

**Verifier result:** 2 references across 1 file:
- `src/lib/migrations/failures.ts`: line 42 (declaration), line 47 (FailureReason union member)

Output matches the finder's claim exactly. No external consumer of `REASON_SOURCE_MISSING` was found.

---

## Evidence Verification — Finding lib-migrations-bcd-1

### TS side — failures.ts:49-53

**Cited code verified.** `src/lib/migrations/failures.ts:49-53` reads:

```ts
export type MigrationFailure = {
  sectionPath: Path
  rule: MigrationRule
  reason: FailureReason
}
```

Exact match. The type uses `Path` (which is `(string | number)[]`), imposing no structural constraint on length or the meaning of individual elements.

### TS side — migrateSections.ts:17 (comment) and :183 (assignment)

**Cited code verified.**

- Line 17 (in JSDoc): `* sectionPath shape: [sectionHandle, sectionId]` — confirmed present.
- Line 183: `const sectionPath: Path = [sectionInstance.handle, sectionInstance.id]` — confirmed present. This is the assignment inside `migrateSectionInstance`, where `handle` is the section type identifier (e.g., `'hero'`) and `id` is the UUID for the specific instance.

### TS side — useMigrationFailureDrain.ts:15-18

**Cited code verified.** Lines 15–18 read:

```ts
const sectionContext =
  failure.sectionPath.length > 0
    ? ` in section \`${String(failure.sectionPath[0])}\``
    : ''
```

Comment at lines 12–14 explicitly states the expected convention: `sectionPath shape (from recursive walker): [sectionHandle, sectionId]`. The consumer reads `sectionPath[0]` expecting a human-readable section handle (`'hero'`, `'card'`, etc.).

### PHP side — RestController.php:2112-2117

**Cited code verified.** Lines 2111–2117 read:

```php
if (!empty($result['failures'])) {
    // ifm-7.5-review M3: tag per-instance failures with sectionPath.
    foreach ($result['failures'] as $failure) {
        $allInstFailures[] = array_merge($failure, [
            'sectionPath' => $instance['path'],
        ]);
    }
}
```

The `$instance['path']` value is the breadcrumb returned by `SectionDescent::collectSectionInstances`. The array_merge pattern silently overwrites any prior `sectionPath` on the failure record (the Runner itself produces failures with no sectionPath key, since it does not receive one — sectionPath is injected post-hoc here).

### PHP side — SectionDescent.php:172-173 (path construction)

**Cited code verified.** Line 172–173:

```php
// Path: field handle → array index → 'values'/'lostValues'
$instancePath = array_merge($pathSoFar, [$handle, $idx]);
```

`$handle` here is the **sections/children field handle** (e.g., `'content'`), and `$idx` is the integer array index into that field's instance array. `$pathSoFar` accumulates the containing tabs context when the descent passes through a tabs wrapper — so for a section nested inside a tabs field, the path becomes `[$tabsFieldHandle, $tabHandle, $sectionsFieldHandle, $idx]` (e.g., `['page_tabs', 'content_tab', 'content', 0]`).

The SectionDescent.php docblock at line 247 confirms this with the example path: `['page_tabs', 'content_tab', 'content', 0]`.

This is structurally and semantically different from the TS convention `[sectionHandle, sectionId]`:
- PHP path[0] = `'page_tabs'` (a **field** handle, not a section instance handle)
- TS path[0] = `'hero'` (a **section type** handle, human-readable)

### Parity fixture — tests/fixtures/migrations/parity-cases.json

**Cited code verified.** All failure-producing cases (6, 7a, 7b, 7c, 7d, 9) use `"sectionPath": []`. No fixture case exercises a non-empty sectionPath. The fixture tests the runner algorithm in isolation; the `sectionPath` argument is passed in at the call-site in real usage, but the fixture never exercises a non-empty value. The cross-language shape mismatch is therefore not caught by any existing parity assertion.

---

## Summary

| Finding ID | Verifier Status | Notes |
|---|---|---|
| lib-migrations-bcd-1 | verified | All cited code matches live source; both LSP re-runs match finder; PHP path shape divergence from TS convention confirmed; fixture gap confirmed |

**1 finding surviving — verified.**

---

## Findings

```yaml
- finding_id: lib-migrations-bcd-1
  file: src/lib/migrations/failures.ts
  line: "49-53"
  category: boundary-contract-drift
  severity: medium
  confidence: high
  evidence:
    deterministic:
      - tool: lsp
        command: "findReferences src/lib/migrations/failures.ts:49:13 (MigrationFailure)"
        result: "9 references across 3 files: failures.ts (declaration + buffer types), hooks/useMigrationFailureDrain.ts (consumer), lib/migrations/runner.test.ts (test fixture)"
      - tool: lsp
        command: "findReferences src/lib/migrations/failures.ts:42:14 (REASON_SOURCE_MISSING)"
        result: "2 references — declaration site and FailureReason union only; no external consumer"
    cited_code: |
      # TS MigrationFailure shape (src/lib/migrations/failures.ts:49-53)
      export type MigrationFailure = {
        sectionPath: Path
        rule: MigrationRule
        reason: FailureReason
      }

      # TS sectionPath convention — documented in migrateSections.ts:17
      # "sectionPath shape: [sectionHandle, sectionId]"
      # Set at migrateSections.ts:183:
      const sectionPath: Path = [sectionInstance.handle, sectionInstance.id]

      # TS consumer expectation — useMigrationFailureDrain.ts:15-18
      const sectionContext =
        failure.sectionPath.length > 0
          ? ` in section \`${String(failure.sectionPath[0])}\``
          : ''
      # — reads [0] as the section HANDLE (human-readable name)

      # PHP failure construction — RestController.php:2112-2117
      # ifm-7.5-review M3: tag per-instance failures with sectionPath.
      foreach ($result['failures'] as $failure) {
          $allInstFailures[] = array_merge($failure, [
              'sectionPath' => $instance['path'],
          ]);
      }
      # $instance['path'] is a SectionDescent breadcrumb:
      # e.g. ['page_tabs', 'content_tab', 'content', 0]
      # — [0] is the FIELD handle of the containing sections/children field,
      #   NOT the section instance handle that the TS consumer expects.

      # Parity fixture (tests/fixtures/migrations/parity-cases.json)
      # All failure expected cases use "sectionPath": [] — empty path only.
      # Non-empty sectionPath parity is NOT covered by the fixture.
    references:
      - "src/lib/migrations/failures.ts:49-53 (type declaration)"
      - "src/lib/migrations/migrateSections.ts:17 (sectionPath contract comment)"
      - "src/lib/migrations/migrateSections.ts:183 ([handle, id] assignment)"
      - "src/hooks/useMigrationFailureDrain.ts:15-18 (sectionPath[0] as handle)"
      - "site/web/app/plugins/wp-component-editor-pro/includes/RestController.php:2112-2117 (sectionPath override)"
      - "site/web/app/plugins/wp-component-editor-pro/includes/Migrations/SectionDescent.php:172-173 (path = [..., handle, idx])"
      - "tests/fixtures/migrations/parity-cases.json (all failure cases use sectionPath: [])"
  what: >
    MigrationFailure.sectionPath has two incompatible population shapes that are not encoded in the type: the TS
    migrateFieldsLevel/migrateSectionInstance path sets it to [sectionHandle, sectionId], while the PHP
    RestController override sets it to the SectionDescent breadcrumb path [fieldHandle, tabHandle?, ..., idx],
    and the parity fixture only pins the empty-path case.
  why: >
    The useMigrationFailureDrain consumer reads sectionPath[0] as the section handle to produce a human-readable
    toast message; when the PHP-originated path is [fieldHandle, ..., idx] the first element is a containing
    field handle, not the section handle — operators see a misleading section name in failure toasts for
    PHP-side section-scoped migrations, and the mismatch is invisible to TypeScript because Path is
    (string | number)[] with no structural constraint on shape or length.
  suggested_direction: >
    Introduce a typed discriminated shape for sectionPath (e.g. { kind: 'ts', handle: string, id: string } vs
    { kind: 'php', breadcrumb: (string | number)[] }) or align the PHP caller to produce the same
    [sectionHandle, sectionId] convention the TS side uses, and extend the parity fixture to cover non-empty
    sectionPath cases.
  tags: [fix, lesson-candidate]
  verifier_status: verified
  verifier_notes: >
    Both LSP re-runs reproduced the finder's cited results exactly. All cited code snippets match the live source
    at the claimed line numbers. PHP path shape divergence confirmed: SectionDescent.php:173 constructs
    [$handle, $idx] where $handle is the sections-field handle (not a section-instance handle), and tabs
    wrapping extends the path further (confirmed by docblock example at SectionDescent.php:247). Consumer
    reads sectionPath[0] expecting a section handle — mismatch is real. Parity fixture gap confirmed: all
    9 failure-producing cases (6, 7a, 7b, 7c, 7d, 9) use sectionPath: []; no non-empty sectionPath case exists.
```

---

## Coverage gaps

none — the pre-filter is `none` (no executable command), so there are no pre-filter candidates to compare against. The finder's full candidate enumeration was reviewed; no un-flagged types from the area meet the drift criteria.

---

## Git status confirmation

No source files were modified during this verification. The verifier deliverable is the only new file created.
Expected: `git status` shows `verifier-boundary-contract-drift.md` and `process-reflection-verifier-boundary-contract-drift.md` as the only new untracked files in this handoffs directory.
