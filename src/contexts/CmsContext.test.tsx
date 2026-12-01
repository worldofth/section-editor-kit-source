import { describe, it, expect } from 'vitest'
import { renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import {
  CmsContext,
  useCms,
  useCmsCapabilities,
} from './CmsContext'
import type { CmsContextValue } from './CmsContext'

const NOOP = () => {}

const mockCmsValue: CmsContextValue = {
  apiFetch: () => Promise.resolve(null),
  openMediaPicker: () => Promise.resolve(null),
  editor: {
    initialize: NOOP,
    remove: NOOP,
    getContent: () => '',
  },
  capabilities: {
    upload_files: true,
    edit_theme_options: false,
    list_users: true,
    edit_posts: true,
  },
  available: {
    media: true,
    editor: false,
  },
  postId: 1,
  adminUrl: '/wp-admin/',
  extensions: {},
  googleMapsKey: 'test-google-maps-key',
  googleMapsMapId: 'test-google-maps-map-id',
}

function wrapper({ children }: { children: ReactNode }) {
  return (
    <CmsContext.Provider value={mockCmsValue}>
      {children}
    </CmsContext.Provider>
  )
}

describe('useCms', () => {
  it('throws when used outside a CmsProvider', () => {
    const consoleError = console.error
    console.error = () => {}

    expect(() => {
      renderHook(() => useCms())
    }).toThrow('useCms must be used within a CmsProvider')

    console.error = consoleError
  })

  it('returns the full context value inside a provider', () => {
    const { result } = renderHook(() => useCms(), { wrapper })
    expect(result.current).toBe(mockCmsValue)
  })

  it('exposes apiFetch function', () => {
    const { result } = renderHook(() => useCms(), { wrapper })
    expect(typeof result.current.apiFetch).toBe('function')
  })

  it('exposes openMediaPicker function', () => {
    const { result } = renderHook(() => useCms(), { wrapper })
    expect(typeof result.current.openMediaPicker).toBe('function')
  })

  it('exposes editor with initialize, remove, getContent', () => {
    const { result } = renderHook(() => useCms(), { wrapper })
    expect(typeof result.current.editor.initialize).toBe('function')
    expect(typeof result.current.editor.remove).toBe('function')
    expect(typeof result.current.editor.getContent).toBe('function')
  })

  it('exposes the extensions record', () => {
    const { result } = renderHook(() => useCms(), { wrapper })
    expect(result.current.extensions).toEqual({})
    expect(result.current.extensions).toBe(mockCmsValue.extensions)
  })

  it('exposes available with media and editor booleans', () => {
    const { result } = renderHook(() => useCms(), { wrapper })
    expect(result.current.available.media).toBe(true)
    expect(result.current.available.editor).toBe(false)
  })
})

describe('useCmsCapabilities', () => {
  it('returns the capabilities slice', () => {
    const { result } = renderHook(() => useCmsCapabilities(), { wrapper })
    expect(result.current).toBe(mockCmsValue.capabilities)
    expect(result.current.upload_files).toBe(true)
    expect(result.current.edit_theme_options).toBe(false)
    expect(result.current.list_users).toBe(true)
    expect(result.current.edit_posts).toBe(true)
  })
})
