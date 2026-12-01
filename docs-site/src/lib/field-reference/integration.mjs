// Thin Astro integration that (re)emits the field-type reference fragments.
//
// Hooks `astro:config:setup`, confirmed against the installed astro@7 source
// (docs-site/node_modules/astro/dist/types/public/integrations.d.ts): it is the
// earliest hook and runs on every command (`dev` | `build` | `preview` |
// `sync`), so the fragments are regenerated before the content build reads their
// imports on BOTH `astro dev` and `astro build`. All real work lives in the pure
// module (generate.mjs); this integration only resolves the schema, calls the
// pure functions, writes the fragments, and adds the schema as a watch file so
// `astro dev` re-emits when the committed schema changes.
import { OUT_DIR, SCHEMA_PATH, generateFromSchema, writeFragments } from './generate.mjs';

export default function fieldReferenceIntegration() {
  return {
    name: 'sek-field-reference',
    hooks: {
      'astro:config:setup': ({ logger, addWatchFile }) => {
        const fragments = generateFromSchema();
        const count = writeFragments(OUT_DIR, fragments);
        addWatchFile(SCHEMA_PATH);
        logger.info(`emitted ${count} field-type fragment(s) from the committed schema`);
      },
    },
  };
}
