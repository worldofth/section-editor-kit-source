# Generator Result — ipd-1-1 (Doc-Link Substrate)

## What was implemented

Built the reusable doc-link substrate for the SEK plugin pair: a base-URL constant, a URL-joining helper mirroring `sek_text()`'s `function_exists` + in-body-`apply_filters` shape, a static `\SEK\DocsLinks` path-string registry, and the premium version-gate bump that turns the existing cross-plugin `version_compare` guard into the existence guard for `sek_docs_url()`. All four pieces are PHP-only; no `.ts`/`.tsx`, `dist/`, `build-profiles/`, or `vite.config.ts` file was touched (confirmed empty `git diff --stat -- '**/dist'`).

The `fieldTypeAnchor()` anchor scheme was verified against a live `docs-site` build rather than left as a provisional TODO — see Deviations.

## Files changed

- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/section-editor-kit.php` — bumped `SEK_VERSION` from `'1.0.0'` to `'1.1.0'`; added `define('SEK_DOCS_BASE_URL', 'http://localhost:4321/');` immediately after, with an inline comment noting the trailing slash is load-bearing and the placeholder URL is deliberate.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/helpers.php` — appended `sek_docs_url(string $path): string`, wrapped in `function_exists('sek_docs_url')`, joining `SEK_DOCS_BASE_URL` with `ltrim($path, '/')` and running the result through the `sek_docs_url` filter. Byte-for-byte the shape given in the prompt.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/includes/DocsLinks.php` (new) — `\SEK\DocsLinks` static registry, one `public static function` per docs target (14 methods) plus `fieldTypeAnchor(string $type): string`. See method/slug table below.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/section-editor-kit-pro.php` — `SEK_PRO_REQUIRES_SEK_VERSION` bumped `'1.0.0'` → `'1.1.0'`; plugin-header lines `SEK requires at least:` and `SEK tested up to:` bumped `1.0.0` → `1.1.0`. `SEK_PRO_VERSION` (the premium plugin's own version) and the duplicated `version_compare` predicate at priority 10/20 are untouched.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit/tests/DocsLinksTest.php` (new) — `SEK\Tests\DocsLinksTest extends \WP_UnitTestCase`. 19 test methods: 3 for `sek_docs_url()` (join, leading-slash trim, filter override), 14 for the `DocsLinks` registry (one assertion per method), 1 for `fieldTypeAnchor('map')`, 1 for `SEK_VERSION === '1.1.0'`.
- `/data/projects/wp-component-editor/site/web/app/plugins/section-editor-kit-pro/tests/VersionGateTest.php` (new) — `SEKPro\Tests\VersionGateTest extends \WP_UnitTestCase`. 2 test methods asserting `SEK_VERSION === '1.1.0'` and `SEK_PRO_REQUIRES_SEK_VERSION === '1.1.0'`. Placed in the premium suite rather than guarded with `defined()` in the free suite — see Deviations for why.

## DocsLinks method set

| Method | Returns |
|---|---|
| `sekYml()` | `defining-sections/sek-yml` |
| `configEditor()` | `defining-sections/config-editor` |
| `configAndYaml()` | `defining-sections/config-and-yaml` |
| `fieldTypes()` | `defining-sections/field-types` |
| `globalSectionsAuthoring()` | `defining-sections/global-sections-authoring` |
| `fieldTypesCatalogue()` | `reference/field-types-catalogue` |
| `configuration()` | `reference/configuration` |
| `editingValues()` | `editing/editing-values` |
| `historyAndClipboard()` | `editing/history-and-clipboard` |
| `livePreview()` | `editing/live-preview` |
| `lostValues()` | `editing/lost-values` |
| `composingPages()` | `editing/composing-pages` |
| `massMigration()` | `schema-evolution/mass-migration` |
| `globalSections()` | `core-concepts/global-sections` |
| `fieldTypeAnchor($type)` | `reference/field-types-catalogue/#{$type}` |

Every slug (all 14, plus the 13 given in the prompt) was re-verified against the live `docs-site/astro.config.mjs` Starlight `sidebar` array at authoring time — every one matched exactly, no drift from the prompt's frozen list. I did not add any method beyond the prescribed set; the sidebar has additional slugs (`getting-started/*`, `core-concepts/sections-and-fields`, `defining-sections/render-pipeline`, `schema-evolution/migration-rules`, `reference/cli`, `reference/sek-yml`, `changelog`, etc.) that no named content-phase target in this prompt calls for, so per the registry's stated design ("holds every target the plugin *links to*", not every docs page that exists) I left them out rather than pre-populating unused methods (`premature-abstraction`-adjacent judgement call).

## Deviations

**`fieldTypeAnchor` anchor scheme — VERIFIED, not left provisional.** The prompt flagged `#{type}` as "likely" provisional and asked me to verify against the built catalogue or the `_generated/*.mdx` partials before finalising. I did both:

1. Read `docs-site/src/lib/field-reference/generate.mjs` (the schema→MDX generator) and confirmed every field-type fragment (`docs-site/src/lib/field-reference/_generated/{type}.mdx`) emits a literal `### \`{type}\`` H3 heading — e.g. `_generated/map.mdx` line 5 is `### \`map\``, `_generated/post-object.mdx` line 5 is `### \`post-object\``.
2. Ran `cd docs-site && npm run build` (a real Astro/Starlight build, not a WebFetch summary) and grepped the emitted `dist/reference/field-types-catalogue/index.html` for heading ids. All 43 field types from `section.schema.json`'s `SectionConfigField.oneOf` produced an exact-match `id="{type}"` on their `<h3>` — confirmed spot checks (`id="map"`, `id="post-object"`, `id="auto-uuid"`, `id="date-range"`, `id="text"`) plus a full enumeration of all 43 `<h3 id="...">` values against the schema's type list.

So `DocsLinks::fieldTypeAnchor('map')` returning `reference/field-types-catalogue/#map` resolves to a real, currently-built anchor — not a provisional placeholder pending the docs-voice rewrite. I kept the doc comment on `fieldTypeAnchor()` citing this evidence (file + build command) so a future reader doesn't have to re-derive it, and noted in the comment that `$type` is expected to be a `type.const` value from the schema (schema-stable, per the prompt's framing). I removed the `dist/` folder this build produced from `docs-site/` afterward (it's `.gitignore`'d — `docs-site/.gitignore:2:dist/` — so it never touched git state; `git status --porcelain` was clean of it throughout).

