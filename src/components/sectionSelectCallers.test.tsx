import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vi } from 'vitest'
import { AddComponentButton } from './AddComponentButton'
import { InsertionPoint } from './InsertionPoint'
import { ConfigProvider } from '@/contexts/ConfigContext'
import { EditorStateProvider, useEditorState } from '@/contexts/EditorStateContext'
import { ValidationProvider } from '@/contexts/ValidationContext'
import {
  registerSectionList,
  registerSelectorTab,
  resetSectionListsForTests,
  resetSelectorTabsForTests,
  type SelectorTabProps,
} from '@/editor/registries'
import type { Section, SectionConfig } from '@/types'
import { configOf, sectionsOf, valuesOf } from '@/test/testUtils'

/**
 * Every ComponentSelectorModal onSelect caller that adds a section decides
 * whether to pass the selected config to addSection as syntheticConfig with
 * isRegisteredSectionConfig (src/editor/registries.ts):
 *  - AddComponentButton.handleSelect
 *  - InsertionPoint.handleSelect
 * (SectionPickerField opens the modal in multi-select mode with a no-op
 * onSelect and adds no section, so it has no syntheticConfig decision.)
 *
 * addSection is wrapped with a recording spy so each test asserts the exact
 * fifth argument, while the real EditorStateProvider still performs the add.
 */
const addSectionSpy = vi.hoisted(() => vi.fn())

vi.mock('@/contexts/EditorStateContext', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/contexts/EditorStateContext')>()
  return {
    ...actual,
    useEditorState: () => {
      const state = actual.useEditorState()
      return {
        ...state,
        addSection: (...args: Parameters<typeof state.addSection>) => {
          addSectionSpy(...args)
          state.addSection(...args)
        },
      }
    },
  }
})

const heroConfig: SectionConfig = {
  handle: 'hero',
  label: 'Hero Section',
  category: 'content',
  fields: [{ handle: 'heading', label: 'Heading', type: 'text' }],
}

const buttonConfig: SectionConfig = {
  handle: 'button',
  label: 'Button',
  category: 'interactive',
  fields: [{ handle: 'text', label: 'Button Text', type: 'text' }],
}

// A section type that only a registered list carries (no YAML field lists it).
const registeredConfig: SectionConfig = {
  handle: '__probe_wrapper__',
  label: 'Probe wrapper',
  category: '__internal__',
  fields: [{ handle: 'reference', label: 'Reference', type: 'text' }],
}

function ProbeTab({ onSelect }: SelectorTabProps) {
  return (
    <button type="button" onClick={() => onSelect(registeredConfig, { reference: 'ref-1' })}>
      pick-registered
    </button>
  )
}

function Wrapper({ children, initialSections = [] }: { children: React.ReactNode; initialSections?: Section[] }) {
  return (
    <ConfigProvider config={configOf([heroConfig, buttonConfig])}>
      <EditorStateProvider initialValues={valuesOf(initialSections)}>
        <ValidationProvider debounceMs={0}>{children}</ValidationProvider>
      </EditorStateProvider>
    </ConfigProvider>
  )
}

function SectionHandles() {
  const { values } = useEditorState()
  return <div data-testid="section-handles">{(sectionsOf(values) ?? []).map((s) => s.handle).join(',')}</div>
}

function SectionValues() {
  const { values } = useEditorState()
  return <div data-testid="section-values">{JSON.stringify((sectionsOf(values) ?? []).map((s) => s.values))}</div>
}

/**
 * Without syntheticConfig, addSectionRecipe looks the handle up in the YAML
 * config and throws "Section config not found" (the psl-1-1 defect). The throw
 * surfaces from the click's event handler as an uncaught window error.
 */
async function expectAddToThrow(click: () => Promise<void>) {
  const errors: string[] = []
  const onError = (event: ErrorEvent) => {
    errors.push(String(event.error?.message ?? event.message))
    event.preventDefault()
  }
  const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
  window.addEventListener('error', onError)
  try {
    await click().catch((err: Error) => errors.push(err.message))
  } finally {
    window.removeEventListener('error', onError)
    consoleError.mockRestore()
  }
  expect(errors.join('\n')).toContain('Section config not found for handle: __probe_wrapper__')
}

const twoHeroes: Section[] = [
  { id: 'existing-1', handle: 'hero', values: {} },
  { id: 'existing-2', handle: 'hero', values: {} },
]

beforeEach(() => {
  addSectionSpy.mockClear()
  registerSectionList('__probe', [registeredConfig])
  registerSelectorTab({ id: 'probe', label: 'Probe Tab', isVisible: () => true, Component: ProbeTab })
})

afterEach(() => {
  resetSectionListsForTests()
  resetSelectorTabsForTests()
})

