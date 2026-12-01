<?php
/**
 * The main template file — WordPress falls back to this file when no more
 * specific template (page.php, single.php, singular.php) matches. Mirrors
 * the loop shape of page.php/index.php's showcase render, minus the
 * page-specific chrome.
 */

get_header();
?>

<main id="main" class="main px-6 py-12">
<?php if (! have_posts()) : ?>
  <div class="px-6 py-4 text-red-700">
    <?php esc_html_e('Sorry, no results were found.', 'starterkit-classic'); ?>
  </div>

  <?php get_search_form(); ?>
<?php elseif (! function_exists('sekeditor')) : ?>
  <?php
  // Plugin missing: show the message once, above the posts, instead of
  // calling sekeditor() (a fatal). Each post below falls back to its own content.
  echo starterkit_classic_plugin_missing_markup();
  ?>
<?php endif; ?>

<?php while (have_posts()) : the_post(); ?>
  <article <?php post_class('mx-auto max-w-[64rem]'); ?>>
    <h1 class="font-[family-name:var(--sek-font-family-display)] text-[length:var(--sek-font-size-3xl)] font-semibold"><?php the_title(); ?></h1>
    <?php
    if (! function_exists('sekeditor')) {
        // Plugin missing: the message is printed once above the loop, so each
        // post shows its own content rather than a repeat of the message.
        the_content();
    } else {
        $sek = sekeditor()->getData(get_the_ID());
        $contentTab = $sek['page_tabs']['content_tab'] ?? [];
        $sections = is_array($contentTab['content'] ?? null) ? $contentTab['content'] : [];

        if (! empty($sections) || \SEKEditor\SectionRenderer::isPreviewContext()) {
            echo starterkit_render_sections($sections);
        } else {
            the_content();
        }
    }
    ?>
  </article>
<?php endwhile; ?>

<?php the_posts_navigation(); ?>
</main>

<?php get_footer(); ?>
