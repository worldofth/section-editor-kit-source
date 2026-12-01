# Field-Type YAML Recipes — ftc-8-2 (Premium-Tier)

This file lists the minimum YAML shape per premium-tier field type for use inside the `fields:` array of a section config (here, `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml`). It complements ftc-8-1's recipe file, which focused on free-tier types.

The canonical schema for these YAMLs lives at `site/web/app/plugins/wp-component-editor/schemas/field-type.schema.json`. The canonical TypeScript source is `SectionConfigField` in `src/types/index.ts`. The byte-accurate exemplars are the live field-type YAMLs under `site/web/app/plugins/wp-component-editor-pro/configs/field-types/*.yaml` — read them at runtime if a recipe below is ambiguous or contradicts the live file.

## Universal keys

Same as ftc-8-1's recipe. Every entry carries `label:`, `handle:`, `type:`; optionally `description:`.

## Relational fields

These store an ID (numeric or string) referencing another WP resource. The picker handles the lookup via REST. No schema-required additional keys, but a description-only entry is sufficient for kitchen-sink purposes. The reachability concern (covered in `fixture-instance-registration.md`) is more load-bearing than the YAML shape: the picker will render correctly with no additional options, but the test must be able to find a deterministic instance to select.

### `post-object`

```yaml
- label: Referenced Post
  handle: referenced_post
  type: post-object
  description: A single-post relational selector for kitchen-sink coverage
```

The picker stores the post ID (numeric). The mu-plugin must register a deterministic post (e.g., a `post` of post-type `wce_e2e_test` with a known title) for the test to select against. See `fixture-instance-registration.md` for the registration pattern.

### `taxonomy`

```yaml
- label: Referenced Term
  handle: referenced_term
  type: taxonomy
  description: A single-term relational selector for kitchen-sink coverage
```

The picker stores the term ID. Mu-plugin must register a deterministic term.

### `user`

```yaml
- label: Referenced User
  handle: referenced_user
  type: user
  description: A single-user relational selector for kitchen-sink coverage
```

The picker stores the user ID. Mu-plugin must register a deterministic user.

### `menu`

```yaml
- label: Referenced Menu
  handle: referenced_menu
  type: menu
  description: A single-menu relational selector for kitchen-sink coverage
```

The picker stores the nav-menu ID. Mu-plugin must register a deterministic menu (e.g., `nav_menu_item` posts on a known menu).

## Compound fields (premium tier)

These store an object value with sub-keys. The picker's React component manages the sub-key shape.

### `address`

```yaml
- label: Office Address
  handle: office_address
  type: address
```

The picker stores `{ street, city, state, zip, country }`. No fixture instance required; the test fills the form with literal values and asserts the round-trip via Layer 3 `toMatchObject({ street: ..., city: ..., ... })`.

### `map`

```yaml
- label: Office Map
  handle: office_map
  type: map
```

The picker stores `{ lat, lng, zoom, address? }`. No fixture instance required; the test fills literal coordinates.

### `location`

```yaml
- label: Event Location
  handle: event_location
  type: location
```

The picker stores `{ lat, lng, place_name }`. No fixture instance required.

### `oembed`

```yaml
- label: Embedded Video
  handle: embedded_video
  type: oembed
```

The picker stores `{ url, html?, provider? }`. The picker fetches the embed HTML from the URL via WP's oEmbed cache. For a kitchen-sink round-trip, use a deterministic URL whose oEmbed payload is cached or stable (e.g., a YouTube ID, a Vimeo ID); confirm the embed payload doesn't time out the Playwright dispatch. If the embed fetch is flaky, surface as an out-of-scope blocker per `out-of-scope-validation` (weight 5).

## `global-section`

```yaml
- label: Reusable Global Section
  handle: reusable_section
  type: global-section
```

The picker stores the global-section's UUID handle. The picker fetches the list of available global sections from `/wp-json/wpce/v1/global-sections`. For a kitchen-sink round-trip:

- Test setup POSTs to `/wp-json/wpce/v1/global-sections` with a known payload (label, handle, fields). Capture the UUID returned in the response.
- Reference the UUID in Chain 4 `sectionValues.reusable_section`.
- Cleanup in `afterAll`: REST DELETE `/wp-json/wpce/v1/global-sections/{uuid}`.

See `fixture-instance-registration.md` for the full pattern (including the storage location — the pro plugin's `GlobalSectionsRepository` uses a custom DB table; not the mu-plugin).

## `shortcode`

```yaml
- label: Registered Shortcode
  handle: registered_shortcode
  type: shortcode
```

The picker stores the shortcode tag (e.g., `wce_e2e_shortcode`). The picker fetches the list of available shortcodes from `/wp-json/wpce/v1/shortcodes`. For a kitchen-sink round-trip:

- The mu-plugin registers a deterministic shortcode tag via `add_shortcode('wce_e2e_shortcode', function() { return 'OK'; });` env-gated on `WCE_E2E_FIXTURES=1`.
- Reference the tag in Chain 4 `sectionValues.registered_shortcode`.

See `fixture-instance-registration.md` for the registration pattern.

## Verifying a recipe against the schema

```bash
npm run lint:config:field-types
```

Validates every field-type YAML against `field-type.schema.json`. The kitchen-sink section YAMLs are validated separately by `npm run lint:config` against `component.schema.json`.

## Failure modes this recipe set is designed to prevent

1. **Wrong-shape YAML produces silent zero-render** — same as ftc-8-1's recipe.
2. **Missing fixture instance** — for relational fields, an unregistered post/term/user/menu will produce an empty picker; the Chain 4 Layer-1 selector cannot resolve any option. Confirm fixture-instance registration (per `fixture-instance-registration.md`) before authoring the Chain 4 assertion.
3. **oEmbed flake** — the oEmbed picker fetches from a remote service. A timeout will fail the Playwright dispatch with a flaky-network signature. If oEmbed is unreliable in your test environment, surface as an out-of-scope blocker — do NOT add a retry loop.
4. **Global-section UUID lifecycle** — global sections are stored in a custom DB table, not WP options. If the test setup doesn't clean up the section in `afterAll`, the test pollutes the DB across runs. Cleanup discipline is non-negotiable.
