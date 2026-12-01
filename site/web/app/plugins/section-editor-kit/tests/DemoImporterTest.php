<?php

declare(strict_types=1);

namespace SEKEditor\Tests;

use SEKEditor\ConfigLoader;
use SEKEditor\DemoImporter;
use SEKEditor\Tests\Support\AssertsImageObject;

/**
 * Integration tests for the demo importer against the REAL starterkit theme's
 * config tree (read-only — this test never writes into the theme directory,
 * so it does not run afoul of the fixture-isolation-for-round-trip-tests
 * discipline) and the REAL bundled fixture/images this task ships. This is a
 * deliberate choice: the importer's static JSON fixture
 * (demo-content/fixtures/starterkit-showcase.json) is authored to match the
 * starterkit theme's actual section field types, so testing against the real
 * theme catches drift between the fixture and the theme's YAMLs that a
 * synthetic minimal fixture would not.
 */
class DemoImporterTest extends \WP_UnitTestCase
{
    use AssertsImageObject;

    private DemoImporter $importer;

    public function setUp(): void
    {
        parent::setUp();

        $themeDir = dirname(__DIR__, 3) . '/themes/starterkit';
        $configLoader = new ConfigLoader($themeDir);
        $this->importer = new DemoImporter($configLoader);
    }

    public function tearDown(): void
    {
        // remove() unlinks real sideloaded files on disk (independent of the
        // WP test DB transaction rollback), so this must run even though the
        // DB rows themselves would also be rolled back.
        $this->importer->remove();

        $pageId = (int) get_option('sekeditor_demo_content_page_id', 0);
        if ($pageId > 0 && get_post($pageId)) {
            wp_delete_post($pageId, true);
        }
        delete_option('sekeditor_demo_content_version');
        delete_option('sekeditor_demo_content_page_id');

        parent::tearDown();
    }

    public function test_is_imported_false_initially(): void
    {
        $this->assertFalse($this->importer->isImported());
    }

    public function test_import_creates_showcase_page_and_marks_imported(): void
    {
        $result = $this->importer->import();

        $this->assertFalse($result['already_imported']);
        $this->assertGreaterThan(0, $result['page_id']);

        $page = get_post($result['page_id']);
        $this->assertNotNull($page);
        $this->assertSame('page', $page->post_type);
        $this->assertSame('starterkit-showcase', $page->post_name);

        $this->assertTrue($this->importer->isImported());
    }

    public function test_import_creates_expected_entity_counts(): void
    {
        $result = $this->importer->import();

        $byType = ['term' => 0, 'user' => 0, 'attachment' => 0, 'post' => 0, 'menu' => 0];
        foreach ($result['created'] as $entity) {
            $byType[$entity['type']] = ($byType[$entity['type']] ?? 0) + 1;
        }

        $this->assertSame(3, $byType['term'], 'expects Architecture/Roots/Handover');
        $this->assertSame(1, $byType['user'], 'expects the Sam Ellery demo author');
        $this->assertSame(12, $byType['attachment'], 'expects the full bundled 12-image set');
        $this->assertSame(3, $byType['post'], 'expects the three related-articles posts');
        $this->assertSame(1, $byType['menu'], 'expects the More reading nav menu');
    }

