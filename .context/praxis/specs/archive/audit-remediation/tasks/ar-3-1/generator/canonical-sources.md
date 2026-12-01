# Canonical Sources — ar-3-1 cross-source parity anchors

This file pins the **verbatim** canonical anchors for the TS↔PHP contract this task touches,
per `cross-source-schema-parity` (weight 5) sub-discipline 1 (predecessor-output static context
quoting the canonical source's relevant section). These quotes were captured against the live
files at task-creation time. **The live file is authoritative** — if a quote below has drifted
from the current file, the live file wins; locate every surface by identifier, not by the line
numbers quoted here (`handoff-runtime-read`, weight 5), and note any drift as a deviation.

---

## Anchor 1 — The canonical pin sentence (ALREADY present at all three locations)

The cross-runner parity contract is already pinned by this exact sentence at three locations.
**Do not author a new one and do not reword it** — preserve it verbatim, and add the populated
case under the same contract:

```
tests/fixtures/migrations/parity-cases.json is the canonical source of truth for TS↔PHP migration runner parity; any drift is a finding.
```

Present at:
- `tests/fixtures/migrations/parity-cases.json` → `_meta.canonical_source` (the fixture's `_meta`
  block also carries `ts_consumer` and `php_consumer` pointers).
- `src/lib/migrations/runner.test.ts` (a `//` comment above the parity `describe`).
- `site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php` (a docblock line).

The fixture `_meta` block verbatim:

```json
"_meta": {
  "canonical_source": "tests/fixtures/migrations/parity-cases.json is the canonical source of truth for TS↔PHP migration runner parity; any drift is a finding.",
  "ts_consumer": "src/lib/migrations/runner.test.ts",
  "php_consumer": "site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php"
}
```

---

## Anchor 2 — Authoritative PHP failure-key set (the set `PreviewFailure` must mirror)

`site/web/app/plugins/wp-component-editor-pro/includes/RestController.php` builds the
mass-migration failure objects the `/wce/v1/migrations/preview` endpoint returns. This is the
**authoritative key set** the TS `PreviewFailure` interface must mirror byte-for-byte:

```php
foreach ($result['failures'] as $failure) {
    $allFailures[] = array_merge($failure, [
        'postId'      => $postId,
        'postTitle'   => $postTitle,
        'editUrl'     => $editUrl,
        'sectionPath' => $sectionPath,
    ]);
}
```

`$failure` (from the PHP runner) carries `sectionPath`, `rule`, `reason`. The merge adds
`postId` (int), `postTitle` (string), `editUrl` (string), and overwrites `sectionPath` with the
mass-migration descent path. So the full key set the endpoint emits per failure is:

`sectionPath`, `rule`, `reason`, `postId`, `postTitle`, `editUrl`

The current TS `PreviewFailure` (`src/admin/mass-migration/MassMigrationPage.tsx`) declares only
`sectionPath`, `rule`, `reason` — it is **missing** `postId`, `postTitle`, `editUrl`. The same file
already declares those three on the sibling `PendingChange` interface; match their TS types
(`postId: number`, `postTitle: string`, `editUrl: string`).

Current `PreviewFailure` verbatim:

```typescript
export interface PreviewFailure {
  sectionPath: Array<string | number>
  rule: { from: string; to?: string }
  reason: string
}
```

`PreviewFailure.sectionPath` is the **machine-addressable descent breadcrumb** (mixed string/int)
the PHP `SectionDescent` walker emits for per-instance targeting. It is currently an inline
`Array<string | number>` (NOT the `Path` alias). This is the type-2 semantic.

---

## Anchor 3 — The two distinct sectionPath semantics (why they must stop sharing `Path`)

The two failure shapes carry genuinely different path semantics that today both reuse the generic
`Path` alias (or its structural inline equivalent). The deliverable splits them into two
distinctly-named types so they stop sharing one name.

### Type-1: human-readable section identification — `[handle, id]`

Built by the edit-time runner for operator readability. `src/lib/migrations/migrateSections.ts`:

```typescript
// Build the sectionPath for the failures buffer: [handle, id].
// This lets operators distinguish between two instances of the same section type.
const sectionPath: Path = [sectionInstance.handle, sectionInstance.id]
```

Consumed by:
- `src/lib/migrations/failures.ts` — `MigrationFailure.sectionPath` (currently `Path`):
  ```typescript
  export type MigrationFailure = {
    sectionPath: Path
    rule: MigrationRule
    reason: FailureReason
  }
  ```
- `src/lib/migrations/runner.ts` — `migrateAfterReconcile(..., sectionPath: Path = [])`
  (param, currently `Path`), threaded into `appendFailure({ sectionPath, rule, reason })`.
- `src/hooks/useMigrationFailureDrain.ts` — the toast drain, which reads `sectionPath[0]` as the
  handle:
  ```typescript
  const sectionContext =
    failure.sectionPath.length > 0
      ? ` in section \`${String(failure.sectionPath[0])}\``
      : ''
  ```

### Type-2: machine-addressable per-instance descent breadcrumb

Built by `site/web/app/plugins/wp-component-editor-pro/includes/Migrations/SectionDescent.php`,
which accumulates a full descent path (field handles + array indices + literal `'values'` keys):

```php
$instancePath = array_merge($pathSoFar, [$handle, $idx]);          // section/children instances
$nestedPath   = array_merge($pathSoFar, [$handle, $idx, 'values']); // recursion into values
$tabPath      = array_merge($pathSoFar, [$handle, $tabHandle]);     // tabs field
```

Consumed by the TS `PreviewFailure.sectionPath` (mass-migration preview/apply).

### What `Path` IS, and why it must STAY (the "what stays" boundary)

`src/types/index.ts` defines `Path` as the **field-address type for the entire nested-sections
tree** — `[sectionIndex, fieldHandle, sectionIndex, fieldHandle, ...]`. It is imported by **21
files** as the address type for tree navigation, mutation (`updateField`), validation error
matching (`ValidationError.fieldPath`), config lookup, and component rendering (`basePath`):

```typescript
export type Path = (string | number)[]
```

`Path` is NOT being renamed or removed. Only the **failure-shape reuse** of `Path` (the four
type-1 sites above) is replaced by the new type-1 name. Every other `Path` consumer — the field
navigation surface — must be left untouched. The full blast-radius list of `Path` importers
(verify at runtime; do not assume): `AddComponentButton.tsx`, `ComponentBody.tsx`,
`ComponentCard.tsx`, `ComponentList.tsx`, `InsertionPoint.tsx`, `TopLevelFields.tsx`,
`fields/FieldRenderer.tsx`, `fields/types.ts`, `contexts/ConfigContext.tsx`,
`contexts/EditorStateContext.tsx`, `contexts/ValidationContext.tsx`,
`hooks/__tests__/useFieldVisibility.test.tsx`, `hooks/useChildrenFieldValue.test.tsx`,
`hooks/useChildrenFieldValue.ts`, `hooks/useFieldVisibility.ts`,
`hooks/useGlobalSectionOrphanReconciliation.ts`, `lib/migrations/failures.ts`,
`lib/migrations/migrateSections.ts`, `lib/migrations/pathOptions.ts`, `lib/migrations/path.ts`,
`lib/migrations/runner.ts`. Of these, ONLY `failures.ts`, `migrateSections.ts`, and `runner.ts`
are type-1 failure-shape sites; the rest are field-address consumers and are the "what stays" set.

---

## Anchor 4 — The parity test harnesses and the populated-case mechanism

The fixture parity tests call the runner WITHOUT a sectionPath argument today, so every produced
failure has `sectionPath: []` — which is why all current cases show `"sectionPath": []`.

TS (`src/lib/migrations/runner.test.ts`) — `assertSame`-equivalent is `toEqual`:

```typescript
const result = migrateAfterReconcile(
  testCase.input.values,
  testCase.input.lostValues,
  fieldConfigs,
  migrations,
)
expect(result.values).toEqual(testCase.expected.values)
expect(result.lostValues).toEqual(testCase.expected.lostValues)
expect(drainFailures()).toEqual(testCase.expected.failures)
```

PHP (`site/web/app/plugins/wp-component-editor-pro/tests/Migrations/RunnerTest.php`) — the strict,
order-sensitive comparator:

```php
$result = $runner->migrateAfterReconcile(
    $inputValues,
    $inputLostValues,
    $case['input']['fieldConfigs'],
    $case['input']['migrations'],
);
$this->assertSame($case['expected']['failures'], $result['failures'], 'failures diverge from fixture');
```

The PHP fixture provider yields by case name (good — keep it):

```php
foreach ($decoded['cases'] as $case) {
    yield $case['name'] => [$case];
}
```

### The asymmetry that the populated case forces you to resolve

The PHP runner `migrateAfterReconcile` (`.../includes/Migrations/Runner.php:87`) takes **no
`$sectionPath` parameter** and hardcodes the failure path:

```php
$failures[] = [
    'sectionPath' => [],
    'rule'        => $rule,
    'reason'      => self::REASON_TARGET_MISSING,
];
```

The TS runner, by contrast, accepts `sectionPath: Path = []` and threads it into the failure. To
drive a **populated** sectionPath through BOTH runners for the new parity case, the PHP runner
must mirror the TS param: add a `$sectionPath = []` parameter and emit `'sectionPath' => $sectionPath`
at both failure-append sites (lines ~125 and ~134, currently REASON_TARGET_MISSING /
REASON_TARGET_IS_ARRAY). This PHP-runner change is NOT in the plan's file list — it is the
cross-source mirror the populated case requires, and is the expected Phase-3 deviation the plan
predicted ("a consumer the exploration did not surface may need updating"). Both test harnesses
must then pass `input.sectionPath ?? []` (TS: `testCase.input.sectionPath ?? []`; PHP:
`$case['input']['sectionPath'] ?? []`) as the 5th argument, so existing cases (no `input.sectionPath`)
still default to `[]` and stay green.

### Strict-comparator authoring (sub-discipline 3)

`assertSame` is order-sensitive over BOTH array element order AND associative-array key order.
The PHP runner emits each failure with keys in this exact order: `sectionPath`, `rule`, `reason`.
Author the populated case's `expected.failures[i]` objects with keys in that same order, and the
`rule` object with `from` before `to`. The populated `sectionPath` exercises the **type-1
identification** path (`[handle, id]` — both elements strings), so set
`input.sectionPath` to a realistic `[handle, id]` pair and mirror it verbatim in
`expected.failures[i].sectionPath`. Run BOTH runners against the fixture during authoring — the TS
`toEqual` is order-insensitive and will mask a key-order or element-order inaccuracy that PHP
`assertSame` will catch.
