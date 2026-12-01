import { describe, it, expect, vi, afterEach } from 'vitest'
import { renderHook } from '@testing-library/react'
import { useUndoRedoShortcuts } from '@/hooks/useUndoRedoShortcuts'

function fireKey(key: string, opts: Partial<KeyboardEventInit> = {}) {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    cancelable: true,
    ...opts,
  })
  document.dispatchEvent(event)
  return event
}

describe('useUndoRedoShortcuts', () => {
  let undo: ReturnType<typeof vi.fn<() => void>>
  let redo: ReturnType<typeof vi.fn<() => void>>

  afterEach(() => {
    vi.restoreAllMocks()
  })

  function setup() {
    undo = vi.fn<() => void>()
    redo = vi.fn<() => void>()
    return renderHook(() => useUndoRedoShortcuts(undo, redo))
  }

  it('Ctrl+Z triggers undo', () => {
    setup()
    fireKey('z', { ctrlKey: true })
    expect(undo).toHaveBeenCalledTimes(1)
    expect(redo).not.toHaveBeenCalled()
  })

  it('Ctrl+Shift+Z triggers redo', () => {
    setup()
    fireKey('z', { ctrlKey: true, shiftKey: true })
    expect(redo).toHaveBeenCalledTimes(1)
    expect(undo).not.toHaveBeenCalled()
  })

  it('Ctrl+Y triggers redo (Windows convention)', () => {
    setup()
    fireKey('y', { ctrlKey: true })
    expect(redo).toHaveBeenCalledTimes(1)
    expect(undo).not.toHaveBeenCalled()
  })

  it('does not trigger on unrelated keys', () => {
    setup()
    fireKey('a', { ctrlKey: true })
    fireKey('z', {})
    fireKey('y', {})
    expect(undo).not.toHaveBeenCalled()
    expect(redo).not.toHaveBeenCalled()
  })

  it('is a no-op when activeElement is contenteditable', () => {
    setup()
    const div = document.createElement('div')
    div.contentEditable = 'true'
    // jsdom does not implement isContentEditable, so define it manually
    Object.defineProperty(div, 'isContentEditable', { value: true })
    document.body.appendChild(div)

    // jsdom doesn't reliably move activeElement on focus(), so stub it
    vi.spyOn(document, 'activeElement', 'get').mockReturnValue(div)

    fireKey('z', { ctrlKey: true })
    expect(undo).not.toHaveBeenCalled()

    document.body.removeChild(div)
  })

  it('is a no-op when activeElement is a TinyMCE iframe', () => {
    setup()
    const iframe = document.createElement('iframe')
    iframe.id = 'some_field_ifr'
    document.body.appendChild(iframe)

    // jsdom doesn't support iframe.focus() moving activeElement reliably,
    // so we stub document.activeElement
    vi.spyOn(document, 'activeElement', 'get').mockReturnValue(iframe)

    fireKey('z', { ctrlKey: true })
    expect(undo).not.toHaveBeenCalled()

    document.body.removeChild(iframe)
  })

  it('calls preventDefault on handled shortcuts', () => {
    setup()
    const event = fireKey('z', { ctrlKey: true })
    expect(event.defaultPrevented).toBe(true)
  })

  it('does not call preventDefault on non-matching keys', () => {
    setup()
    const event = fireKey('a', { ctrlKey: true })
    expect(event.defaultPrevented).toBe(false)
  })

  it('cleans up listener on unmount', () => {
    const { unmount } = setup()
    unmount()
    fireKey('z', { ctrlKey: true })
    expect(undo).not.toHaveBeenCalled()
  })
})
