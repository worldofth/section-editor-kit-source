<?php
/**
 * The envelope's closing half. Loaded by get_footer() from page.php/index.php.
 *
 * The literal `</body>` string below is load-bearing: the plugin's preview
 * injectors anchor on str_replace('</body>', ..., $html) to insert the
 * unmigrated-section warning and the live-reload preview script. Without it
 * (or without wp_footer() actually running), both injectors silently no-op —
 * no warning, no live-reload, no error raised. Do not reformat this closing
 * tag onto a templating shorthand that could produce anything other than the
 * exact literal string `</body>`.
 */
?>
  <footer class="site-footer px-6 py-8 text-[length:var(--sek-font-size-sm)] opacity-70">
    <p>&copy; <?php echo esc_html(gmdate('Y')); ?> <?php bloginfo('name'); ?></p>
  </footer>
</div>

<?php do_action('get_footer'); ?>
<?php wp_footer(); ?>
</body>
</html>
