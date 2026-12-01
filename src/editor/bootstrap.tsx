import { enablePatches } from 'immer'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from '@/App'
import type { PageTypeConfig, Field } from '@/types/index'
import type { CmsData } from '@/contexts/CmsContext'
import { reconcileValues } from '@/lib/sectionsDataLayer'
import { migrateAfterReconcile } from '@/lib/migrations/runner'
import { migrateFieldsLevel } from '@/lib/migrations/migrateSections'
import type { SectionLists } from '@/lib/sectionLists'
import { getSectionLists } from '@/editor/registries'
import { bootstrapApiFetch } from '@/lib/apiFetchClient'
import { createQueryClient } from '@/lib/queryClient'
import type { QueryClient } from '@tanstack/react-query'

enablePatches()

/**
 * Initialize section editors on all .sek-editor containers.
 *
 * Expected HTML structure:
 * <div class="sek-editor" data-post-type="page" data-field-id="myfield">
 *   <script type="application/json" data-config>{"sections": [...]}</script>
 *   <script type="application/json" data-cms>{"restUrl": "...", "nonce": "...", "capabilities": {...}}</script>
 *   <input name="myfield" type="hidden" value='[...]'>
 *   <div class="sek-editor__root"></div>
 * </div>
 */
// Page-scoped QueryClient created in bootstrap(); shared across every editor
// container so TanStack Query's deduplication and cache work across multiple
// editors on the same page.
let pageQueryClient: QueryClient | null = null

/**
 * Bootstrap the @wordpress/api-fetch middleware chain and construct the page
 * QueryClient. Must run synchronously before any createRoot(...).render(...)
 * call so the first apiFetch() invocation from a useQuery hook finds the
 * middleware chain populated. Do NOT wrap this call in a Promise/async/event
 * handler — registration order is the load-bearing invariant.
 *
 * Nonce + restUrl are read from the first container's data-cms script. All
 * containers share the same WordPress session credentials, so the first
 * container's values are authoritative for the page.
 */
function bootstrap(containers: NodeListOf<HTMLElement>): void {
  const firstCmsScript = containers[0]?.querySelector<HTMLScriptElement>(
    'script[type="application/json"][data-cms]',
  )
  if (firstCmsScript) {
    try {
      const firstCmsData = JSON.parse(firstCmsScript.textContent || '{}') as CmsData
      if (firstCmsData.nonce && firstCmsData.restUrl) {
        bootstrapApiFetch(firstCmsData.nonce, firstCmsData.restUrl)
      }
    } catch {
      console.warn('[SectionEditor] Could not bootstrap apiFetch — data-cms parse failed')
    }
  }
  pageQueryClient = createQueryClient()
}

