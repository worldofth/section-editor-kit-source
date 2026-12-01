import { describe, it, expect, beforeEach } from 'vitest'
import { drainFailures, peekFailures } from './failures'
import { migrateAfterReconcile } from './runner'
import type { SectionConfigField, Field, SectionFailurePath } from '@/types'
import type { MigrationRule } from '@/types'
import type { MigrationFailure } from './failures'

beforeEach(() => {
  drainFailures()
})

// ---------------------------------------------------------------------------
// Minimal field config fixtures
// ---------------------------------------------------------------------------

const textField = (handle: string): SectionConfigField =>
  ({ handle, label: handle, type: 'text' }) as SectionConfigField

const repeaterField = (handle: string): SectionConfigField =>
  ({ handle, label: handle, type: 'repeater', fields: [] }) as SectionConfigField

const sectionsField = (handle: string): SectionConfigField =>
  ({ handle, label: handle, type: 'sections', sections: [] }) as SectionConfigField

const childrenField = (handle: string): SectionConfigField =>
  ({ handle, label: handle, type: 'children' }) as SectionConfigField

/** A minimal tabs field with one named tab containing the given leaf fields. */
function tabsField(
  handle: string,
  tabHandle: string,
  leafFields: SectionConfigField[],
): SectionConfigField {
  return {
    handle,
    label: handle,
    type: 'tabs',
    fields: [
      {
        handle: tabHandle,
        label: tabHandle,
        type: 'tab',
        fields: leafFields,
      },
    ],
  } as SectionConfigField
}

// ---------------------------------------------------------------------------
// Test cases
// ---------------------------------------------------------------------------

