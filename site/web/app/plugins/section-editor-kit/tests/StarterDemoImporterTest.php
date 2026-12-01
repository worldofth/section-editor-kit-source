<?php

declare(strict_types=1);

namespace SEKEditor\Tests;

use SEKEditor\ConfigLoader;
use SEKEditor\DemoDescriptor;
use SEKEditor\DemoImporter;
use SEKEditor\Tests\Support\AssertsImageObject;

/**
 * Starter descriptor coverage for DemoImporter, and the cross-demo isolation
 * guarantee: the showcase and the starter are scoped by marker value, so
 * importing or removing one never touches the other's entities or a user's
 * own content. The showcase path itself is covered unchanged by
 * DemoImporterTest / DemoImporterClassicThemeTest.
 */
class StarterDemoImporterTest extends \WP_UnitTestCase
{
    use AssertsImageObject;

    private const MARKER = '_sekeditor_demo_content';

    private DemoImporter $importer;
    private DemoDescriptor $starter;
    private string $emptyThemeDir;

    public function setUp(): void
    {
        parent::setUp();

        // The injected (theme) loader points at an empty dir: no .sek.yml, so
        // a starter import that remaps correctly proves it uses the bundled loader.
        $this->emptyThemeDir = sys_get_temp_dir() . '/sek-empty-theme-' . uniqid('', true);
        mkdir($this->emptyThemeDir);

        $this->importer = new DemoImporter(new ConfigLoader($this->emptyThemeDir));
        $this->starter = DemoDescriptor::starter();
    }

    public function tearDown(): void
    {
        // remove() unlinks real sideloaded files (independent of the DB rollback).
        $this->importer->remove($this->starter);
        $this->importer->remove(DemoDescriptor::showcase());

        foreach ([DemoDescriptor::showcase(), $this->starter] as $d) {
            $pageId = (int) get_option($d->pageIdOption, 0);
            if ($pageId > 0 && get_post($pageId)) {
                wp_delete_post($pageId, true);
            }
            delete_option($d->versionOption);
            delete_option($d->pageIdOption);
        }

        if (is_dir($this->emptyThemeDir)) {
            rmdir($this->emptyThemeDir);
        }

        parent::tearDown();
    }

    private function showcaseImporter(): DemoImporter
    {
        // Showcase remaps against the real starterkit theme (read-only).
        return new DemoImporter(new ConfigLoader(dirname(__DIR__, 3) . '/themes/starterkit'));
    }

    /** @return int[] */
    private function markedIds(string $postType, string $value): array
    {
        return (new \WP_Query([
            'post_type' => $postType,
            'post_status' => 'any',
            'meta_key' => self::MARKER,
            'meta_value' => $value,
            'posts_per_page' => -1,
            'fields' => 'ids',
            'no_found_rows' => true,
        ]))->posts;
    }

    public function test_starter_import_creates_page_and_hero_only(): void
    {
        $tagsBefore = count(get_terms(['taxonomy' => 'post_tag', 'hide_empty' => false]));
        $usersBefore = count(get_users(['fields' => 'ID']));
        $postsBefore = count(get_posts(['post_type' => 'post', 'post_status' => 'any', 'numberposts' => -1, 'fields' => 'ids']));
        $menusBefore = count(wp_get_nav_menus());

        $result = $this->importer->import($this->starter);

        $this->assertFalse($result['already_imported']);
        $types = array_count_values(array_column($result['created'], 'type'));
        $this->assertSame(['attachment' => 1], $types);

        $page = get_post($result['page_id']);
        $this->assertSame('page', $page->post_type);
        $this->assertSame('sek-starter-demo', $page->post_name);
        $this->assertSame('sek-starter-template.php', get_post_meta($page->ID, '_wp_page_template', true));
        $this->assertSame('starter', get_post_meta($page->ID, self::MARKER, true));

        $this->assertSame($tagsBefore, count(get_terms(['taxonomy' => 'post_tag', 'hide_empty' => false])));
        $this->assertSame($usersBefore, count(get_users(['fields' => 'ID'])));
        $this->assertSame($postsBefore, count(get_posts(['post_type' => 'post', 'post_status' => 'any', 'numberposts' => -1, 'fields' => 'ids'])));
        $this->assertSame($menusBefore, count(wp_get_nav_menus()));

        $this->assertTrue($this->importer->isImported($this->starter));
        $this->assertFalse($this->importer->isImported());
    }

