import type { PluginOption, UserConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { featureFlagsPlugin } from './feature-flags'

/**
 * Vite settings every product build shares: free's vite.config.ts uses this,
 * and so does any config that builds on free's source. It names no product
 * tree, entry or output directory; each config adds its own.
 */
export function sharedViteConfig(command: 'build' | 'serve'): UserConfig {
  const plugins: PluginOption[] = [
    react(),
    tailwindcss(),
    ...(command === 'build' ? [featureFlagsPlugin()] : []),
  ]
  return {
    base: './',
    // Builds read no .env* file (plugin-directory-submission pds-998-1): a
    // gitignored .env is a build input no release-input snapshot can see, and a
    // VITE_* value in it would ship in the public ZIP. Dev and Vitest (serve)
    // keep the default. VITE_* process environment variables still reach a
    // build; scripts/package-free.mjs refuses to package while any is set.
    envDir: command === 'build' ? false : undefined,
    plugins,
    define: FEATURE_FLAG_DEFAULTS,
    server: {
      watch: {
        // Exclude WordPress/PHP site directory — contains a self-referencing
        // symlink (site/web/wp/wp → site/web/wp) that causes ELOOP crashes.
        ignored: ['**/site/**'],
      },
    },
  }
}

/**
 * Feature flag defaults — all enabled for dev and test. During builds, the
 * feature-flags plugin overrides these from the build profile. Every constant
 * here is also declared in vite-plugins/feature-flags.d.ts (lesson
 * feature-flag-constants-live-in-two-places).
 */
const FEATURE_FLAG_DEFAULTS: Record<string, string> = {
  __FEATURE_GROUP_CORE_FIELDS__: 'true',
  __FEATURE_GROUP_COMPOUND_FIELDS_FREE__: 'true',
  __FEATURE_GROUP_COMPOUND_FIELDS_PREMIUM__: 'true',
  __FEATURE_GROUP_WORDPRESS_MEDIA__: 'true',
  __FEATURE_GROUP_WORDPRESS_RELATIONAL__: 'true',
  __FEATURE_GROUP_WORDPRESS_CONTENT__: 'true',
  __FEATURE_GROUP_GOOGLE_MAPS__: 'true',
  __FEATURE_GROUP_LAYOUT_FIELDS__: 'true',
  __FEATURE_GROUP_ADVANCED_UI__: 'true',
  __FEATURE_GROUP_WORDPRESS_SHORTCODES__: 'true',
  __FEATURE_FIELD_COLOR__: 'true',
  __FEATURE_FIELD_CALENDAR__: 'true',
  __FEATURE_FIELD_DATETIME__: 'true',
  __FEATURE_FIELD_DATE_RANGE__: 'true',
  __FEATURE_FIELD_BLOCK_PADDING__: 'true',
  __FEATURE_FIELD_LINK__: 'true',
  __FEATURE_FIELD_ADDRESS__: 'true',
  __FEATURE_FIELD_MAP__: 'true',
  __FEATURE_FIELD_LOCATION__: 'true',
  __FEATURE_FIELD_IMAGE__: 'true',
  __FEATURE_FIELD_FILE__: 'true',
  __FEATURE_FIELD_GALLERY__: 'true',
  __FEATURE_FIELD_POST_OBJECT__: 'true',
  __FEATURE_FIELD_TAXONOMY__: 'true',
  __FEATURE_FIELD_USER__: 'true',
  __FEATURE_FIELD_MENU__: 'true',
  __FEATURE_FIELD_WYSIWYG__: 'true',
  __FEATURE_FIELD_OEMBED__: 'true',
  __FEATURE_FIELD_REPEATER__: 'true',
  __FEATURE_FIELD_ICON__: 'true',
  __FEATURE_FIELD_SHORTCODE__: 'true',
  __FEATURE_LIVE_PREVIEW__: 'false',
}

/** Splits React and Radix into their own chunks, so every entry shares one React. */
export function manualChunks(id: string): string | undefined {
  if (id.includes('node_modules')) {
    if (id.includes('/react/') || id.includes('/react-dom/') || id.includes('/scheduler/')) {
      return 'vendor-react'
    }
    if (id.includes('/@radix-ui/')) {
      return 'vendor-radix'
    }
  }
  return undefined
}

/** Vitest settings every product's test config shares (paths resolve from the repo root). */
export const sharedTestConfig = {
  globals: true,
  environment: 'jsdom',
  setupFiles: './src/test/setup.ts',
}
