import { lazy, type ComponentType } from 'react'
import type { CmsContextValue } from '@/contexts/CmsContext'
import type { SectionLists } from '@/lib/sectionLists'
import type { SectionConfig } from '@/types/index'

/**
 * Editor extension registries.
 *
 * Module-level stores (the `src/lib/migrations/failures.ts` shape: a private
 * module constant plus exported functions) that an extension fills at module
 * load, before `initSectionEditors()` runs. The free editor reads them at its
 * extension points instead of naming any extension itself:
 *
 *  - field components: `FieldRenderer`
 *  - selector tabs: `ComponentSelectorModal`
 *  - section lists: `initSectionEditors()` (reconcile, migrate) and `App` (providers)
 *  - editor effects: `App` (rendered inside the provider tree)
 *
 * Registration timing: every `register*` call must run before
 * `initSectionEditors()`. An extension's register module is imported above the
 * `initSectionEditors()` call in the entry module, and ES modules evaluate a
 * module's imports before its body, so registration completes before any
 * container reconciles. The stores are not observable: a registration after
 * init is not picked up by an editor that has already mounted.
 *
 * Duplicate registration: a second registration under the same key replaces
 * the first in place (last registration wins, the original position is kept).
 * The key is the field type, the tab id, the list name, and for editor effects
 * the component itself (so registering the same effect twice renders it once).
 */

// ---------------------------------------------------------------------------
// Field components
// ---------------------------------------------------------------------------

// The props FieldRenderer passes are the field's own contract, which differs
// between field types (string vs compound value), so the store is untyped at
// this boundary, as FieldRenderer's own LAZY_FIELD_COMPONENTS map is.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyFieldComponent = ComponentType<any>

type FieldComponentRegistration =
  | {
      /** Loader for a code-split component; wrapped in `React.lazy` once, at registration. */
      load: () => Promise<{ default: AnyFieldComponent }>
      component?: never
      /** The field stores an object or array: FieldRenderer passes the value uncoerced. */
      compound?: boolean
    }
  | {
      component: AnyFieldComponent
      load?: never
      compound?: boolean
    }

interface RegisteredFieldComponent {
  Component: AnyFieldComponent
  /** True when FieldRenderer passes the value as-is (object/array/null). */
  compound: boolean
}

const fieldComponents = new Map<string, RegisteredFieldComponent>()

export function registerFieldComponent(type: string, registration: FieldComponentRegistration): void {
  fieldComponents.set(type, {
    Component: registration.load !== undefined ? lazy(registration.load) : registration.component,
    compound: registration.compound === true,
  })
}

export function getRegisteredFieldComponent(type: string): RegisteredFieldComponent | undefined {
  return fieldComponents.get(type)
}

export function resetFieldComponentsForTests(): void {
  fieldComponents.clear()
}

// ---------------------------------------------------------------------------
// Selector tabs (ComponentSelectorModal)
// ---------------------------------------------------------------------------

export type SelectorMode = 'single-select' | 'multi-select'

/** What a tab's `isVisible` gate reads: the CMS context value (null when the
 *  modal mounts outside a CMS provider) and the modal's selection mode. */
interface SelectorTabVisibilityContext {
  cms: CmsContextValue | null
  mode: SelectorMode
}

export interface SelectorTabProps {
  /** The modal's own select handler: closes the modal and calls the caller's onSelect. */
  onSelect: (config: SectionConfig, initialValues?: Record<string, unknown>) => void
}

interface SelectorTabRegistration {
  /** Tab value; unique across registered tabs and distinct from the built-in `sections` and `clipboard`. */
  id: string
  label: string
  isVisible: (context: SelectorTabVisibilityContext) => boolean
  Component: ComponentType<SelectorTabProps>
}

const selectorTabs = new Map<string, SelectorTabRegistration>()

export function registerSelectorTab(tab: SelectorTabRegistration): void {
  selectorTabs.set(tab.id, tab)
}

export function getSelectorTabs(): SelectorTabRegistration[] {
  return Array.from(selectorTabs.values())
}

export function resetSelectorTabsForTests(): void {
  selectorTabs.clear()
}

// ---------------------------------------------------------------------------
// Section lists
// ---------------------------------------------------------------------------

const sectionLists = new Map<string, SectionConfig[]>()

export function registerSectionList(name: string, configs: SectionConfig[]): void {
  sectionLists.set(name, configs)
}

/**
 * The base lists (parsed from the container's `data-field-types` script) plus
 * every registered list. A registered list replaces a base list of the same
 * name. Returns a new object; callers in React memoise it.
 */
export function getSectionLists(base: SectionLists): SectionLists {
  if (sectionLists.size === 0) return base
  return { ...base, ...Object.fromEntries(sectionLists) }
}

/**
 * True when `config` came from a registered section list rather than the
 * YAML-derived lists. A modal `onSelect` caller passes such a config to
 * `addSection` as `syntheticConfig`, because `addSectionRecipe` can only look
 * up YAML-derived configs by path. Identity comparison: the registered config
 * objects are the ones the registered tab hands to `onSelect`.
 */
export function isRegisteredSectionConfig(config: SectionConfig): boolean {
  for (const list of sectionLists.values()) {
    if (list.includes(config)) return true
  }
  return false
}

export function resetSectionListsForTests(): void {
  sectionLists.clear()
}

// ---------------------------------------------------------------------------
// Editor effects
// ---------------------------------------------------------------------------

const editorEffects = new Set<ComponentType>()

/**
 * Register a null-rendering component that App renders inside the provider
 * tree (inside ValidationProvider, beside AppContent), so it can read every
 * editor context and run post-mount effects. A component rather than a hook
 * keeps the rules of hooks intact whatever is registered.
 */
export function registerEditorEffect(Component: ComponentType): void {
  editorEffects.add(Component)
}

export function getEditorEffects(): ComponentType[] {
  return Array.from(editorEffects)
}

export function resetEditorEffectsForTests(): void {
  editorEffects.clear()
}
