<?php

declare(strict_types=1);

namespace SEKEditor\Tests;

use SEKEditor\ConfigLoader;
use SEKEditor\DemoImporter;
use SEKEditor\Tests\Support\AssertsImageObject;

/**
 * Confirms the importer is genuinely theme-agnostic (spec requirement, and the
 * skt-7-1 task prompt's own framing: "the same seeder works whichever theme is
 * active"): pointing the SAME DemoImporter class at the starterkit-classic
 * theme's ConfigLoader resolves the SAME field types for the SAME handles
 * (confirmed structurally identical to the Sage starterkit theme except for
 * description-only YAML text), so the token remap produces the same shapes
 * without any classic-specific branching in DemoImporter itself.
 *
 * This is a lighter companion to DemoImporterTest.php (which covers every
 * token type + idempotency + removal against the Sage starterkit theme) — it
 * re-checks only the cross-theme-sensitive surface: that remap still resolves
 * every discriminator (sections/children/tabs/repeater) and every relational
 * field correctly when driven by the classic theme's config tree instead.
 */
class DemoImporterClassicThemeTest extends \WP_UnitTestCase
{
    use AssertsImageObject;

    private DemoImporter $importer;

    public function setUp(): void
    {
        parent::setUp();

        $themeDir = dirname(__DIR__, 3) . '/themes/starterkit-classic';
        $configLoader = new ConfigLoader($themeDir);
        $this->importer = new DemoImporter($configLoader);
    }

    public function tearDown(): void
    {
        $this->importer->remove();

        $pageId = (int) get_option('sekeditor_demo_content_page_id', 0);
        if ($pageId > 0 && get_post($pageId)) {
            wp_delete_post($pageId, true);
        }
        delete_option('sekeditor_demo_content_version');
        delete_option('sekeditor_demo_content_page_id');

        parent::tearDown();
    }

    public function test_import_against_the_classic_theme_config_remaps_every_discriminator(): void
    {
        $result = $this->importer->import();
        $this->assertFalse($result['already_imported']);

        $raw = get_post_meta($result['page_id'], '_sekeditor_data', true);
        $data = json_decode($raw, true);
        $this->assertIsArray($data);

        $byHandle = [];
        foreach ($data['page_tabs']['content_tab']['content'] as $instance) {
            $byHandle[$instance['handle']] = $instance;
        }

        // image leaves: the editor's {id, url, alt, thumbnail} object, at
        // the top level and inside a nested 'children' instance.
        $attachmentIds = [];
        foreach ($result['created'] as $entity) {
            if ($entity['type'] === 'attachment') {
                $attachmentIds[$entity['file']] = $entity['id'];
            }
        }
        $this->assertImageObject($attachmentIds['hero.jpg'], $byHandle['hero']['values']['backdropImage']);
        $this->assertImageObject($attachmentIds['team-sam.jpg'], $byHandle['team']['values']['members'][0]['values']['headshot']);

        // gallery leaf (array of compound objects)
        $this->assertCount(6, $byHandle['showreel']['values']['gallery']);
        $this->assertArrayHasKey('thumbnail', $byHandle['showreel']['values']['gallery'][0]);

        // nested sections (embeddedCta -> cta), resolved against the
        // classic theme's OWN theme-local cta.yaml (skt-6-5's cross-theme
        // discovery fix), not the Sage theme's.
        $this->assertSame(
            'Start a project with us.',
            $byHandle['callout']['values']['embeddedCta'][0]['values']['heading']
        );

        // tabs nested inside a section's own fields
        $this->assertSame('Process', $byHandle['faq']['values']['detailTabs']['process']['heading']);

        // repeater row carrying a post-object sub-field
        $post = $byHandle['related-articles']['values']['articles'][0]['post'];
        $this->assertIsArray($post);
        $this->assertSame('post', $post['type']);

        // taxonomy / user / menu relational leaves
        $this->assertCount(3, $byHandle['related-articles']['values']['tags']);
        $this->assertSame('Sam Ellery', $byHandle['related-articles']['values']['author']['name']);
        $this->assertSame('more-reading', $byHandle['related-articles']['values']['readingMenu']['slug']);
    }
}