describe('migrateAfterReconcile', () => {
  it('1. moves a value from lostValues to a primitive field in values', () => {
    const values = { existing: 'keep' }
    const lostValues = { heading: 'old heading' }
    const fieldConfigs = [textField('title'), textField('existing')]
    const migrations: MigrationRule[] = [{ from: 'heading', to: 'title' }]

    const out = migrateAfterReconcile(values, lostValues, fieldConfigs, migrations)

    expect(out.values).toEqual({ existing: 'keep', title: 'old heading' })
    expect(out.lostValues).toEqual({})
    expect(peekFailures()).toHaveLength(0)
  })

  it('2. moves a value from values to another field in values', () => {
    const values = { old_name: 'hello', other: 'world' }
    const lostValues = {}
    const fieldConfigs = [textField('new_name'), textField('other')]
    const migrations: MigrationRule[] = [{ from: 'old_name', to: 'new_name' }]

    const out = migrateAfterReconcile(values, lostValues, fieldConfigs, migrations)

    expect(out.values).toEqual({ new_name: 'hello', other: 'world' })
    expect('old_name' in out.values).toBe(false)
    expect(peekFailures()).toHaveLength(0)
  })

  it('3. deletes a value from lostValues', () => {
    const values = { active: 'yes' }
    const lostValues = { stale: 'remove me' }
    const fieldConfigs = [textField('active')]
    const migrations: MigrationRule[] = [{ from: 'stale', delete: true }]

    const out = migrateAfterReconcile(values, lostValues, fieldConfigs, migrations)

    expect(out.values).toEqual({ active: 'yes' })
    expect(out.lostValues).toEqual({})
    expect(peekFailures()).toHaveLength(0)
  })

  it('4. deletes a value from values', () => {
    const values = { remove_me: 'gone', keep: 'yes' }
    const lostValues = {}
    const fieldConfigs = [textField('keep')]
    const migrations: MigrationRule[] = [{ from: 'remove_me', delete: true }]

    const out = migrateAfterReconcile(values, lostValues, fieldConfigs, migrations)

    expect(out.values).toEqual({ keep: 'yes' })
    expect('remove_me' in out.values).toBe(false)
    expect(peekFailures()).toHaveLength(0)
  })

  it('5. is a no-op when the source is missing from both values and lostValues', () => {
    const values = { a: '1' }
    const lostValues = { b: '2' }
    const fieldConfigs = [textField('a'), textField('b')]
    const migrations: MigrationRule[] = [{ from: 'nonexistent', to: 'a' }]

    const out = migrateAfterReconcile(values, lostValues, fieldConfigs, migrations)

    expect(out.values).toEqual(values)
    expect(out.lostValues).toEqual(lostValues)
    expect(peekFailures()).toHaveLength(0)
  })

  // ---------------------------------------------------------------------------
  // Explicit source-missing contract pin (ifm-7.6-4)
  //
  // The fixture loop above covers case 5 implicitly, but the contract
  // "source-missing is a silent skip — zero failures, identical outputs" is
  // important enough to name explicitly. A future maintainer reading failures.ts
  // and noticing 'source-missing' is listed as a MigrationFailure reason might
  // (correctly) wonder whether the runner ever emits it. These tests answer: NO.
  // Any attempt to emit a failure for source-missing would immediately red-light
  // the named assertions below, pointing to the regression by name.
  //
  // Three sub-cases are pinned:
  //   5a. move rule, source absent from values AND lostValues
  //   5b. delete rule, source absent from values AND lostValues
  //   5c. multiple rules, only the source-present rules apply; source-absent ones are no-ops
  // ---------------------------------------------------------------------------

  it('source-missing move rule: zero failures, values and lostValues byte-identical to input', () => {
    // The 'source-missing' reason IS listed in MigrationFailure type but is NOT
    // emitted by the runner. This test pins that guarantee explicitly.
    const values = { existing: 'keep' }
    const lostValues = { other: 'preserve' }
    const fieldConfigs = [textField('existing'), textField('other'), textField('target')]
    const migrations: MigrationRule[] = [{ from: 'ghost_key', to: 'target' }]

    const out = migrateAfterReconcile(values, lostValues, fieldConfigs, migrations)

    // Zero failures — source-missing is a silent skip, not a failure emission
    expect(peekFailures()).toHaveLength(0)
    // Output identical to input — no mutation, no partial write
    expect(out.values).toEqual(values)
    expect(out.lostValues).toEqual(lostValues)
    // Destination not written
    expect(out.values).not.toHaveProperty('target')
  })

  it('source-missing delete rule: zero failures, values and lostValues byte-identical to input', () => {
    const values = { keep: 'yes' }
    const lostValues = { also_keep: 'yes' }
    const fieldConfigs = [textField('keep'), textField('also_keep')]
    const migrations: MigrationRule[] = [{ from: 'does_not_exist', delete: true }]

    const out = migrateAfterReconcile(values, lostValues, fieldConfigs, migrations)

    expect(peekFailures()).toHaveLength(0)
    expect(out.values).toEqual(values)
    expect(out.lostValues).toEqual(lostValues)
  })

  it('source-missing rule among multiple rules: missing rule is no-op; present rules apply normally', () => {
    // Rule 1: source present in lostValues → applies successfully
    // Rule 2: source absent from both → silent skip (zero additional failures)
    // Rule 3: source present in values → applies successfully
    const values = { src_values: 'from-values', keep: 'untouched' }
    const lostValues = { src_lost: 'from-lost' }
    const fieldConfigs = [
      textField('dest_a'),
      textField('dest_b'),
      textField('keep'),
    ]
    const migrations: MigrationRule[] = [
      { from: 'src_lost', to: 'dest_a' },      // present in lostValues → applies
      { from: 'ghost_key', to: 'dest_b' },     // absent from both → silent no-op
      { from: 'src_values', to: 'keep' },      // present in values → applies (overwrites keep)
    ]

    const out = migrateAfterReconcile(values, lostValues, fieldConfigs, migrations)

    // Zero failures — the source-missing rule does NOT emit a failure
    expect(peekFailures()).toHaveLength(0)
    // dest_a received the lostValues source
    expect(out.values['dest_a']).toBe('from-lost')
    // dest_b was NOT written (the source-missing rule was skipped entirely)
    expect(out.values).not.toHaveProperty('dest_b')
    // src_lost removed from lostValues (applied)
    expect(out.lostValues).not.toHaveProperty('src_lost')
    // lostValues is otherwise unchanged (no spurious side effects)
    expect(out.lostValues).toEqual({})
  })

  it('6. appends target-missing failure when destination is not in fieldConfigs (move rule)', () => {
    const values = {}
    const lostValues = { heading: 'hello' }
    const fieldConfigs = [textField('title')]
    const rule: MigrationRule = { from: 'heading', to: 'ghost' }

    const out = migrateAfterReconcile(values, lostValues, fieldConfigs, [rule])

    expect(out.values).toEqual({})
    expect(out.lostValues).toEqual({ heading: 'hello' })

    const failures = peekFailures()
    expect(failures).toHaveLength(1)
    expect(failures[0].reason).toBe('target-missing')
    expect(failures[0].rule).toEqual(rule)
  })

  it('7a. appends target-is-array failure when destination is a repeater field', () => {
    const values = {}
    const lostValues = { heading: 'hello' }
    const fieldConfigs = [repeaterField('items')]
    const rule: MigrationRule = { from: 'heading', to: 'items' }

    migrateAfterReconcile(values, lostValues, fieldConfigs, [rule])

    const failures = peekFailures()
    expect(failures).toHaveLength(1)
    expect(failures[0].reason).toBe('target-is-array')
    expect(failures[0].rule).toEqual(rule)
  })

  it('7b. appends target-is-array failure when destination is a sections field', () => {
    const values = {}
    const lostValues = { heading: 'hello' }
    const fieldConfigs = [sectionsField('content')]
    const rule: MigrationRule = { from: 'heading', to: 'content' }

    migrateAfterReconcile(values, lostValues, fieldConfigs, [rule])

    const failures = peekFailures()
    expect(failures).toHaveLength(1)
    expect(failures[0].reason).toBe('target-is-array')
  })

  it('7c. appends target-is-array failure when destination is a children field', () => {
    const values = {}
    const lostValues = { heading: 'hello' }
    const fieldConfigs = [childrenField('nested')]
    const rule: MigrationRule = { from: 'heading', to: 'nested' }

    migrateAfterReconcile(values, lostValues, fieldConfigs, [rule])

    const failures = peekFailures()
    expect(failures).toHaveLength(1)
    expect(failures[0].reason).toBe('target-is-array')
  })

  it('7d. appends target-is-array failure for path through a repeater (repeater.subfield)', () => {
    // Destination 'items.title' must stop at 'items' (type: repeater) and fire
    // target-is-array, NOT descend into repeater.fields and find 'title'.
    const fieldConfigs: SectionConfigField[] = [
      {
        handle: 'items',
        label: 'items',
        type: 'repeater',
        fields: [textField('title')],
      } as SectionConfigField,
    ]
    const lostValues = { heading: 'hello' }
    const rule: MigrationRule = { from: 'heading', to: 'items.title' }

    const out = migrateAfterReconcile({}, lostValues, fieldConfigs, [rule])

    // Source must remain — rule did not succeed
    expect(out.lostValues).toEqual({ heading: 'hello' })
    const failures = peekFailures()
    expect(failures).toHaveLength(1)
    expect(failures[0].reason).toBe('target-is-array')
    expect(failures[0].rule).toEqual(rule)
  })

  it('8. supports multi-rule chain a→b then b→c', () => {
    const values = {}
    const lostValues = { a: 'value' }
    const fieldConfigs = [textField('b'), textField('c')]
    const migrations: MigrationRule[] = [
      { from: 'a', to: 'b' },
      { from: 'b', to: 'c' },
    ]

    const out = migrateAfterReconcile(values, lostValues, fieldConfigs, migrations)

    expect(out.values).toEqual({ c: 'value' })
    expect('a' in out.lostValues).toBe(false)
    expect('b' in out.values).toBe(false)
    expect(peekFailures()).toHaveLength(0)
  })

  it('9. mixed: first rule succeeds, second rule fails for target-missing', () => {
    const values = {}
    const lostValues = { old_a: 'a-value', old_b: 'b-value' }
    const fieldConfigs = [textField('new_a')]
    const ruleA: MigrationRule = { from: 'old_a', to: 'new_a' }
    const ruleB: MigrationRule = { from: 'old_b', to: 'nonexistent' }

    const out = migrateAfterReconcile(values, lostValues, fieldConfigs, [ruleA, ruleB])

    expect(out.values['new_a']).toBe('a-value')
    expect('old_a' in out.lostValues).toBe(false)
    expect(out.lostValues['old_b']).toBe('b-value')

    const failures = drainFailures()
    expect(failures).toHaveLength(1)
    expect(failures[0].reason).toBe('target-missing')
    expect(failures[0].rule).toEqual(ruleB)
  })

  it('10. empty migrations array returns inputs structurally unchanged', () => {
    const values = { a: '1' }
    const lostValues = { b: '2' }
    const fieldConfigs = [textField('a'), textField('b')]

    const out = migrateAfterReconcile(values, lostValues, fieldConfigs, [])

    expect(out.values).toEqual(values)
    expect(out.lostValues).toEqual(lostValues)
    expect(peekFailures()).toHaveLength(0)
  })

  it('11. dotted-path traversal into a tabs branch succeeds when destination resolves', () => {
    // Destination path 'tabs.seo.description' traverses:
    //   fieldConfigs → 'tabs' (type: 'tabs') → 'seo' (type: 'tab') → 'description' (type: 'text')
    // Source is a top-level orphaned key 'meta_desc' in lostValues.
    const fieldConfigs: SectionConfigField[] = [
      tabsField('tabs', 'seo', [textField('meta_desc'), textField('description')]),
    ]
    const lostValues = { meta_desc: 'old description text' }
    const migrations: MigrationRule[] = [{ from: 'meta_desc', to: 'tabs.seo.description' }]

    const out = migrateAfterReconcile({}, lostValues, fieldConfigs, migrations)

    // No failure — destination resolved through tabs config
    expect(peekFailures()).toHaveLength(0)
    // Source removed from lostValues
    expect('meta_desc' in out.lostValues).toBe(false)
    // Value written at the destination path (nested under 'tabs.seo')
    expect((out.values['tabs'] as Record<string, unknown>)?.['seo']).toEqual({
      description: 'old description text',
    })
  })

  it('11b. dotted-path source traversal from nested lostValues tabs structure', () => {
    // Source path 'tabs.seo.meta_desc' reads from a nested structure in lostValues
    // Destination path 'tabs.seo.description' writes into the same nested structure
    const fieldConfigs: SectionConfigField[] = [
      tabsField('tabs', 'seo', [textField('meta_desc'), textField('description')]),
    ]
    // lostValues has a nested tabs object with meta_desc
    const lostValues = {
      tabs: { seo: { meta_desc: 'nested description' } } as unknown as string,
    }
    const migrations: MigrationRule[] = [
      { from: 'tabs.seo.meta_desc', to: 'tabs.seo.description' },
    ]

    const out = migrateAfterReconcile({}, lostValues, fieldConfigs, migrations)

    expect(peekFailures()).toHaveLength(0)
    // Source removed from lostValues nested path
    const tabsLost = out.lostValues['tabs'] as Record<string, unknown> | undefined
    expect(tabsLost?.['seo']).not.toHaveProperty('meta_desc')
    // Destination written in values
    const tabsVal = out.values['tabs'] as Record<string, unknown> | undefined
    expect((tabsVal?.['seo'] as Record<string, unknown>)?.['description']).toBe(
      'nested description',
    )
  })

  it('does not mutate the input values or lostValues objects', () => {
    const values = { old_field: 'data' }
    const lostValues = { orphan: 'lost' }
    const fieldConfigs = [textField('new_field')]
    const migrations: MigrationRule[] = [{ from: 'orphan', to: 'new_field' }]

    const origValues = values.old_field
    const origLost = lostValues.orphan

    migrateAfterReconcile(values, lostValues, fieldConfigs, migrations)

    expect(values.old_field).toBe(origValues)
    expect(lostValues.orphan).toBe(origLost)
    expect('orphan' in lostValues).toBe(true)
  })
})

