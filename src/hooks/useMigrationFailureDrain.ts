import { useEffect } from 'react'
import { toast } from 'sonner'
import { drainFailures } from '@/lib/migrations/failures'
import type { MigrationFailure } from '@/lib/migrations/failures'
import {
  REASON_TARGET_MISSING,
  REASON_TARGET_IS_ARRAY,
} from '@/lib/migrations/failures'
import { editorStrings } from '@/strings/editor'

function formatFailure(failure: MigrationFailure): string {
  // When sectionPath is non-empty, include the section handle (first element)
  // in the message so operators can identify which section instance failed.
  // sectionPath shape (from recursive walker): [sectionHandle, sectionId].
  // sectionPath shape (from top-level call): [] (no section context).
  const sectionContext =
    failure.sectionPath.length > 0
      ? ` in section \`${String(failure.sectionPath[0])}\``
      : ''

  if (failure.reason === REASON_TARGET_MISSING && 'to' in failure.rule) {
    return editorStrings.migrationFailedTargetMissing(sectionContext, failure.rule.to)
  }
  if (failure.reason === REASON_TARGET_IS_ARRAY && 'to' in failure.rule) {
    return editorStrings.migrationFailedTargetIsArray(sectionContext, failure.rule.to)
  }
  // REASON_SOURCE_MISSING is reserved for future runner versions; the v1
  // runner does not emit this reason. Defensive fall-through for forward
  // compat (mirrors the PHP-side REASON_SOURCE_MISSING constant declared in
  // site/web/app/plugins/section-editor-kit-pro/includes/Migrations/Runner.php).
  return editorStrings.migrationFailedGeneric(sectionContext, failure.rule.from, failure.reason)
}

export function useMigrationFailureDrain() {
  useEffect(() => {
    // mountedRef as a plain object (not useRef) so StrictMode's unmount+remount
    // re-initialises the flag on each effect run — see strict-mode-mounted-ref lesson.
    const mountedRef = { current: true }
    const failures = drainFailures()
    for (const failure of failures) {
      if (mountedRef.current) {
        toast.error(formatFailure(failure))
      }
    }
    return () => {
      mountedRef.current = false
    }
  }, [])
}
