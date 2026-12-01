import { describe, it, expect, vi, afterEach } from 'vitest'
import { render } from '@testing-library/react'
import { SaveValidator } from './SaveValidator'
import { ConfigProvider } from '@/contexts/ConfigContext'
import { EditorStateProvider } from '@/contexts/EditorStateContext'
import type { Field } from '@/types/index'
import { SECTION_CONFIG_EDITOR_FIELDS } from '@/test/testUtils'

/**
 * Mounts SaveValidator inside a form that holds the editor root, as the
 * config editor page does, and submits that form.
 */
function submitWith(content: unknown[]): { prevented: boolean; alert: ReturnType<typeof vi.spyOn> } {
  const alert = vi.spyOn(window, 'alert').mockImplementation(() => {})
  const form = document.createElement('form')
  const root = document.createElement('div')
  root.className = 'sek-editor__root'
  form.appendChild(root)
  document.body.appendChild(form)

  render(
    <ConfigProvider config={{ fields: SECTION_CONFIG_EDITOR_FIELDS }}>
      <EditorStateProvider initialValues={{ label: 'S', handle: 's', content: content as unknown as Field }}>
        <SaveValidator />
      </EditorStateProvider>
    </ConfigProvider>,
    { container: root },
  )

  const event = new Event('submit', { cancelable: true })
  form.dispatchEvent(event)
  return { prevented: event.defaultPrevented, alert }
}

afterEach(() => {
  vi.restoreAllMocks()
  document.body.innerHTML = ''
})

describe('SaveValidator', () => {
  it('lets a config save when it holds a field whose type has no editor form (a lost-value stub) (pds-4.5-3)', () => {
    // A form-less field (auto-uuid, migration-path, section-picker) reaches
    // the editor as a stub with no `values`; its label and handle are in its
    // lostValues. Before pds-4.5-3 the validator read only `values` and
    // blocked every save of such a config.
    const { prevented, alert } = submitWith([
      { id: 'heading', handle: 'text', values: { label: 'Heading', handle: 'heading' } },
      { id: 'uid', handle: 'auto-uuid', lostValues: { label: 'Uid', handle: 'uid' } },
    ])

    expect(prevented).toBe(false)
    expect(alert).not.toHaveBeenCalled()
  })

  it('still blocks the save when a field, a stub included, has no handle', () => {
    const { prevented, alert } = submitWith([
      { id: 'heading', handle: 'text', values: { label: 'Heading', handle: '' } },
      { id: 'uid', handle: 'auto-uuid', lostValues: { label: 'Uid' } },
    ])

    expect(prevented).toBe(true)
    expect(alert).toHaveBeenCalledWith(expect.stringContaining('Field #1: Handle is required'))
    expect(alert).toHaveBeenCalledWith(expect.stringContaining('Field #2: Handle is required'))
  })
})
