import { renderHook } from '@testing-library/react'
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { drainFailures, appendFailure } from '@/lib/migrations/failures'
import { useMigrationFailureDrain } from '@/hooks/useMigrationFailureDrain'

// Module-level mock per mock-referential-stability (weight 2): the mock object
// is stable across all tests in this file.
vi.mock('sonner', () => ({ toast: { error: vi.fn() } }))

// Import toast after the vi.mock call so we get the mocked version.
import { toast } from 'sonner'

// Reset the failures buffer and clear mock call history between tests.
beforeEach(() => {
  drainFailures()
  vi.mocked(toast.error).mockClear()
})

describe('useMigrationFailureDrain', () => {
  it('emits no toasts when the buffer is empty', () => {
    renderHook(() => useMigrationFailureDrain())
    expect(toast.error).not.toHaveBeenCalled()
  })

  it('emits one toast.error for a target-missing failure (no section context)', () => {
    appendFailure({
      sectionPath: [],
      rule: { from: 'oldHandle', to: 'newHandle' },
      reason: 'target-missing',
    })
    renderHook(() => useMigrationFailureDrain())
    expect(toast.error).toHaveBeenCalledTimes(1)
    expect(toast.error).toHaveBeenCalledWith(
      "Migration failed: target field `newHandle` isn't in the current config, so the value stays where it was.",
    )
  })

  it('emits one toast.error for a target-missing failure with section context', () => {
    appendFailure({
      sectionPath: ['header-5', 'abc-uuid'],
      rule: { from: 'oldHandle', to: 'newHandle' },
      reason: 'target-missing',
    })
    renderHook(() => useMigrationFailureDrain())
    expect(toast.error).toHaveBeenCalledTimes(1)
    expect(toast.error).toHaveBeenCalledWith(
      "Migration failed in section `header-5`: target field `newHandle` isn't in the current config, so the value stays where it was.",
    )
  })

  it('emits one toast.error for a target-is-array failure', () => {
    appendFailure({
      sectionPath: [],
      rule: { from: 'oldHandle', to: 'content' },
      reason: 'target-is-array',
    })
    renderHook(() => useMigrationFailureDrain())
    expect(toast.error).toHaveBeenCalledTimes(1)
    expect(toast.error).toHaveBeenCalledWith(
      "Migration failed: target field `content` holds a list, so migrations can't write there and the value stays where it was.",
    )
  })

  it('emits one toast.error for a target-is-array failure with section context', () => {
    appendFailure({
      sectionPath: ['my-section', 'def-uuid'],
      rule: { from: 'oldHandle', to: 'content' },
      reason: 'target-is-array',
    })
    renderHook(() => useMigrationFailureDrain())
    expect(toast.error).toHaveBeenCalledTimes(1)
    expect(toast.error).toHaveBeenCalledWith(
      "Migration failed in section `my-section`: target field `content` holds a list, so migrations can't write there and the value stays where it was.",
    )
  })

  it('emits one toast per failure for multiple failures in order', () => {
    appendFailure({
      sectionPath: [],
      rule: { from: 'a', to: 'x' },
      reason: 'target-missing',
    })
    appendFailure({
      sectionPath: [],
      rule: { from: 'b', to: 'y' },
      reason: 'target-missing',
    })
    renderHook(() => useMigrationFailureDrain())
    expect(toast.error).toHaveBeenCalledTimes(2)
    expect(vi.mocked(toast.error).mock.calls[0][0]).toBe(
      "Migration failed: target field `x` isn't in the current config, so the value stays where it was.",
    )
    expect(vi.mocked(toast.error).mock.calls[1][0]).toBe(
      "Migration failed: target field `y` isn't in the current config, so the value stays where it was.",
    )
  })

  it('StrictMode double-mount: total toasts equals failure count, not 2×', () => {
    // drainFailures() is atomic (splice(0)). First mount drains the buffer
    // completely; a second mount (as StrictMode would trigger via unmount+remount)
    // gets an empty buffer and emits zero additional toasts.
    appendFailure({
      sectionPath: [],
      rule: { from: 'a', to: 'x' },
      reason: 'target-missing',
    })
    appendFailure({
      sectionPath: [],
      rule: { from: 'b', to: 'y' },
      reason: 'target-missing',
    })
    // First mount: drains the buffer — two toasts emitted.
    const { unmount: unmount1 } = renderHook(() => useMigrationFailureDrain())
    unmount1()
    expect(toast.error).toHaveBeenCalledTimes(2)

    // Second mount (StrictMode remount): buffer is empty — zero additional toasts.
    const { unmount: unmount2 } = renderHook(() => useMigrationFailureDrain())
    unmount2()
    // Still exactly 2 total: the second mount added none.
    expect(toast.error).toHaveBeenCalledTimes(2)
  })

  it('handles source-missing defensive fall-through without throwing', () => {
    appendFailure({
      sectionPath: [],
      rule: { from: 'gone', delete: true as const },
      reason: 'source-missing',
    })
    renderHook(() => useMigrationFailureDrain())
    expect(toast.error).toHaveBeenCalledTimes(1)
    const message = vi.mocked(toast.error).mock.calls[0][0] as string
    expect(message).toContain('Migration failed:')
    expect(message).toContain('source-missing')
  })
})
