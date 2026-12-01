# Predecessor State: cef-1-1 Output and ConfigTransformer Current State

This note captures what cef-1-1 produced and the concrete file regions cef-1-2 will change. Always Read the live files before making changes — if a file was refactored since this note was written, trust the file over this note.

## What cef-1-1 produced

cef-1-1 edited [site/web/app/plugins/wp-component-editor/configs/field-types/post-object.yaml](site/web/app/plugins/wp-component-editor/configs/field-types/post-object.yaml). The `post_type` field entry is now a `type: repeater` whose inner `fields` array declares a single `value: text` child, mirroring the shape of `link.types` and `address.countries`. The outdated design comment that described `post_type` as scalar was removed in the same commit. No other file was touched by cef-1-1.

The editor now models `post_type` as an array of `{_id, value}` objects on the React side (repeater-of-value convention) and as an array of strings in the YAML on disk. Before cef-1-2, [ConfigTransformer.php](site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php) still treats `post_type` as a scalar on both save and load paths, which is why `showcase.yaml` crashes with `Array to string conversion` on save.

## ConfigTransformer line references

The load and save paths for every field type live inside two large switch statements in [site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php](site/web/app/plugins/wp-component-editor/includes/ConfigTransformer.php). These line numbers are a starting point — the live file is authoritative.

Save (editor state → YAML options) lives in `buildTypeOptionsForConfig`. The `case 'post-object':` arm near lines 527-530 currently reads:

```php
case 'post-object':
    $this->setStringOpt($opts, 'post_type', $values['post_type'] ?? null);
    $this->setStringOpt($opts, 'placeholder', $values['placeholder'] ?? null);
    break;
```

`setStringOpt` casts whatever it is given to a string. When `$values['post_type']` is an array of `{_id, value}` objects (the shape the editor now produces), the cast throws `Array to string conversion`. That is the showcase crash.

Load (YAML options → editor state) lives in `unflattenTypeOptionsToEditor`. The `case 'post-object':` arm near lines 955-958 currently reads:

```php
case 'post-object':
    $this->setEditorOpt($values, 'post_type', $options['post_type'] ?? null);
    $this->setEditorOpt($values, 'placeholder', $options['placeholder'] ?? null);
    break;
```

`setEditorOpt` passes the value straight through. When the YAML `post_type` is already an array, this leaves the React side with a raw array of strings — the repeater UI expects `{_id, value}` objects, so the field renders empty and the user loses the original values silently on the next save.

## Pattern to mirror

Two existing arms in the same file already handle "array of strings on disk → array of `{_id, value}` objects in editor" correctly. Read both before writing the post-object arm.

`link.types` — save path near lines 897-908 in `unflattenTypeOptionsToEditor`:

```php
case 'link':
    $types = $options['types'] ?? [];
    if (is_array($types) && !empty($types)) {
        $values['types'] = array_map(function ($t) {
            return ['_id' => $this->generateId(), 'value' => $t];
        }, $types);
    }
    ...
```

`address.countries` — load path near lines 911-920 in the same method:

```php
case 'address':
    ...
    $countries = $options['countries'] ?? [];
    if (is_array($countries) && !empty($countries)) {
        $values['countries'] = array_map(function ($code) {
            return ['_id' => $this->generateId(), 'value' => $code];
        }, $countries);
    }
```

The corresponding save direction (editor → YAML) for `link.types` and `address.countries` lives in `buildTypeOptionsForConfig`. Search the same file for how those arms strip `_id` wrappers — `array_map(fn($entry) => $entry['value'], $editorValues)` is the usual shape, sometimes gated by `is_array` and `array_values` to re-index. Mirror whichever sibling pattern is more idiomatic for the post-object arm and justify the choice in the handoff.

## Test assertion update required

[site/web/app/plugins/wp-component-editor/tests/ConfigTransformerTest.php](site/web/app/plugins/wp-component-editor/tests/ConfigTransformerTest.php) near lines 636-645 currently has:

```php
public function test_post_object_field_round_trip(): void
{
    $config = $this->configWithField($this->field('post-object', [
        'options' => [
            'post_type'   => 'posts',
            'placeholder' => 'Search for a post...',
        ],
    ]));
    $this->assertRoundTrip($config);
}
```

After cef-1-2 lands, `post_type` on disk is an array of strings, so this assertion's `'posts'` scalar shape is stale. Update the test in the same commit to use the new shape — `['posts', 'pages']` is the canonical example from `showcase.yaml` and exercises the array path properly. Keep the `placeholder` assertion unchanged. Do not add a second test; replace the existing one in place.

## Showcase usage reference

The WordPress-reachable canonical showcase fixture lives at [site/web/app/themes/sage/resources/views/blocks/showcase.yaml](site/web/app/themes/sage/resources/views/blocks/showcase.yaml) near lines 572-580. This is the file the config editor actually loads and saves via the admin route. A dev-harness mirror also exists under `src/dev/configs/showcase.yaml`, but the WordPress admin editor reads from the theme path, so that is the fixture the browser test exercises.

The relevant block:

```yaml
- label: Related Post
  handle: relatedPost
  type: post-object
  description: Search for posts and pages via the WordPress REST API
  options:
    post_type:
      - posts
      - pages
```

After cef-1-2 lands, saving this showcase through the config editor and reloading it should produce the same structural shape (quote and whitespace drift is acceptable; key loss or shape mutation is not).
