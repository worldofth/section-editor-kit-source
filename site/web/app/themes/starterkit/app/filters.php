<?php

/**
 * Theme filters.
 */

namespace App;

/**
 * Add "… Continued" to the excerpt.
 *
 * @return string
 */
add_filter('excerpt_more', function () {
    return sprintf(' &hellip; <a href="%s">%s</a>', get_permalink(), __('Continued', 'starterkit'));
});

/**
 * Sage/Acorn theme: render SEK sections through Blade (the plugin default is classic).
 */
add_filter('sekeditor/render_mode', fn () => 'sage');
