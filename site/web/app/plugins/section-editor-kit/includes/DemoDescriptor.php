<?php

declare(strict_types=1);

namespace SEKEditor;

if (! defined('ABSPATH')) {
    exit;
}

/**
 * Immutable description of one demo the `DemoImporter` can seed.
 *
 * Two demos exist: the "Fieldwork" starterkit showcase and the first-run
 * starter. Each is one descriptor, built only by the named factories below
 * (the constructor stays public so a test can build a custom descriptor).
 * The `markerValue` scopes every entity a demo creates, so importing,
 * re-importing or removing one demo never touches the other's entities or a
 * user's own content.
 */
final class DemoDescriptor
{
    /**
     * @param string[] $imageTokens   Tokens (e.g. `@@att:hero`) of the bundled images to import.
     * @param string[] $entityGroups  Relational groups to import: any of `terms`, `users`, `posts`, `menu`.
     * @param ?string  $pageTemplate  Theme-relative page template filename, or null.
     * @param ?string  $configDir     Directory of a bundled config tree; null uses the importer's injected theme loader.
     * @param ?string  $configFile    Config root filename inside `$configDir`; null uses the loader default.
     */
    public function __construct(
        public readonly string $id,
        public readonly string $fixturePath,
        public readonly string $pageSlug,
        public readonly string $pageTitle,
        public readonly array $imageTokens,
        public readonly array $entityGroups,
        public readonly ?string $pageTemplate,
        public readonly bool $deletePageOnRemove,
        public readonly bool $adoptExistingPage,
        public readonly ?string $configDir,
        public readonly ?string $configFile,
        public readonly string $markerValue,
        public readonly string $versionOption,
        public readonly string $pageIdOption,
    ) {
    }

    /**
     * The "Fieldwork" showcase: every image and relational group, remapped
     * against the active theme's config, an existing page with the slug is
     * adopted and survives removal (only its seeded meta is stripped). Its
     * marker value `'1'` is what every pre-existing install already carries.
     */
    public static function showcase(): self
    {
        return new self(
            id: 'showcase',
            fixturePath: SEKEDITOR_PLUGIN_DIR . 'demo-content/fixtures/starterkit-showcase.json',
            pageSlug: 'starterkit-showcase',
            pageTitle: 'Fieldwork',
            imageTokens: [
                '@@att:hero',
                '@@att:gallery-01',
                '@@att:gallery-02',
                '@@att:gallery-03',
                '@@att:gallery-04',
                '@@att:gallery-05',
                '@@att:gallery-06',
                '@@att:showreel-poster',
                '@@att:testimonial-priya',
                '@@att:team-sam',
                '@@att:team-marco',
                '@@att:team-jen',
            ],
            entityGroups: ['terms', 'users', 'posts', 'menu'],
            pageTemplate: null,
            deletePageOnRemove: false,
            adoptExistingPage: true,
            configDir: null,
            configFile: null,
            markerValue: '1',
            versionOption: 'sekeditor_demo_content_version',
            pageIdOption: 'sekeditor_demo_content_page_id',
        );
    }

    /**
     * The first-run starter: one hero image and a page, nothing relational.
     * Tokens remap against the bundled `starter/sek.yml` tree (the theme files
     * the installer just wrote are not visible to the bootstrap loader yet),
     * the page uses the installed `sek-starter-template.php`, is never adopted
     * from an existing page, and is deleted outright on removal.
     */
    public static function starter(): self
    {
        return new self(
            id: 'starter',
            fixturePath: SEKEDITOR_PLUGIN_DIR . 'demo-content/fixtures/starter-demo.json',
            pageSlug: 'sek-starter-demo',
            pageTitle: 'SEK starter',
            imageTokens: ['@@att:hero'],
            entityGroups: [],
            pageTemplate: 'sek-starter-template.php',
            deletePageOnRemove: true,
            adoptExistingPage: false,
            configDir: SEKEDITOR_PLUGIN_DIR . 'starter',
            configFile: 'sek.yml',
            markerValue: 'starter',
            versionOption: 'sekeditor_starter_demo_version',
            pageIdOption: 'sekeditor_starter_demo_page_id',
        );
    }
}