    public function test_starter_import_remaps_hero_token_against_bundled_loader(): void
    {
        $result = $this->importer->import($this->starter);

        $data = json_decode((string) get_post_meta($result['page_id'], '_sekeditor_data', true), true);
        $this->assertIsArray($data);
        $this->assertArrayHasKey('content', $data);

        $attachmentId = $result['created'][0]['id'];
        $hero = null;
        foreach ($data['content'] as $instance) {
            if ($instance['handle'] === 'sek-hero') {
                $hero = $instance;
            }
        }
        $this->assertNotNull($hero);
        $this->assertImageObject($attachmentId, $hero['values']['backdropImage']);
        $this->assertSame('Fieldwork studio hero backdrop', $hero['values']['backdropImage']['alt']);
        $this->assertStringNotContainsString('@@', (string) wp_json_encode($data));
    }

    public function test_starter_remove_deletes_page_attachment_and_options(): void
    {
        $result = $this->importer->import($this->starter);
        $attachmentId = $result['created'][0]['id'];

        $removed = $this->importer->remove($this->starter);

        $this->assertSame([$result['page_id']], $removed['pages']);
        $this->assertSame([$attachmentId], $removed['attachments']);
        $this->assertNull(get_post($result['page_id']));
        $this->assertNull(get_post($attachmentId));
        $this->assertFalse(get_option($this->starter->versionOption, false));
        $this->assertFalse(get_option($this->starter->pageIdOption, false));
        $this->assertFalse($this->importer->isImported($this->starter));
    }

    public function test_preexisting_page_with_starter_slug_is_never_adopted_or_deleted(): void
    {
        $userPage = self::factory()->post->create([
            'post_type' => 'page',
            'post_status' => 'publish',
            'post_title' => 'My own page',
            'post_name' => 'sek-starter-demo',
            'post_content' => 'Mine.',
        ]);
        update_post_meta($userPage, 'user_meta', 'keep');

        $result = $this->importer->import($this->starter);
        $this->assertNotSame($userPage, $result['page_id']);
        $this->assertSame('', get_post_meta($userPage, '_sekeditor_data', true));
        $this->assertSame('', get_post_meta($userPage, self::MARKER, true));

        $this->importer->remove($this->starter);

        $survivor = get_post($userPage);
        $this->assertNotNull($survivor);
        $this->assertSame('Mine.', $survivor->post_content);
        $this->assertSame('keep', get_post_meta($userPage, 'user_meta', true));
        $this->assertSame('', get_post_meta($userPage, '_sekeditor_data', true));
    }

    public function test_cross_demo_isolation_removing_starter_keeps_showcase(): void
    {
        $showcase = $this->showcaseImporter();
        $showcaseResult = $showcase->import();
        $starterResult = $this->importer->import($this->starter);

        $this->assertCount(12, $this->markedIds('attachment', '1'));
        $this->assertCount(1, $this->markedIds('attachment', 'starter'));

        $this->importer->remove($this->starter);

        $this->assertNotNull(get_post($showcaseResult['page_id']));
        $this->assertNotSame('', get_post_meta($showcaseResult['page_id'], '_sekeditor_data', true));
        $this->assertSame('1', get_post_meta($showcaseResult['page_id'], self::MARKER, true));
        $this->assertCount(12, $this->markedIds('attachment', '1'));
        $this->assertCount(3, $this->markedIds('post', '1'));
        $this->assertCount(3, get_terms(['taxonomy' => 'post_tag', 'hide_empty' => false, 'meta_key' => self::MARKER, 'meta_value' => '1']));
        $this->assertCount(1, get_users(['meta_key' => self::MARKER, 'meta_value' => '1', 'fields' => 'ID']));
        $this->assertCount(1, get_terms(['taxonomy' => 'nav_menu', 'hide_empty' => false, 'meta_key' => self::MARKER, 'meta_value' => '1']));
        $this->assertCount(0, $this->markedIds('attachment', 'starter'));
        $this->assertNull(get_post($starterResult['page_id']));

        // Then removing the showcase leaves nothing marked, for either demo.
        $showcase->remove();
        foreach (['1', 'starter'] as $value) {
            $this->assertSame([], $this->markedIds('attachment', $value));
            $this->assertSame([], $this->markedIds('post', $value));
            $this->assertSame([], $this->markedIds('page', $value));
        }
        // The showcase page is kept, with its _sekeditor_data and marker stripped.
        $this->assertNotNull(get_post($showcaseResult['page_id']));
        $this->assertSame('', get_post_meta($showcaseResult['page_id'], '_sekeditor_data', true));
        $this->assertSame('', get_post_meta($showcaseResult['page_id'], self::MARKER, true));
    }