    public function test_import_remaps_every_token_type_in_sekeditor_data(): void
    {
        $result = $this->importer->import();
        $pageId = $result['page_id'];

        $raw = get_post_meta($pageId, '_sekeditor_data', true);
        $this->assertNotSame('', $raw);

        $data = json_decode($raw, true);
        $this->assertIsArray($data);

        $content = $data['page_tabs']['content_tab']['content'];
        $byHandle = [];
        foreach ($content as $instance) {
            $byHandle[$instance['handle']] = $instance;
        }

        // 'image' leaves resolve to the editor's stored image object
        // {id, url, alt, thumbnail}, at the top level (hero, showreel,
        // testimonial) and inside a nested 'children' instance (team-member).
        $attachmentIds = [];
        foreach ($result['created'] as $entity) {
            if ($entity['type'] === 'attachment') {
                $attachmentIds[$entity['file']] = $entity['id'];
            }
        }
        $this->assertImageObject($attachmentIds['hero.jpg'], $byHandle['hero']['values']['backdropImage']);
        $this->assertImageObject($attachmentIds['showreel-poster.jpg'], $byHandle['showreel']['values']['posterImage']);
        $this->assertImageObject($attachmentIds['testimonial-priya.jpg'], $byHandle['testimonial']['values']['portrait']);
        $members = $byHandle['team']['values']['members'];
        $this->assertCount(3, $members);
        foreach (['team-sam.jpg', 'team-marco.jpg', 'team-jen.jpg'] as $i => $file) {
            $this->assertSame('team-member', $members[$i]['handle']);
            $this->assertImageObject($attachmentIds[$file], $members[$i]['values']['headshot']);
        }
        $this->assertSame('Fieldwork studio hero backdrop', $byHandle['hero']['values']['backdropImage']['alt']);

        // 'gallery' leaf: each item expands to the full compound shape.
        $gallery = $byHandle['showreel']['values']['gallery'];
        $this->assertCount(6, $gallery);
        foreach ($gallery as $item) {
            $this->assertIsArray($item);
            $this->assertArrayHasKey('id', $item);
            $this->assertArrayHasKey('url', $item);
            $this->assertArrayHasKey('alt', $item);
            $this->assertArrayHasKey('thumbnail', $item);
            $this->assertNotSame('', $item['url']);
        }
        // deckFile has no bundled asset for this showcase (no PDF in the
        // skt-4-3 image manifest) — it stays null rather than a fabricated
        // attachment; the guarded template branch handles this already.
        $this->assertNull($byHandle['showreel']['values']['deckFile']);

        // 'sections' nested one level deep (embeddedCta inside callout) is
        // reached WITHOUT the top-level content array being hardcoded —
        // this is the recursive-descent lesson's exercised case. Its scalar
        // heading/description leaves are untouched (no tokens there).
        $ctaInstance = $byHandle['callout']['values']['embeddedCta'][0];
        $this->assertSame('cta', $ctaInstance['handle']);
        $this->assertSame('Start a project with us.', $ctaInstance['values']['heading']);

        // 'tabs' nested inside a section instance's own fields (faq.detailTabs)
        // — a second discriminator exercised below the top-level page_tabs.
        $this->assertSame('Process', $byHandle['faq']['values']['detailTabs']['process']['heading']);

        // 'repeater' containing a 'post-object' row field: related-articles.
        $articles = $byHandle['related-articles']['values']['articles'];
        $this->assertCount(3, $articles);
        foreach ($articles as $row) {
            $post = $row['post'];
            $this->assertIsArray($post);
            $this->assertArrayHasKey('id', $post);
            $this->assertArrayHasKey('title', $post);
            $this->assertArrayHasKey('type', $post);
            $this->assertArrayHasKey('url', $post);
            $this->assertSame('post', $post['type']);
        }

        // 'taxonomy' (multiple): tags resolve to compound term objects.
        $tags = $byHandle['related-articles']['values']['tags'];
        $this->assertCount(3, $tags);
        $slugs = array_column($tags, 'slug');
        sort($slugs);
        $this->assertSame(['architecture', 'handover', 'roots'], $slugs);

        // 'user': author resolves to a compound user object.
        $author = $byHandle['related-articles']['values']['author'];
        $this->assertSame('Sam Ellery', $author['name']);
        $this->assertArrayHasKey('avatar', $author);

        // 'menu': readingMenu resolves to a compound menu object.
        $menu = $byHandle['related-articles']['values']['readingMenu'];
        $this->assertSame('more-reading', $menu['slug']);
        $this->assertSame([], $menu['locations']);
    }

    public function test_import_is_idempotent_on_second_call(): void
    {
        $first = $this->importer->import();
        $this->assertFalse($first['already_imported']);

        $countsBefore = $this->countMarkedEntities();

        $second = $this->importer->import();
        $this->assertTrue($second['already_imported']);
        $this->assertSame($first['page_id'], $second['page_id']);
        $this->assertSame([], $second['created']);

        $countsAfter = $this->countMarkedEntities();
        $this->assertSame($countsBefore, $countsAfter, 'a re-run must not duplicate any seeded entity');
    }

