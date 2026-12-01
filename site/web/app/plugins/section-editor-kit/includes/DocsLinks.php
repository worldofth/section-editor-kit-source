<?php

namespace SEKEditor;

use SEKEditor\Core\Support\ArrayRegistry;

if (! defined('ABSPATH')) {
    exit;
}

/**
 * Registry of docs-site path strings. The single source of truth for which
 * docs page a given surface links to. Path strings only (no domain) — callers
 * build the absolute URL through sekeditor_docs_url(). Resolved through the shared
 * ArrayRegistry strict getter: DocsLinks::get('key') for a constant slug, or
 * DocsLinks::get('key', ...args) for a computed entry.
 *
 * Every slug returned below was verified against the live Starlight
 * `sidebar` in docs-site/astro.config.mjs at authoring time (ipd-1-1). If
 * that sidebar has since changed, the live file wins — re-verify before
 * trusting an entry's value, and correct it in place if it drifted.
 */
class DocsLinks
{
    use ArrayRegistry;

    /**
     * The 15 registry entries: 14 constant slugs plus one computed closure
     * (fieldTypeAnchor). Built fresh on every call — see ArrayRegistry's
     * entries() contract.
     *
     * @return array<string, string|\Closure>
     */
    protected static function entries(): array
    {
        return [
            // ---------------------------------------------------------------
            // Defining Sections · For developers
            // ---------------------------------------------------------------
            'sekYml' => 'defining-sections/sek-yml',
            'configEditor' => 'defining-sections/config-editor',
            'configAndYaml' => 'defining-sections/config-and-yaml',
            'fieldTypes' => 'defining-sections/field-types',
            /** Premium: authoring guide for the global-section field type. */
            'globalSectionsAuthoring' => 'defining-sections/global-sections-authoring',

            // ---------------------------------------------------------------
            // Reference
            // ---------------------------------------------------------------
            'fieldTypesCatalogue' => 'reference/field-types-catalogue',
            'configuration' => 'reference/configuration',

            // ---------------------------------------------------------------
            // Editing · For content editors
            // ---------------------------------------------------------------
            'editingValues' => 'editing/editing-values',
            'historyAndClipboard' => 'editing/history-and-clipboard',
            'livePreview' => 'editing/live-preview',
            'lostValues' => 'editing/lost-values',
            'composingPages' => 'editing/composing-pages',

            // ---------------------------------------------------------------
            // Schema Evolution
            // ---------------------------------------------------------------
            /** Premium: bulk config-migration admin tool. */
            'massMigration' => 'schema-evolution/mass-migration',

            // ---------------------------------------------------------------
            // Core Concepts
            // ---------------------------------------------------------------
            /** Premium: global (cross-post-reusable) sections. */
            'globalSections' => 'core-concepts/global-sections',

            // ---------------------------------------------------------------
            // Schema-stable per-field-type anchors
            // ---------------------------------------------------------------
            /**
             * Anchor into the field-types catalogue for one specific field
             * type. Verified against the BUILT catalogue page (ipd-1-1): each
             * field type's `_generated/*.mdx` partial
             * (docs-site/src/lib/field-reference/generate.mjs) emits a
             * literal `### \`{type}\`` heading, and Starlight's heading-slug
             * pipeline assigns that heading the id `{type}` verbatim
             * (confirmed via `npm run build` in docs-site and grepping the
             * emitted dist/reference/field-types-catalogue/index.html for
             * `id="map"`/`id="post-object"`/etc. — all 43 field types from
             * section.schema.json produced a matching id). The scheme is
             * schema-stable: $type is expected to be a `type.const` value
             * from SectionConfigField.
             *
             * @param string $type A field-type discriminator, e.g. 'map', 'post-object'.
             * @return string A path with a `#{type}` fragment anchor on the catalogue page.
             */
            'fieldTypeAnchor' => fn (string $type): string => 'reference/field-types-catalogue/#' . $type,
        ];
    }
}
