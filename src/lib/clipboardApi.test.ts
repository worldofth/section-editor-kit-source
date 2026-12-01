import { describe, it, expect, vi } from 'vitest'
import { copy, list, remove } from './clipboardApi'
import type { ClipboardEntry } from '@/types/clipboard'

describe('clipboardApi.copy', () => {
  it('calls apiFetch with the correct options shape', async () => {
    const fakeEntry: ClipboardEntry = {
      id: 1,
      user_id: 2,
      section_handle: 'hero',
      section_data: { heading: 'Hello' },
      created_at: '2026-05-01 12:00:00',
    }
    const apiFetch = vi.fn().mockResolvedValue(fakeEntry)

    await copy(apiFetch, 'hero', { heading: 'Hello' })

    expect(apiFetch).toHaveBeenCalledWith({
      path: '/sekeditor/v1/clipboard',
      method: 'POST',
      data: {
        section_handle: 'hero',
        section_data: { heading: 'Hello' },
      },
    })
  })

  it('returns the fetched ClipboardEntry on success', async () => {
    const fakeEntry: ClipboardEntry = {
      id: 42,
      user_id: 7,
      section_handle: 'cta',
      section_data: { title: 'Buy now' },
      created_at: '2026-05-01 13:00:00',
    }
    const apiFetch = vi.fn().mockResolvedValue(fakeEntry)

    const result = await copy(apiFetch, 'cta', { title: 'Buy now' })

    expect(result).toEqual(fakeEntry)
  })

  it('rejects with the same error when apiFetch rejects', async () => {
    const error = new Error('Network failure')
    const apiFetch = vi.fn().mockRejectedValue(error)

    await expect(copy(apiFetch, 'hero', {})).rejects.toThrow('Network failure')
  })
})

describe('clipboardApi.list', () => {
  it('calls apiFetch with the correct options shape', async () => {
    const fakeEntries: ClipboardEntry[] = [
      {
        id: 1,
        user_id: 2,
        section_handle: 'hero',
        section_data: { heading: 'Hello' },
        created_at: '2026-05-01 12:00:00',
      },
    ]
    const apiFetch = vi.fn().mockResolvedValue(fakeEntries)

    await list(apiFetch)

    expect(apiFetch).toHaveBeenCalledWith({
      path: '/sekeditor/v1/clipboard',
      method: 'GET',
    })
  })

  it('returns the typed ClipboardEntry array on success', async () => {
    const fakeEntries: ClipboardEntry[] = [
      {
        id: 10,
        user_id: 3,
        section_handle: 'cta',
        section_data: { title: 'Buy now' },
        created_at: '2026-05-01 13:00:00',
      },
      {
        id: 11,
        user_id: 3,
        section_handle: 'hero',
        section_data: { heading: 'Welcome' },
        created_at: '2026-05-01 14:00:00',
      },
    ]
    const apiFetch = vi.fn().mockResolvedValue(fakeEntries)

    const result = await list(apiFetch)

    expect(result).toEqual(fakeEntries)
  })

  it('rejects with the same error when apiFetch rejects', async () => {
    const error = new Error('Network failure')
    const apiFetch = vi.fn().mockRejectedValue(error)

    await expect(list(apiFetch)).rejects.toThrow('Network failure')
  })
})

describe('clipboardApi.remove', () => {
  it('calls apiFetch with the correct options shape', async () => {
    const apiFetch = vi.fn().mockResolvedValue(undefined)

    await remove(apiFetch, 42)

    expect(apiFetch).toHaveBeenCalledWith({
      path: '/sekeditor/v1/clipboard/42',
      method: 'DELETE',
    })
  })

  it('resolves to undefined on success', async () => {
    const apiFetch = vi.fn().mockResolvedValue(undefined)

    const result = await remove(apiFetch, 7)

    expect(result).toBeUndefined()
  })

  it('rejects with the same error when apiFetch rejects', async () => {
    const error = new Error('Not found')
    const apiFetch = vi.fn().mockRejectedValue(error)

    await expect(remove(apiFetch, 99)).rejects.toThrow('Not found')
  })
})
