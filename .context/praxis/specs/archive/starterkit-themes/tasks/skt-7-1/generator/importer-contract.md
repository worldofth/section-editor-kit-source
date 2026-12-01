# Importer contract surface — the plugin-side facts skt-7-1 codes against

This is the load-bearing, easy-to-get-wrong surface the demo importer must respect. Read it before
writing any remap or write code. Line numbers are advisory (verify at runtime with the Read tool and
structural markers — `handoff-runtime-read`, weight 5); the shapes and rules are authoritative.

Working directory: `/data/projects/wp-component-editor/`. Paths below are relative to it.

## 1. The canonical `_sek_data` write shape — mirror it, do not call `save()`

`site/web/app/plugins/section-editor-kit/includes/PostMeta.php` is the plugin's `_sek_data` owner.
Its methods:

- `register(): void` — registers the `_sek_data` post-meta (`type: string`, `single: true`,
  `show_in_rest: false`).
- `save(int $postId): void` — the **form** save path. It is `$_POST`-coupled end to end: it reads
  `$_POST['sek_data_nonce']` / `$_POST['sek_data']`, verifies the `sek_save_data` nonce, guards
  autosave/revision/capability, JSON-validates, then writes at **line 47**:

  ```php
  update_post_meta($postId, '_sek_data', wp_slash($value));
  ```

- `load(int $postId): string` — returns the raw JSON string (`… ?: '{}'`).

**Resolved open question (spec "What We Don't Know").** The spec asks "whether the plugin exposes a
canonical validated `_sek_data` writer the importer should use rather than raw `update_post_meta`."
The answer is **no**: `PostMeta::save()` cannot be reused programmatically — it reads request
superglobals and returns silently unless a nonce and `$_POST` payload are present. The importer is not
a form submission, so it **mirrors the canonical write line directly** rather than calling `save()`:

```php
update_post_meta($pageId, '_sek_data', wp_slash(wp_json_encode($remappedRecord)));
```

The two load-bearing invariants copied from `PostMeta::save()`: the stored value is a **JSON string**
(not a PHP array), and it is **`wp_slash()`-wrapped** (WordPress un-slashes on the way in, so an
un-slashed write loses backslashes and re-reads malformed — see
`templates/documentation/deviation.md` § "Write-strategy / hook-bypass deviation shapes", shape 2).
Write **once**, after all token remapping is complete — do not write per-entity.

Record the resolution in the handoff (this is the "verify at implementation" item from research §4):
the importer mirrors `PostMeta` line 47; no reusable programmatic writer exists.

## 2. The recursive descent the token remap MUST mirror (weight-5 lesson)

`site/web/app/plugins/section-editor-kit/includes/SectionRenderService.php` walks a page's stored data
via `private function descendFields(array $fields, array $data, string &$accumulator)` (near line 299),
reached from `render(int $postId, array $valuesRecord)` (near line 112). Its visited-set contract —
the shape your remap walker must reproduce:

- Fields are keyed by `$field['type']` and `$field['handle']`.
- `type === 'sections' || type === 'children'`: `$data[$handle]` is an **array of section instances**,
  each `{id, handle, values}`. Each instance is matched to a section config by `handle`; descent
  recurses with that section config's `fields` against the instance's **`values`** as the new data
  context. Orphan instances (no matching config) are silently skipped.
- `type === 'tabs'`: `$data[$handle]` is an associative map, one key per tab handle; descent recurses
  into each tab config's `fields` against `$data[$handle][$tabHandle]`.
- Primitive leaf types (`text`, `image`, `gallery`, `link`, `post-object`, `taxonomy`, `user`, `menu`,
  `map`, …) do **not** recurse. **This is where token remap acts** — image/gallery/relational leaves
  carry the placeholder tokens to rewrite.

**The rule (`section-callsites-must-mirror-reconciliations-recursive-descent`, weight 5).** Section
instances live wherever the page-type config places them — flat `content[]`,
`page_tabs.content_tab.content[]`, or nested inside `children`/`sections`/`tabs` at arbitrary depth.
There is **no enumerable list of "places tokens can live."** Your remap MUST recurse the config/data
tree driven by the same discriminators (`sections` / `children` / `tabs`), acting on token-bearing
leaves at every level — **not** a flat top-level scan, not a find-paths-then-loop walker. A flat
remapper passes on today's fixture and silently drops tokens the moment content nests. `descendFields`
is `private`, so you cannot call it — write your own recursive walker that visits the **same set** of
leaves it would (parity is on the visited set, not the code).

The Fieldwork demo content nests block-12's `embeddedCta` as a `sections` instance array, so a nested
token path (`…embeddedCta[0].values.<field>`) is already exercised by the real content — the recursion
is load-bearing, not hypothetical.

## 3. Placeholder tokens and the demo-images map

