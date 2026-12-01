<?php
/**
 * The showcase page template. WP-native template-hierarchy resolution
 * (locate_template(['page.php', 'singular.php', 'index.php'])) picks this
 * file for `page` post-type full-page preview and live renders alike.
 *
 * Classic full-page render does NOT view()->share() the section data the way
 * the Blade branch does — there is no share-equivalent for raw
 * load_template(). This template fetches its own data via
 * sekeditor()->getData(get_the_ID()), which transparently reads whichever
 * SectionRenderer::setOverride() value the preview lifecycle set (or falls
 * through to the stored _sekeditor_data post meta on a live, non-preview render).
 */

get_header();
?>

<main id="main" class="main">
<?php
while (have_posts()) :
    the_post();

    if (! function_exists('sekeditor')) {
        // Plugin missing: show the message instead of calling sekeditor() (a fatal).
        echo starterkit_classic_plugin_missing_markup();
        continue;
    }

    $sek = sekeditor()->getData(get_the_ID());
    $contentTab = $sek['page_tabs']['content_tab'] ?? [];
    $sections = is_array($contentTab['content'] ?? null) ? $contentTab['content'] : [];

    // Render the (possibly empty) sections wrapper during preview even with
    // zero sections, so an empty-but-clean preview render is what a reviewer
    // sees rather than a the_content() fallback swallowing the override.
    if (! empty($sections) || \SEKEditor\SectionRenderer::isPreviewContext()) {
        echo starterkit_render_sections($sections);
    } else {
        the_content();
    }
endwhile;
?>
</main>

<?php get_footer(); ?>
