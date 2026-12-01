<?php
/**
 * The envelope's opening half. Loaded by get_header() from page.php/index.php.
 * The full-page preview buffer captures the FULL output of whichever
 * page/index/single template WordPress resolves, including anything that
 * template pulls in via get_header()/get_footer() — so the literal `</body>`
 * and wp_head()/wp_footer() calls only need to exist SOMEWHERE in that
 * combined output, not in page.php itself. See footer.php for the closing
 * half and the literal </body>.
 */
?><!doctype html>
<html <?php language_attributes(); ?>>
<head>
  <meta charset="<?php bloginfo('charset'); ?>">
  <meta name="viewport" content="width=device-width, initial-scale=1">

  <?php
  /* Bitter (display) + Manrope (body) — the pinned starter-kit designs'
     var(--sek-font-family-display / -body) resolve to these families. Same
     Google Fonts URL every playground/src/pages/starterkit/sections/* page
     loads per-page; here it's theme-wide since WP has one shared layout. */
  ?>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <style>@import url('https://fonts.googleapis.com/css2?family=Bitter:ital,wght@0,400;0,500;0,600;0,700;1,500&family=Manrope:wght@400;500;600;700&display=swap');</style>

  <?php do_action('get_header'); ?>
  <?php wp_head(); ?>
</head>

<body <?php body_class(); ?>>
<?php wp_body_open(); ?>

<div id="app">
  <a class="sr-only focus:not-sr-only" href="#main">
    <?php esc_html_e('Skip to content', 'starterkit-classic'); ?>
  </a>

  <header class="site-header flex items-center justify-between px-6 py-4">
    <a class="text-[length:var(--sek-font-size-md)] font-semibold no-underline text-[color:var(--sek-color-on-surface)]" href="<?php echo esc_url(home_url('/')); ?>">
      <?php bloginfo('name'); ?>
    </a>
    <?php if (has_nav_menu('primary_navigation')) : ?>
      <?php
      wp_nav_menu([
          'theme_location' => 'primary_navigation',
          'container'      => false,
          'menu_class'     => 'flex items-center gap-6 text-[length:var(--sek-font-size-sm)]',
      ]);
      ?>
    <?php endif; ?>
  </header>