describe('AddComponentButton.handleSelect — isRegisteredSectionConfig', () => {
  it('passes a config from a registered list to addSection as syntheticConfig', async () => {
    const user = userEvent.setup()
    render(
      <Wrapper>
        <SectionHandles />
        <SectionValues />
        <AddComponentButton availableSections={[heroConfig, buttonConfig]} path={['content']} />
      </Wrapper>,
    )

    await user.click(screen.getByRole('button', { name: 'Add a section' }))
    await user.click(screen.getByRole('tab', { name: 'Probe Tab' }))
    await user.click(await screen.findByText('pick-registered'))

    expect(addSectionSpy).toHaveBeenCalledTimes(1)
    expect(addSectionSpy).toHaveBeenCalledWith(['content'], '__probe_wrapper__', undefined, { reference: 'ref-1' }, registeredConfig)
    expect(screen.getByTestId('section-handles')).toHaveTextContent('__probe_wrapper__')
    expect(screen.getByTestId('section-values')).toHaveTextContent('[{"reference":"ref-1"}]')
  })

  it('does not pass a YAML-derived config as syntheticConfig', async () => {
    const user = userEvent.setup()
    render(
      <Wrapper>
        <SectionHandles />
        <AddComponentButton availableSections={[heroConfig, buttonConfig]} path={['content']} />
      </Wrapper>,
    )

    await user.click(screen.getByRole('button', { name: 'Add a section' }))
    await user.click(screen.getByRole('button', { name: 'Add Button section' }))

    expect(addSectionSpy).toHaveBeenCalledTimes(1)
    expect(addSectionSpy).toHaveBeenCalledWith(['content'], 'button', undefined, undefined, undefined)
    expect(screen.getByTestId('section-handles')).toHaveTextContent('button')
  })

  it('decides by the registry, not by availableSections: an unregistered config is not passed as syntheticConfig', async () => {
    resetSectionListsForTests() // the tab still offers registeredConfig, but no list carries it now
    const user = userEvent.setup()
    render(
      <Wrapper>
        <AddComponentButton availableSections={[heroConfig, buttonConfig]} path={['content']} />
      </Wrapper>,
    )

    await user.click(screen.getByRole('button', { name: 'Add a section' }))
    await user.click(screen.getByRole('tab', { name: 'Probe Tab' }))
    const pick = await screen.findByText('pick-registered')
    await expectAddToThrow(() => user.click(pick))

    expect(addSectionSpy).toHaveBeenCalledWith(['content'], '__probe_wrapper__', undefined, { reference: 'ref-1' }, undefined)
  })
})

describe('InsertionPoint.handleSelect — isRegisteredSectionConfig', () => {
  it('inserts a config from a registered list between two sections, passing it as syntheticConfig', async () => {
    const user = userEvent.setup()
    render(
      <Wrapper initialSections={twoHeroes}>
        <SectionHandles />
        <InsertionPoint availableSections={[heroConfig, buttonConfig]} path={['content']} insertAtIndex={1} />
      </Wrapper>,
    )

    await user.click(screen.getByRole('button', { name: 'Insert section at position 2' }))
    await user.click(screen.getByRole('tab', { name: 'Probe Tab' }))
    await user.click(await screen.findByText('pick-registered'))

    expect(addSectionSpy).toHaveBeenCalledTimes(1)
    expect(addSectionSpy).toHaveBeenCalledWith(['content'], '__probe_wrapper__', 0, { reference: 'ref-1' }, registeredConfig)
    expect(screen.getByTestId('section-handles')).toHaveTextContent('hero,__probe_wrapper__,hero')
  })

  it('does not pass a YAML-derived config as syntheticConfig', async () => {
    const user = userEvent.setup()
    render(
      <Wrapper initialSections={twoHeroes}>
        <SectionHandles />
        <InsertionPoint availableSections={[heroConfig, buttonConfig]} path={['content']} insertAtIndex={1} />
      </Wrapper>,
    )

    await user.click(screen.getByRole('button', { name: 'Insert section at position 2' }))
    await user.click(screen.getByRole('button', { name: 'Add Button section' }))

    expect(addSectionSpy).toHaveBeenCalledTimes(1)
    expect(addSectionSpy).toHaveBeenCalledWith(['content'], 'button', 0, undefined, undefined)
    expect(screen.getByTestId('section-handles')).toHaveTextContent('hero,button,hero')
  })

  it('decides by the registry, not by availableSections: an unregistered config is not passed as syntheticConfig', async () => {
    resetSectionListsForTests()
    const user = userEvent.setup()
    render(
      <Wrapper initialSections={twoHeroes}>
        <InsertionPoint availableSections={[heroConfig, buttonConfig]} path={['content']} insertAtIndex={1} />
      </Wrapper>,
    )

    await user.click(screen.getByRole('button', { name: 'Insert section at position 2' }))
    await user.click(screen.getByRole('tab', { name: 'Probe Tab' }))
    const pick = await screen.findByText('pick-registered')
    await expectAddToThrow(() => user.click(pick))

    expect(addSectionSpy).toHaveBeenCalledWith(['content'], '__probe_wrapper__', 0, { reference: 'ref-1' }, undefined)
  })
})