    public function test_resolve_showcase_page_reuses_an_existing_page_with_the_same_slug(): void
    {
        $preExistingId = self::factory()->post->create([
            'post_type' => 'page',
            'post_status' => 'publish',
            'post_title' => 'Fieldwork',
            'post_name' => 'starterkit-showcase',
        ]);

        $result = $this->importer->import();

        $this->assertSame($preExistingId, $result['page_id']);
        $this->assertCount(1, get_posts(['post_type' => 'page', 'name' => 'starterkit-showcase', 'post_status' => 'any', 'numberposts' => -1]));
    }

    public function test_remove_deletes_marked_entities_clears_data_but_keeps_the_page(): void
    {
        $imported = $this->importer->import();
        $pageId = $imported['page_id'];

        $removed = $this->importer->remove();

        $this->assertCount(12, $removed['attachments']);
        $this->assertCount(3, $removed['posts']);
        $this->assertCount(3, $removed['terms']);
        $this->assertCount(1, $removed['menus']);
        $this->assertCount(1, $removed['users']);

        foreach (array_merge($removed['attachments'], $removed['posts']) as $id) {
            $this->assertNull(get_post($id));
        }

        // The page itself is preserved, only its seeded _sekeditor_data is cleared.
        $this->assertNotNull(get_post($pageId));
        $this->assertSame('', get_post_meta($pageId, '_sekeditor_data', true));

        // A "removed" showcase page no longer carries the demo-content marker
        // (skt-7-review L2): the page is kept but is no longer marked.
        $this->assertSame('', get_post_meta($pageId, '_sekeditor_demo_content', true));

        $this->assertFalse($this->importer->isImported());
    }

    public function test_image_leaf_resolves_to_the_editor_object_and_unresolved_values_pass_through(): void
    {
        $attachmentId = self::factory()->attachment->create_upload_object(
            dirname(__DIR__) . '/demo-content/images/hero.jpg'
        );
        update_post_meta($attachmentId, '_wp_attachment_image_alt', 'Hero alt');

        $expand = new \ReflectionMethod(DemoImporter::class, 'expandLeafValue');
        $tokenIndex = ['@@att:hero' => $attachmentId, '@@post:hero' => $attachmentId];

        $image = $expand->invoke($this->importer, '@@att:hero', 'image', $tokenIndex);
        $this->assertImageObject($attachmentId, $image);
        $this->assertSame('Hero alt', $image['alt']);

        // An image leaf and a gallery item build the identical object.
        $gallery = $expand->invoke($this->importer, ['@@att:hero'], 'gallery', $tokenIndex);
        $this->assertSame([$image], $gallery);

        // Unresolved values keep today's pass-through: a token this run did
        // not create, a token with the wrong type prefix, a bare id, null.
        $this->assertSame('@@att:missing', $expand->invoke($this->importer, '@@att:missing', 'image', $tokenIndex));
        $this->assertSame('@@post:hero', $expand->invoke($this->importer, '@@post:hero', 'image', $tokenIndex));
        $this->assertSame(42, $expand->invoke($this->importer, 42, 'image', $tokenIndex));
        $this->assertNull($expand->invoke($this->importer, null, 'image', $tokenIndex));

        wp_delete_attachment($attachmentId, true);
    }

    /**
     * @return array{terms:int,users:int,attachments:int,posts:int,menus:int}
     */
    private function countMarkedEntities(): array
    {
        return [
            'terms' => count(get_terms(['taxonomy' => 'post_tag', 'hide_empty' => false, 'meta_key' => '_sekeditor_demo_content'])),
            'users' => count(get_users(['meta_key' => '_sekeditor_demo_content', 'fields' => 'ID'])),
            'attachments' => (int) (new \WP_Query([
                'post_type' => 'attachment',
                'post_status' => 'inherit',
                'meta_key' => '_sekeditor_demo_content',
                'posts_per_page' => -1,
                'fields' => 'ids',
                'no_found_rows' => true,
            ]))->post_count,
            'posts' => (int) (new \WP_Query([
                'post_type' => 'post',
                'post_status' => 'any',
                'meta_key' => '_sekeditor_demo_content',
                'posts_per_page' => -1,
                'fields' => 'ids',
                'no_found_rows' => true,
            ]))->post_count,
            'menus' => count(get_terms(['taxonomy' => 'nav_menu', 'hide_empty' => false, 'meta_key' => '_sekeditor_demo_content'])),
        ];
    }
}