This is a stronger disposition than either branch the prompt anticipated ("keep the scheme, note evidence" vs. "keep the scheme, record as an open deviation") — the review trigger named in the prompt ("re-verify every registry slug against `astro.config.mjs` after the docs-voice rewrite") still applies going forward since the rewrite could change either the slug or the heading-generation pipeline, but as of this task there is no open provisional TODO to carry forward.

**`SEK_PRO_REQUIRES_SEK_VERSION` test placement.** The prompt offered two options for handling the constant's conditional-definition: assert it "where the premium suite runs" or guard with `defined()`. I read `tests/bootstrap.php` and the Makefile `test` target and found that `make test` runs `vendor/bin/phpunit` from the free plugin's directory twice: once with no test-directory argument (discovers only free plugin's own `tests/`, premium NOT loaded — `WP_TESTS_LOAD_SEK_PRO` unset) and once with `WP_TESTS_LOAD_SEK_PRO=1 vendor/bin/phpunit --bootstrap tests/bootstrap.php ../section-editor-kit-pro/tests` (discovers only the premium plugin's `tests/`, premium loaded). A file living in the free plugin's `tests/` directory is never invoked during the second (premium-loaded) pass, so a `defined()`-guarded assertion there would always skip rather than ever actually assert `true`. I therefore placed the assertion in a new `SEKPro\Tests\VersionGateTest` inside the premium plugin's own `tests/` directory, which only runs during the premium-loaded pass — so it always executes and always asserts a concrete value, never skips. `make test` confirmed both suites green with this placement (see Verification below).

**Docker environment provisioning.** Neither `sek_premium_*` Docker containers nor a running `sek_free_*` stack existed at task start (`docker ps -a` showed only stopped `sek_free_*` containers; no premium containers at all). Ran `make up SITE=free` and `make up SITE=premium` to provision both before `make test` (which targets `SITE ?= premium` by default and requires the shared bind-mounted plugin tree). Stopped both (`make down SITE=free`, `make down SITE=premium`) after the run completed. This is environment setup, not a source-code deviation — noting it because a future session re-running `make test` will hit the same "service not running" error if the stacks aren't already up.

No other deviations. The four edits match the prompt's prescribed shape exactly (constant name, helper body, class shape, version-bump targets).

## Verification

- `make test` (both suites, via the canonical `SITE ?= premium` default): **free-plugin suite — 569 tests, 1805 assertions, OK (1 pre-existing skip, unrelated to this task)**; **premium-plugin suite — 262 tests, 1349 assertions, OK**. Both green, no `WP_TESTS_LOAD_SEK_PRO`-gated fatal for the newly-defined `SEK_DOCS_BASE_URL`/`sek_docs_url`/`DocsLinks`/`SEK_PRO_REQUIRES_SEK_VERSION` surface.
- `git diff --stat -- '**/dist'` — empty. No compiled asset touched.
- `git status --porcelain` after cleanup — only the 6 files listed above (3 modified, 3 new); no stray build output, no docker-compose state files.

## Lessons applied

- **`wp-cross-plugin-hook-contract`** — changed only the `SEK_PRO_REQUIRES_SEK_VERSION` constant value in `section-editor-kit-pro.php`; the duplicated `version_compare` predicate at priority 10 (autoload-safety) and priority 20 (user-visible deactivation) is byte-identical to before the edit, still carrying its "duplicate-by-design" comment block. No new premium guard code was written — the version bump alone is what makes the existing guard the existence check for `sek_docs_url()`.
- **`verify-framework-specifics-against-installed-source`** — did not trust the prompt's frozen slug list or a WebFetch summary of Starlight's docs. Read `astro.config.mjs` live and confirmed every slug byte-for-byte; for the `fieldTypeAnchor` anchor scheme specifically, ran a real `npm run build` in `docs-site` and grepped the emitted HTML rather than reasoning from the MDX source alone (rehype-slug's exact id-generation behaviour — does inline-code markup in a heading affect the slug? — is exactly the kind of framework-specific fact this lesson says not to guess; the build settled it empirically: no, the ids matched the bare type string).
- **`spec-assumption-verification`** (two-level sub-pattern) — verified the slug set and anchor scheme at authoring time (this session) AND the `DocsLinks.php` class docblock embeds a runtime re-verification instruction ("If that sidebar has since changed, the live file wins — re-verify before trusting a method's return value") so a future agent consuming this registry re-checks live source rather than trusting this handoff's snapshot.
- **`premium-suite-default-test`** — ran `make test` unconditionally against both suites (not gated behind an opt-in flag); confirmed both green.
- **`test-failures-never-out-of-scope`** — n/a as a corrective action (both suites were green on first `make test` run with the new tests included), but the discipline shaped the `VersionGateTest` placement decision above: I did not accept a `defined()`-guard shape that would have made the assertion silently skip forever, because a permanently-skipped assertion is a green test that proves nothing — functionally the same failure mode this lesson guards against.
- **`agent-git-discipline`** — no `git commit` run. Working tree left with the 6 changed/new files staged-unstaged for the orchestrator to commit.