    public function test_cross_demo_isolation_removing_showcase_keeps_starter(): void
    {
        $showcase = $this->showcaseImporter();
        $showcase->import();
        $starterResult = $this->importer->import($this->starter);
        $heroId = $starterResult['created'][0]['id'];

        $showcase->remove();

        $this->assertNotNull(get_post($starterResult['page_id']));
        $this->assertNotSame('', get_post_meta($starterResult['page_id'], '_sekeditor_data', true));
        $this->assertNotNull(get_post($heroId));
        $this->assertSame([$starterResult['page_id']], $this->markedIds('page', 'starter'));
        $this->assertSame([$heroId], $this->markedIds('attachment', 'starter'));
        $this->assertTrue($this->importer->isImported($this->starter));
    }

    public function test_second_starter_import_does_not_duplicate(): void
    {
        $first = $this->importer->import($this->starter);
        $second = $this->importer->import($this->starter);

        $this->assertTrue($second['already_imported']);
        $this->assertSame($first['page_id'], $second['page_id']);
        $this->assertCount(1, $this->markedIds('page', 'starter'));
        $this->assertCount(1, $this->markedIds('attachment', 'starter'));

        // Even after the options are lost, a re-run reuses the marked page and hero.
        delete_option($this->starter->versionOption);
        delete_option($this->starter->pageIdOption);
        $third = $this->importer->import($this->starter);
        $this->assertSame($first['page_id'], $third['page_id']);
        $this->assertCount(1, $this->markedIds('page', 'starter'));
        $this->assertCount(1, $this->markedIds('attachment', 'starter'));
    }

    public function test_remove_after_partial_import_cleans_marked_page_and_attachment(): void
    {
        $unmarked = self::factory()->post->create([
            'post_type' => 'page',
            'post_status' => 'publish',
            'post_name' => 'sek-starter-demo',
        ]);

        // Same as the starter but with a fixture that does not exist: the page
        // and hero are created and marked, then loadFixtureRecord() throws
        // before the options are written.
        $partial = new DemoDescriptor(
            id: 'starter-partial',
            fixturePath: SEKEDITOR_PLUGIN_DIR . 'demo-content/fixtures/does-not-exist.json',
            pageSlug: $this->starter->pageSlug,
            pageTitle: $this->starter->pageTitle,
            imageTokens: $this->starter->imageTokens,
            entityGroups: $this->starter->entityGroups,
            pageTemplate: $this->starter->pageTemplate,
            deletePageOnRemove: true,
            adoptExistingPage: false,
            configDir: $this->starter->configDir,
            configFile: $this->starter->configFile,
            markerValue: $this->starter->markerValue,
            versionOption: $this->starter->versionOption,
            pageIdOption: $this->starter->pageIdOption,
        );

        try {
            $this->importer->import($partial);
            $this->fail('Expected the missing fixture to throw.');
        } catch (\RuntimeException $e) {
            $this->assertStringContainsString('fixture file missing', $e->getMessage());
        }

        $this->assertSame(0, $this->importer->pageId($this->starter));
        $this->assertCount(1, $this->markedIds('page', 'starter'));
        $this->assertCount(1, $this->markedIds('attachment', 'starter'));

        $removed = $this->importer->remove($this->starter);

        $this->assertCount(1, $removed['pages']);
        $this->assertCount(1, $removed['attachments']);
        $this->assertSame([], $this->markedIds('page', 'starter'));
        $this->assertSame([], $this->markedIds('attachment', 'starter'));
        $this->assertNotNull(get_post($unmarked));
    }

    public function test_page_id_tracks_starter_and_leaves_showcase_alone(): void
    {
        $this->assertSame(0, $this->importer->pageId($this->starter));

        $showcase = $this->showcaseImporter();
        $showcaseResult = $showcase->import();
        $starterResult = $this->importer->import($this->starter);

        $this->assertSame($starterResult['page_id'], $this->importer->pageId($this->starter));
        $this->assertSame($showcaseResult['page_id'], $this->importer->pageId());

        $this->importer->remove($this->starter);

        $this->assertSame(0, $this->importer->pageId($this->starter));
        $this->assertSame($showcaseResult['page_id'], $this->importer->pageId());
    }
}
