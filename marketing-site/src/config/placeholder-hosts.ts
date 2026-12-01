/**
 * The single placeholder literal for this site's own canonical URL, defined
 * ONCE and shared between the two surfaces that need it:
 *
 *   - astro.config.mjs's `site` (read in Node/build context via `process.env`)
 *   - src/config/urls.ts's `siteUrl` (read in Astro/Vite context via
 *     `import.meta.env`)
 *
 * The two contexts differ in HOW they read the `SITE_URL` env override, but the
 * fallback literal is one concept and must not drift between them. Extracting it
 * here removes the duplicated string literal (review finding L1).
 *
 * Deliberately uses the `.invalid` TLD (RFC 2606) so an un-swapped default is
 * obviously wrong rather than silently pointing at a real-looking URL. Plain
 * typed module with no framework or env-reading imports, so it stays importable
 * from BOTH the Node-loaded Astro config and Vite-compiled `.astro`/`.ts`
 * modules without dragging `import.meta.env` into the Node config context.
 */
export const PLACEHOLDER_SITE_URL = 'https://example.invalid';
