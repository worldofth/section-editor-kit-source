<?php

/**
 * Configuration overrides for WP_ENV === 'development'
 */

use Roots\WPConfig\Config;

use function Env\env;

Config::define('SAVEQUERIES', true);
Config::define('WP_DEBUG', true);
// E2E-conditional inline error display.  Interactive dev sessions keep the
// historical default (display=true) so authors see PHP errors immediately;
// the E2E suite (signalled by SEK_E2E_FIXTURES=1, propagated through the
// PHP-FPM pool conf — see automated-e2e-tests Phase 6 review-fix M2 / lesson
// docker-runner-env-var-propagation-is-three-layers) suppresses inline output
// because Playwright's getPageError() crashes when twentytwentyfive emits
// theme-deprecation warnings into the response body.  Errors continue to land
// in debug.log per WP_DEBUG_LOG regardless of the display toggle.
Config::define('WP_DEBUG_DISPLAY', getenv('SEK_E2E_FIXTURES') === '1' ? false : true);
Config::define('WP_DEBUG_LOG', env('WP_DEBUG_LOG') ?? true);
Config::define('WP_DISABLE_FATAL_ERROR_HANDLER', true);
Config::define('SCRIPT_DEBUG', true);
Config::define('DISALLOW_INDEXING', true);
Config::define('WP_DEFAULT_THEME', 'sage');

// Match the WP_DEBUG_DISPLAY toggle for ini-level display: suppress in E2E
// context, allow inline rendering in interactive dev sessions.
ini_set('display_errors', getenv('SEK_E2E_FIXTURES') === '1' ? '0' : '1');

// Enable plugin and theme updates and installation from the admin
Config::define('DISALLOW_FILE_MODS', false);