// ---------------------------------------------------------------------------
// Fixture-driven parity tests
// ---------------------------------------------------------------------------

type FixtureCase = {
  name: string
  input: {
    values: Record<string, Field>
    lostValues: Record<string, Field>
    fieldConfigs: SectionConfigField[]
    migrations: MigrationRule[]
    // Optional operator-readable [handle, id] path threaded as the 5th
    // migrateAfterReconcile arg. Absent on existing cases → defaults to [].
    sectionPath?: SectionFailurePath
  }
  expected: {
    values: Record<string, Field>
    lostValues: Record<string, Field>
    failures: MigrationFailure[]
  }
}

const fixtureModules = import.meta.glob(
  '../../../tests/fixtures/migrations/parity-cases.json',
  { eager: true },
)
const fixture = Object.values(fixtureModules)[0] as { cases: FixtureCase[] }

// tests/fixtures/migrations/parity-cases.json is the canonical source of truth for TS↔PHP migration runner parity; any drift is a finding.
describe('migrateAfterReconcile — fixture-driven parity', () => {
  beforeEach(() => {
    drainFailures()
  })

  it.each(fixture.cases)('$name', (testCase) => {
    const fieldConfigs = testCase.input.fieldConfigs as SectionConfigField[]
    const migrations = testCase.input.migrations as MigrationRule[]

    const result = migrateAfterReconcile(
      testCase.input.values,
      testCase.input.lostValues,
      fieldConfigs,
      migrations,
      testCase.input.sectionPath ?? [],
    )
    expect(result.values).toEqual(testCase.expected.values)
    expect(result.lostValues).toEqual(testCase.expected.lostValues)
    expect(drainFailures()).toEqual(testCase.expected.failures)
  })
})