export function initSectionEditors() {
  const containers = document.querySelectorAll<HTMLElement>('.sek-editor')

  if (containers.length === 0) {
    console.warn('[SectionEditor] No .sek-editor containers found')
    return
  }

  bootstrap(containers)
  const queryClient = pageQueryClient!

  containers.forEach((container, index) => {
    const hiddenInput = container.querySelector<HTMLInputElement>('input[type="hidden"]')
    const rootElement = container.querySelector<HTMLElement>('.sek-editor__root')

    if (!hiddenInput || !rootElement) {
      console.error(`[SectionEditor] Container ${index}: Missing required elements`)
      return
    }

    // All editors (section and content-type) now use the same data-config path.
    const configScript = container.querySelector<HTMLScriptElement>('script[type="application/json"][data-config]')

    if (!configScript) {
      console.error(`[SectionEditor] Container ${index}: Missing required elements`)
      return
    }

    let config: PageTypeConfig
    let parsedValues: Record<string, Field> = {}
    let parsedLostValues: Record<string, Field> = {}

    try {
      config = JSON.parse(configScript.textContent || '{}')
    } catch {
      console.error(`[SectionEditor] Container ${index}: Invalid config JSON`)
      return
    }

    try {
      const parsed = JSON.parse(hiddenInput.value || '{}')
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        // Detect the wrapper shape { $sekWrapper, values, lostValues } vs the
        // legacy flat shape.
        //
        // Primary discriminator: the `$sekWrapper: true` sentinel key. The
        // handle-pattern constraint (`^[a-zA-Z_][a-zA-Z0-9_-]*$`, enforced by
        // ifm-1-1's lint and the schema's `handle` patternProperties) forbids
        // `$` in any user-defined field handle, so a `$`-prefixed sentinel
        // CANNOT collide with a user field — even one whose handle is literally
        // `values` and whose type is compound (tabs/repeater/children).
        //
        // Backward-compat fallback: posts saved before the sentinel landed
        // still parse via the structural discriminator (EXACTLY two top-level
        // keys, both non-null non-array objects, named `values` and `lostValues`).
        // The structural fallback is intentionally narrow — it only catches the
        // exact legacy emit shape; any payload that looks like a user-flat
        // record (extra keys, missing `lostValues`, non-object values) flows
        // to the flat path. The known legacy ambiguity (user defines BOTH
        // `values` and `lostValues` as compound object fields) is only relevant
        // to pre-sentinel saves and is the unavoidable cost of supporting
        // existing posts; once a post is re-saved through HiddenInput.tsx the
        // sentinel takes over.
        const hasSentinel = parsed.$sekWrapper === true
        const topLevelKeys = Object.keys(parsed)
        const isLegacyWrapperShape =
          !hasSentinel &&
          topLevelKeys.length === 2 &&
          topLevelKeys.includes('values') &&
          topLevelKeys.includes('lostValues') &&
          parsed.values !== null &&
          typeof parsed.values === 'object' &&
          !Array.isArray(parsed.values) &&
          parsed.lostValues !== null &&
          typeof parsed.lostValues === 'object' &&
          !Array.isArray(parsed.lostValues)

        if (hasSentinel || isLegacyWrapperShape) {
          parsedValues = parsed.values as Record<string, Field>
          parsedLostValues = parsed.lostValues as Record<string, Field>
        } else {
          parsedValues = parsed as Record<string, Field>
        }
      }
    } catch {
      console.error(`[SectionEditor] Container ${index}: Invalid initial values JSON`)
    }

    const cmsScript = container.querySelector<HTMLScriptElement>('script[type="application/json"][data-cms]')
    if (!cmsScript) {
      console.error(`[SectionEditor] Container ${index}: Missing required data-cms script`)
      return
    }

    let cmsData: CmsData
    try {
      cmsData = JSON.parse(cmsScript.textContent || '{}')
    } catch {
      console.error(`[SectionEditor] Container ${index}: Invalid CMS data JSON`)
      return
    }

    let sectionLists: SectionLists = {}
    const fieldTypesScript = container.querySelector<HTMLScriptElement>('script[type="application/json"][data-field-types]')
    if (fieldTypesScript) {
      try {
        const parsed = JSON.parse(fieldTypesScript.textContent || '{}')
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          sectionLists = parsed as SectionLists
        }
      } catch {
        console.warn(`[SectionEditor] Container ${index}: Invalid field-types JSON`)
      }
    }

    if (import.meta.env.DEV) {
      console.log(`[SectionEditor] Mounting editor ${index}:`, {
        postType: container.dataset.postType,
        fieldId: container.dataset.fieldId,
        fieldCount: config.fields.length,
      })
    }

    // Add the section lists extensions registered (src/editor/registries.ts),
    // so reconcileValues recognises their section instances saved in page data
    // instead of moving them to lost-value stubs. App reads the same registry
    // for its providers, so the pre-mount reconcile and the runtime context
    // see the same lists.
    const allSectionLists = getSectionLists(sectionLists)

    // Reconcile before mount to avoid an extra render cycle -- the initial
    // state passed to EditorStateProvider is already aligned with the config.
    // sectionLists is passed directly (not from context) because reconcileValues
    // runs before React mounts.
    // Both values and lostValues are destructured: lostValues carries any
    // orphaned top-level keys that had no matching fieldConfig handle.
    // parsedLostValues feeds back into reconcileValues so that orphans
    // accumulated across multiple saves are merged with newly-detected ones.
    const { values: initialValues, lostValues: reconciledLostValues } = reconcileValues(
      parsedValues,
      config.fields,
      true,
      allSectionLists,
    )

    // Merge any lostValues that were already persisted in the payload with
    // newly-detected orphans from this reconciliation. Existing persisted
    // orphans take precedence (they may carry richer data than the just-
    // reconciled snapshot) but newly-detected keys are added alongside them.
    // This merged result is then fed into migrateAfterReconcile as the input
    // lostValues; the runner's output replaces it as the final lostValues.
    const mergedLostValues: Record<string, Field> = { ...parsedLostValues, ...reconciledLostValues }

    // Apply any declarative migration rules from config.migrations. Runs
    // synchronously here so the initial state passed to <App> is already
    // post-migration. Failures are buffered in migrations/failures.ts and
    // drained post-mount by useMigrationFailureDrain in AppContent.
    const migrations = config.migrations ?? []
    const { values: topLevelMigratedValues, lostValues: topLevelMigratedLostValues } = migrateAfterReconcile(
      initialValues,
      mergedLostValues,
      config.fields,
      migrations,
    )

    // Walk the reconciled tree and apply each section instance's own migrations
    // (SectionConfig.migrations) at every nesting depth. The top-level call above
    // only covers PostTypeConfig.migrations; section instances may live at arbitrary
    // depth inside tabs / sections / children wrappers and each carries its own
    // migrations array. migrateFieldsLevel mirrors reconcileFields' discriminator-
    // driven descent to reach every section instance regardless of nesting depth.
    const { values: migratedValues, lostValues: migratedLostValues } = migrateFieldsLevel(
      topLevelMigratedValues,
      topLevelMigratedLostValues,
      config.fields,
      allSectionLists,
    )

    createRoot(rootElement).render(
      <StrictMode>
        <App
          config={config}
          initialValues={migratedValues}
          initialLostValues={migratedLostValues}
          hiddenInput={hiddenInput}
          cmsData={cmsData}
          sectionLists={sectionLists}
          queryClient={queryClient}
        />
      </StrictMode>,
    )
  })
}