The demo images live at `.context/praxis/specs/starterkit-themes/assets/demo-images/` (12 JPEGs +
`manifest.yaml`) — the skt-4-3 deliverable. **Copy them into the importer's own
`demo-content/images/` home** so the seeder is self-contained and shippable, then sideload from that
copy (do not depend on the spec-assets path at runtime — it does not exist in a real install).

`manifest.yaml`'s `role` field encodes the mapping the importer consumes: each image maps to a block +
field handle + the **placeholder attachment id** used in the vocabulary doc's demo `_sek_data`. Read
`manifest.yaml` for the authoritative table; it is the source of truth. Representative rows (verify
against the live manifest — do not hard-code from here):

| file | field | placeholder attachment id |
| --- | --- | --- |
| `hero.jpg` | hero `backdropImage` | 101 |
| `gallery-01..06.jpg` | showreel `gallery` | 201–206 |
| `showreel-poster.jpg` | showreel `posterImage` | 208 |
| `testimonial-priya.jpg` | testimonial `portrait` | 301 |
| `team-{sam,marco,jen}.jpg` | team `members[].headshot` | 401–403 |

Use a **placeholder-token** scheme (research §4) rather than raw ids so the fixtures are human-readable
and diffable: `@@att:<name>`, `@@post:<name>`, `@@term:<name>`, `@@user:<name>`, `@@menu:<name>`. Author
the token fixtures fresh from the vocabulary doc's demo content — there is no existing `@@`-token
fixture in the repo. The image placeholder ids (101, 201…, 301, 401…) map to `@@att:` tokens keyed by
the manifest's filename/role; the relational fields (post-object / taxonomy / user / menu — see the
`related-articles` and `find-us`/`callout` sections of the vocabulary doc) map to
`@@post:` / `@@term:` / `@@user:` / `@@menu:` tokens.

## 4. The canonical demo-content source

`.context/praxis/specs/starterkit-themes/vocabulary/fieldwork-vocabulary.md` is the canonical source of
the twelve sections' fields, stored `_sek_data` shapes, and Fieldwork demo content. Each section has a
"Fieldwork demo content" block giving the exact `_sek_data` values. Two runtime-read notes:

- **Block 12 (callout)** was corrected `cta-1` → `cta` in skt-5-6 iteration 2 (the `embeddedCta`
  instance's `handle` and the vocabulary doc's demo JSON both). Use `handle: 'cta'`. Do not
  reintroduce `cta-1`.
- The page envelope both themes render is `{page_tabs: {content_tab: {content: [{id, handle,
  templatePath, values}]}}}` — the importer's `_sek_data` fixture must reproduce this envelope so the
  showcase page renders through the same render loop the section templates use.

## 5. Media sideload + idempotency (research §4)

- **Sideload**: get each bundled image into the media library via `media_handle_sideload()`. That
  helper wants a `$file_array` whose `tmp_name` is a **local temp file**; `download_url()` is only the
  helper that fetches a **remote URL** into such a temp file. Your images are already local (in
  `demo-content/images/`), so the direct path is copy-the-bundled-file → `wp_tempnam()` →
  `media_handle_sideload()`; `download_url()` is not needed for an on-disk file. (Re-fetching the
  manifest's pinned Picsum `source_url` at import time — `download_url()` + `media_handle_sideload()` —
  is a valid but network-dependent alternative the bundled copy exists to avoid; prefer the local path.)
  Set `_source_url` and a `_sek_demo_content` marker meta on **every** created entity (attachment, post,
  term, user-if-created, menu) so skt-7-2's remove action can find and delete exactly the seeded set.
- **Insert order**: terms → author/user → attachments → posts → menu, building a `token → new ID` map
  as you go, then string-replace / structurally-replace tokens in the `_sek_data` record, then the
  single canonical write from §1.
- **Idempotency**: guard with a version option + the marker meta; look up terms/menus by slug before
  creating so a re-run does not duplicate. (The admin trigger, capability/nonce, and the remove action
  are skt-7-2 — build the service so those hook cleanly onto it, e.g. public `import()` / `remove()` /
  `isImported()` methods, but do not register admin hooks here.)

## 6. Where the service wires in

Services are instantiated at the top of `site/web/app/plugins/section-editor-kit/section-editor-kit.php`
(around lines 25–37) and hooked below (lines 65–82). Follow the codebase convention: a
`\SEK\`-namespaced PascalCase class (`\SEK\DemoImporter`) under `includes/`, **not** a WP-global
`SEK_Demo_Importer` (the `SEK_Demo_Importer` name in the plan/research is the conceptual name; the
plugin namespaces everything). Instantiate it alongside the other services; skt-7-2 adds the
`admin_menu` button surface and the `admin_post_*` handlers. `sek_text()`, `sek()`, and the other
plugin globals come from `includes/helpers.php` (already loaded) — do not redefine them.
