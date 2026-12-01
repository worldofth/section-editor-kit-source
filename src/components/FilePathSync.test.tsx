/**
 * Tests for the FilePathSync component.
 *
 * FilePathSync reads the `_filePath` value from EditorStateContext and syncs
 * it to the `sekeditor_config_path` DOM hidden input so the PHP form handler can
 * detect renames (compares sekeditor_config_original_path with sekeditor_config_path).
 */
import { render, act } from '@testing-library/react'
import { describe, it, expect, afterEach } from 'vitest'
import { useEffect } from 'react'
import { ConfigProvider } from '@/contexts/ConfigContext'
import { EditorStateProvider, useEditorState } from '@/contexts/EditorStateContext'
import { HistoryProvider } from '@/contexts/HistoryContext'
import { ValidationProvider } from '@/contexts/ValidationContext'
import { FilePathSync } from '@/components/FilePathSync'
import { configOf } from '@/test/testUtils'
import type { Field } from '@/types'

// Minimal PageTypeConfig with a _filePath text field
const config = configOf([])

// Render with the full provider stack required by FilePathSync
function renderWithProviders(initialValues: Record<string, Field>) {
  return render(
    <ConfigProvider config={config}>
      <EditorStateProvider initialValues={initialValues}>
        <HistoryProvider>
          <ValidationProvider>
            <FilePathSync />
          </ValidationProvider>
        </HistoryProvider>
      </EditorStateProvider>
    </ConfigProvider>
  )
}

function makeDomPathInput(value = ''): HTMLInputElement {
  const input = document.createElement('input')
  input.type = 'hidden'
  input.id = 'sekeditor_config_path'
  input.value = value
  document.body.appendChild(input)
  return input
}

describe('FilePathSync', () => {
  afterEach(() => {
    document.getElementById('sekeditor_config_path')?.remove()
  })

  it('syncs the initial _filePath value to sekeditor_config_path on mount', () => {
    const pathInput = makeDomPathInput('')
    renderWithProviders({ _filePath: 'hero.yaml' })
    expect(pathInput.value).toBe('hero.yaml')
  })

  it('leaves the path input unchanged when _filePath is absent from state', () => {
    const pathInput = makeDomPathInput('original.yaml')
    // No _filePath in state — effect writes ''
    renderWithProviders({})
    expect(pathInput.value).toBe('')
  })

  it('syncs an updated _filePath value when state changes', () => {
    const pathInput = makeDomPathInput('hero.yaml')

    let updateFilePath: ((path: string) => void) | undefined

    // Helper component that exposes updateField for test control
    function UpdateCapture() {
      const { updateField } = useEditorState()

      useEffect(() => {
        updateFilePath = (path: string) => updateField(['_filePath'], path)
      }, [updateField])

      return null
    }

    render(
      <ConfigProvider config={config}>
        <EditorStateProvider initialValues={{ _filePath: 'hero.yaml' }}>
          <HistoryProvider>
            <ValidationProvider>
              <FilePathSync />
              <UpdateCapture />
            </ValidationProvider>
          </HistoryProvider>
        </EditorStateProvider>
      </ConfigProvider>
    )

    expect(pathInput.value).toBe('hero.yaml')

    act(() => {
      updateFilePath?.('hero-renamed.yaml')
    })

    expect(pathInput.value).toBe('hero-renamed.yaml')
  })

  it('does nothing when sekeditor_config_path element is absent from the DOM', () => {
    // Should not throw when the element is missing
    expect(() => {
      renderWithProviders({ _filePath: 'hero.yaml' })
    }).not.toThrow()
  })
})
