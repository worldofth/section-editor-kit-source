import { afterEach, describe, expect, it } from 'vitest'
import {
  getEditorEffects,
  getRegisteredFieldComponent,
  getSectionLists,
  getSelectorTabs,
  isRegisteredSectionConfig,
  registerEditorEffect,
  registerFieldComponent,
  registerSectionList,
  registerSelectorTab,
  resetEditorEffectsForTests,
  resetFieldComponentsForTests,
  resetSectionListsForTests,
  resetSelectorTabsForTests,
} from './registries'
import type { SectionConfig } from '@/types/index'

const syntheticConfig: SectionConfig = {
  handle: '__probe_wrapper__',
  label: 'Probe wrapper',
  category: '__internal__',
  fields: [{ handle: 'reference', label: 'Reference', type: 'text' }],
}

const yamlConfig: SectionConfig = {
  handle: 'hero',
  label: 'Hero',
  category: 'content',
  fields: [],
}

function FieldA() {
  return null
}
function FieldB() {
  return null
}
function EffectA() {
  return null
}
function EffectB() {
  return null
}

afterEach(() => {
  resetFieldComponentsForTests()
  resetSelectorTabsForTests()
  resetSectionListsForTests()
  resetEditorEffectsForTests()
})

describe('registerFieldComponent / getRegisteredFieldComponent', () => {
  it('returns undefined for a type nothing registered', () => {
    expect(getRegisteredFieldComponent('probe')).toBeUndefined()
  })

  it('reads back an eager registration with its compound flag', () => {
    registerFieldComponent('probe', { component: FieldA, compound: true })

    expect(getRegisteredFieldComponent('probe')).toEqual({ Component: FieldA, compound: true })
  })

  it('defaults compound to false', () => {
    registerFieldComponent('probe', { component: FieldA })

    expect(getRegisteredFieldComponent('probe')?.compound).toBe(false)
  })

  it('wraps a load() registration in React.lazy once, at registration', () => {
    registerFieldComponent('probe', { load: () => Promise.resolve({ default: FieldA }) })

    const first = getRegisteredFieldComponent('probe')?.Component
    const second = getRegisteredFieldComponent('probe')?.Component
    expect(first).toBeDefined()
    expect(first).not.toBe(FieldA)
    // Stable identity across reads, so React never remounts the lazy boundary.
    expect(second).toBe(first)
  })

  it('a duplicate registration replaces the earlier one (last wins)', () => {
    registerFieldComponent('probe', { component: FieldA, compound: true })
    registerFieldComponent('probe', { component: FieldB })

    expect(getRegisteredFieldComponent('probe')).toEqual({ Component: FieldB, compound: false })
  })

  it('the test reset empties the store', () => {
    registerFieldComponent('probe', { component: FieldA })
    resetFieldComponentsForTests()

    expect(getRegisteredFieldComponent('probe')).toBeUndefined()
  })
})

describe('registerSelectorTab / getSelectorTabs', () => {
  const visible = () => true

  it('returns no tabs when nothing is registered', () => {
    expect(getSelectorTabs()).toEqual([])
  })

  it('returns registered tabs in registration order', () => {
    registerSelectorTab({ id: 'a', label: 'A', isVisible: visible, Component: FieldA })
    registerSelectorTab({ id: 'b', label: 'B', isVisible: visible, Component: FieldB })

    expect(getSelectorTabs().map((t) => t.id)).toEqual(['a', 'b'])
  })

  it('a duplicate id replaces the earlier tab in place (last wins, position kept)', () => {
    registerSelectorTab({ id: 'a', label: 'A', isVisible: visible, Component: FieldA })
    registerSelectorTab({ id: 'b', label: 'B', isVisible: visible, Component: FieldB })
    registerSelectorTab({ id: 'a', label: 'A2', isVisible: visible, Component: FieldB })

    const tabs = getSelectorTabs()
    expect(tabs.map((t) => [t.id, t.label])).toEqual([['a', 'A2'], ['b', 'B']])
    expect(tabs[0].Component).toBe(FieldB)
  })
})

describe('registerSectionList / getSectionLists', () => {
  const base = { fieldTypes: [yamlConfig] }

  it('returns the base lists unchanged when nothing is registered', () => {
    expect(getSectionLists(base)).toBe(base)
  })

  it('returns the base lists plus every registered list', () => {
    registerSectionList('__probe', [syntheticConfig])

    expect(getSectionLists(base)).toEqual({ fieldTypes: [yamlConfig], __probe: [syntheticConfig] })
    // The base object is not mutated.
    expect(base).toEqual({ fieldTypes: [yamlConfig] })
  })

  it('a registered list replaces a base list of the same name', () => {
    registerSectionList('fieldTypes', [syntheticConfig])

    expect(getSectionLists(base).fieldTypes).toEqual([syntheticConfig])
  })

  it('a duplicate registration under the same name replaces the earlier list', () => {
    registerSectionList('__probe', [yamlConfig])
    registerSectionList('__probe', [syntheticConfig])

    expect(getSectionLists({}).__probe).toEqual([syntheticConfig])
  })
})

describe('isRegisteredSectionConfig', () => {
  it('is false when nothing is registered', () => {
    expect(isRegisteredSectionConfig(syntheticConfig)).toBe(false)
  })

  it('is true for a config from a registered list and false for a YAML-derived config', () => {
    registerSectionList('__probe', [syntheticConfig])

    expect(isRegisteredSectionConfig(syntheticConfig)).toBe(true)
    expect(isRegisteredSectionConfig(yamlConfig)).toBe(false)
  })

  it('compares by identity, not by handle', () => {
    registerSectionList('__probe', [syntheticConfig])

    expect(isRegisteredSectionConfig({ ...syntheticConfig })).toBe(false)
  })
})

describe('registerEditorEffect / getEditorEffects', () => {
  it('returns no effects when nothing is registered', () => {
    expect(getEditorEffects()).toEqual([])
  })

  it('returns registered effects in registration order', () => {
    registerEditorEffect(EffectA)
    registerEditorEffect(EffectB)

    expect(getEditorEffects()).toEqual([EffectA, EffectB])
  })

  it('registering the same component twice keeps one entry (it renders once)', () => {
    registerEditorEffect(EffectA)
    registerEditorEffect(EffectB)
    registerEditorEffect(EffectA)

    expect(getEditorEffects()).toEqual([EffectA, EffectB])
  })
})
