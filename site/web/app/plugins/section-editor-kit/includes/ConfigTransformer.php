<?php

namespace SEKEditor;

if (! defined('ABSPATH')) {
    exit;
}

/**
 * Transforms between the React editor's JSON output and the YAML config array
 * structure read/written by ConfigFileManager.
 *
 * Two public methods:
 *  - editorToConfig($editorJson, $configType): editor JSON array → YAML config array
 *  - configToEditor($configArray, $configType): YAML config array → editor JSON array
 *
 * Each field type has its own purpose-built form in configs/field-types/{type}.yaml.
 * These forms use direct handles (e.g. `min`, `max`, `step` for number) because
 * each form only contains fields relevant to its type — no collision risk. The
 * editor stores fields as Section objects under the `content` key, where each
 * Section's `handle` IS the field type name (e.g. `"number"`, `"select"`).
 *
 * Structural transforms (link types repeater → flat string array, map lat/lng →
 * nested defaultCenter object, etc.) are still applied where needed.
 */
class ConfigTransformer
{
    /**
     * Top-level scalar keys both directions transform (copied when non-empty).
     */
    private const SCALAR_KEYS = ['label', 'handle', 'templatePath', 'category', 'icon', 'image', 'description'];

    /**
     * Content-type (post-type) top-level scalars, transformed with a type cast.
     */
    private const CONTENT_TYPE_SCALAR_KEYS = ['preview', 'previewDebounce'];

    /**
     * Top-level keys that exist only in the editor and never reach the YAML:
     * `_filePath` is injected by AdminPages::renderEditorPage() so the editor
     * can show and rename the file.
     */
    private const EDITOR_ONLY_KEYS = ['_filePath'];

    /**
     * Editor-side handles the transformer itself uses: `content` holds the
     * field list in the editor. A YAML key with one of these names cannot be
     * carried through the editor, because the editor's own value occupies it.
     */
    private const EDITOR_RESERVED_KEYS = ['content', '_filePath', self::WRAPPER_SENTINEL];

    /**
     * The sentinel key HiddenInput.tsx sets on its wrapper payload
     * `{ "$sekWrapper": true, "values": …, "lostValues": … }`. Field handles
     * cannot contain `$`, so the sentinel never collides with a field.
     */
    private const WRAPPER_SENTINEL = '$sekWrapper';

    /**
     * The keys of a field config that the field transform reads on load and
     * writes on save itself (some only for the types that use them: `value`
     * for hidden, `placeholder` for shortcode, `fields` for tabs/tab/repeater,
     * `sections` for sections/section-picker/children, `multiple` for
     * children). Every other key of a field config is carried through the
     * field entry's `lostValues` (pds-4.5-review M1).
     */
    private const FIELD_TRANSFORMED_KEYS = [
        'label', 'handle', 'type', 'description', 'value', 'placeholder', 'triggersPreviewRefresh',
        'showWhen', 'adornment', 'validation', 'options', 'fields', 'sections', 'multiple',
    ];

    /**
     * Every top-level handle of the editor's field-type forms
     * (configs/field-types/*.yaml, plus the premium plugin's, plus the inline
     * `tab` form inside tabs.yaml). A field entry's `values` are keyed by
     * these handles, and reconcile can move one of them into the entry's
     * `lostValues` when a type's form has no input for it. They are the
     * editor's vocabulary, never a field config's own key, so the save never
     * writes one verbatim. ConfigTransformerTest pins this list to the YAML
     * files and checks that no schema-valid field key is in it untransformed.
     */
    private const FIELD_FORM_HANDLES = [
        'adornment', 'anchors', 'breakpoints', 'childrenSections', 'collapsible', 'countries',
        'defaultCenterLat', 'defaultCenterLng', 'defaultMax', 'defaultMin', 'defaultValue', 'defaultZoom',
        'defaults', 'description', 'display', 'dual', 'fields', 'format', 'freeform', 'handle', 'height',
        'icons', 'label', 'max', 'maxEntries', 'maxLength', 'min', 'minEntries', 'minLength', 'multiple',
        'options', 'placeholder', 'post_type', 'presets', 'reverseGeocode', 'searchable', 'sections',
        'showTitle', 'showWhenField', 'showWhenValue', 'step', 'svgPath', 'swatches', 'swatchesOnly',
        'taxonomy', 'toolbar', 'triggersPreviewRefresh', 'types', 'validation', 'value',
    ];

    /**
     * Editor handles that live one level down in a field entry (inside a
     * validation row, an adornment tab, a children item), named here so they
     * are never written as a field config key either.
     */
    private const FIELD_NESTED_FORM_HANDLES = [
        'minLengthValue', 'maxLengthValue', 'adornmentPreIcon', 'adornmentPreText',
        'adornmentPostIcon', 'adornmentPostText', 'sectionHandle',
    ];

    /**
     * Markers the editor or this transformer adds to entries: generated ids,
     * the tabs value tag, the inline child-section mark, the wrapper keys.
     */
    private const ENTRY_EDITOR_MARKERS = [
        '_id', 'id', '__kind', '_inline', 'lostValues', '_filePath', self::WRAPPER_SENTINEL,
    ];

    /**
     * The keys of a children field's inline section object that the
     * transform reads on load and writes on save itself. Its other keys are
     * carried through the child-section entry's `lostValues`, as a field
     * config's are.
     */
    private const INLINE_SECTION_TRANSFORMED_KEYS = [
        'label', 'handle', 'description', 'category', 'templatePath', 'image', 'icon', 'fields',
    ];

    // =========================================================================
    // Public API
    // =========================================================================

    /**
     * Converts the editor's JSON payload (as a decoded PHP array) into the
     * YAML config array structure expected by ConfigFileManager::writeFile().
     *
     * Accepts both shapes the config editor posts (see unwrapEditorPayload()).
     * Known keys are transformed; every other top-level key, whether it
     * arrives in the values or as an orphan in `lostValues`, is written back
     * verbatim under its own key (see preserveUntransformedKeys()). One level
     * down, each field entry's own `lostValues` are written back into that
     * field's config at every nesting depth (see transformFieldEntryToConfig()).
     *
     * @param array  $editorData  The decoded JSON from the editor's hidden input.
     * @param string $configType  'section' or 'content-type'.
     * @return array              The YAML-ready config array.
     */
    public function editorToConfig(array $editorData, string $configType = 'section'): array
    {
        ['values' => $values, 'lostValues' => $orphans] = $this->unwrapEditorPayload($editorData);

        $config = [];

        // ── Top-level scalar properties ──────────────────────────────────────
        foreach (self::SCALAR_KEYS as $key) {
            $value = $values[$key] ?? null;
            if ($value !== null && $value !== '') {
                $config[$key] = $value;
            }
        }

        if ($configType === 'content-type') {
            // Content-type top-level scalars: preview and previewDebounce.
            $preview = $values['preview'] ?? null;
            if ($preview !== null && $preview !== '') {
                $config['preview'] = $this->toBool($preview);
            }
            $debounce = $values['previewDebounce'] ?? null;
            if ($debounce !== null && $debounce !== '') {
                $config['previewDebounce'] = $this->toInt($debounce);
            }
        }

        // ── Fields ───────────────────────────────────────────────────────────
        // Both config types store fields as Section objects under `content`:
        // each field is a Section whose handle is the field type (e.g. "number")
        // and whose values are the form field values.
        $rawFields = $values['content'] ?? $values['fields'] ?? [];
        if (!is_array($rawFields)) {
            $rawFields = [];
        }

        $config['fields'] = $this->transformFieldsToConfig($rawFields);

        // ── Migrations ───────────────────────────────────────────────────────
        $migrationEntries = $values['migrations'] ?? [];
        if (is_array($migrationEntries) && count($migrationEntries) > 0) {
            $transformed = $this->transformMigrationsToConfig($migrationEntries);
            if (!empty($transformed)) {
                $config['migrations'] = $transformed;
            }
        }

        return $this->preserveUntransformedKeys($config, $values, $orphans, $configType);
    }

    /**
     * Converts a YAML config array (from ConfigFileManager::readFile()) into the
     * editor JSON payload that pre-populates the React editor.
     *
     * Generated `_id` values are ephemeral (for React key stability) and are
     * stripped again by editorToConfig() before saving.
     *
     * Every top-level key this method does not transform is passed to the
     * editor verbatim. The editor has no field for such a key, so its
     * reconcile moves it to the top-level lostValues ("Inactive Fields"), and
     * the save posts it back for editorToConfig() to write unchanged. A field
     * config's untransformed keys go to its entry's `lostValues` instead (see
     * transformFieldsToEditor()).
     *
     * @param array  $configData  The parsed YAML config array.
     * @param string $configType  'section' or 'content-type'.
     * @return array              The editor-ready JSON array.
     */
    public function configToEditor(array $configData, string $configType = 'section'): array
    {
        $editor = [];

        // ── Top-level scalar properties ──────────────────────────────────────
        foreach (self::SCALAR_KEYS as $key) {
            $value = $configData[$key] ?? null;
            if ($value !== null && $value !== '') {
                $editor[$key] = $value;
            }
        }

        if ($configType === 'content-type') {
            // Content-type top-level scalars: preview and previewDebounce.
            $preview = $configData['preview'] ?? null;
            if ($preview !== null) {
                $editor['preview'] = (bool) $preview;
            }
            $debounce = $configData['previewDebounce'] ?? null;
            if ($debounce !== null && $debounce !== '') {
                $editor['previewDebounce'] = (int) $debounce;
            }
        }

        // ── Fields ───────────────────────────────────────────────────────────
        // Each YAML field config becomes a Section whose handle is the field
        // type and whose values are the form field values.
        $rawFields = $configData['fields'] ?? [];
        if (!is_array($rawFields)) {
            $rawFields = [];
        }

        $editor['content'] = $this->transformFieldsToEditor($rawFields);

        // ── Migrations ───────────────────────────────────────────────────────
        $migrations = $configData['migrations'] ?? [];
        if (is_array($migrations) && !empty($migrations)) {
            $editor['migrations'] = $this->transformMigrationsToEditor($migrations);
        }

        // ── Untransformed top-level keys: passed through verbatim ────────────
        // A key this method has no transform for (the post type's schema-valid
        // `sections:` list, a key a later schema adds, a hand-written key) goes
        // to the editor unchanged so that the save can write it back. Dropping it here
        // deleted it from the file on the next save (pds-4-review observation,
        // fixed in pds-4.5-1).
        $transformed = $this->transformedConfigKeys($configType);
        foreach ($configData as $key => $value) {
            if (in_array($key, $transformed, true) || in_array($key, self::EDITOR_RESERVED_KEYS, true)) {
                continue;
            }
            $editor[$key] = $value;
        }

        return $editor;
    }

    // =========================================================================
    // Editor payload boundary
    // =========================================================================

    /**
     * Splits the config editor's posted payload into its values and its
     * top-level orphans.
     *
     * HiddenInput.tsx posts one of two shapes:
     *  - the flat values record, when the editor holds no top-level orphan;
     *  - `{ "$sekWrapper": true, "values": {…}, "lostValues": {…} }`, when it
     *    does. `lostValues` holds the config's own top-level keys that the
     *    editor has no field for (its "Inactive Fields").
     *
     * The `$sekWrapper` sentinel is the discriminator, as in main.tsx. Before
     * pds-4.5-1 this method did not exist: editorToConfig() read the wrapper's
     * three keys as if they were config keys and wrote `fields: []` and nothing
     * else, so one orphaned key cost the whole config (pds-4-review
     * observation). main.tsx also accepts a legacy, pre-sentinel two-key
     * `{ values, lostValues }` shape for post data saved by older builds; the
     * config editor never posts that shape (the bundle that renders it always
     * sets the sentinel, and an unmounted editor posts PHP's own flat initial
     * values), so it is not recognised here.
     *
     * @param array<string|int, mixed> $payload The decoded editor JSON.
     * @return array{values: array<string|int, mixed>, lostValues: array<string|int, mixed>}
     */
    private function unwrapEditorPayload(array $payload): array
    {
        if (($payload[self::WRAPPER_SENTINEL] ?? null) !== true) {
            return ['values' => $payload, 'lostValues' => []];
        }

        return [
            'values'     => is_array($payload['values'] ?? null) ? $payload['values'] : [],
            'lostValues' => is_array($payload['lostValues'] ?? null) ? $payload['lostValues'] : [],
        ];
    }

    /**
     * Writes every top-level key the transform did not consume back into the
     * config, unchanged and under its own key.
     *
     * Two sources, both the author's own keys that the editor has no field for:
     *  - a key in the values that editorToConfig() does not transform (the flat
     *    payload of an editor that never mounted carries the config's keys
     *    as configToEditor() passed them through);
     *  - a top-level orphan from the wrapper's `lostValues`.
     *
     * Precedence: a key present in the values (even with an empty value) or
     * already written by the transform wins over an orphan of the same name.
     * The editor shows that key, so the editor's value is the author's latest
     * word on it; an orphan copy can only be stale. Editor-only keys
     * (`_filePath`) never reach the YAML from either source.
     *
     * @param array<string|int, mixed> $config  The transformed config.
     * @param array<string|int, mixed> $values  The editor's values.
     * @param array<string|int, mixed> $orphans The editor's top-level lostValues.
     * @return array<string|int, mixed>
     */
    private function preserveUntransformedKeys(array $config, array $values, array $orphans, string $configType): array
    {
        $consumed = array_merge(
            $this->transformedConfigKeys($configType),
            ['content'],
            self::EDITOR_ONLY_KEYS
        );

        foreach ($values as $key => $value) {
            if (in_array($key, $consumed, true)) {
                continue;
            }
            $config[$key] = $value;
        }

        foreach ($orphans as $key => $value) {
            if (
                array_key_exists($key, $values)
                || array_key_exists($key, $config)
                || in_array($key, self::EDITOR_ONLY_KEYS, true)
            ) {
                continue;
            }
            $config[$key] = $value;
        }

        return $config;
    }

    /**
     * The top-level config keys this transformer reads and writes itself.
     *
     * @return list<string>
     */
    private function transformedConfigKeys(string $configType): array
    {
        $keys = array_merge(self::SCALAR_KEYS, ['fields', 'migrations']);
        if ($configType === 'content-type') {
            $keys = array_merge($keys, self::CONTENT_TYPE_SCALAR_KEYS);
        }
        return $keys;
    }

    // =========================================================================
    // Editor → Config: field transformation
    // =========================================================================

    /**
     * Transforms an array of repeater entries (editor format) into an array of
     * YAML field config arrays.
     */
    private function transformFieldsToConfig(array $entries): array
    {
        $fields = [];
        foreach ($entries as $entry) {
            // An entry with neither `values` nor `lostValues` carries no field:
            // the client drops such a section itself (reconcileSections()
            // keeps a lost-value stub only when it has lost values).
            if (!is_array($entry) || (!is_array($entry['values'] ?? null) && !is_array($entry['lostValues'] ?? null))) {
                continue;
            }
            $fields[] = $this->transformFieldEntryToConfig($entry);
        }
        return $fields;
    }

    /**
     * Transforms a single Section entry (editor format) into a YAML field config.
     *
     * Each entry is a Section whose `handle` is the field type. Two shapes
     * reach the save:
     *  - a form entry: `values` holds the type's form values, `lostValues`
     *    the field config's keys the form has no input for;
     *  - a lost-value stub `{id, handle, lostValues}` with no `values`.
     */
    private function transformFieldEntryToConfig(array $entry): array
    {
        // ── Unwrap the Section ──────────────────────────────────────────────
        // A field type with no editor form (auto-uuid, migration-path,
        // section-picker, global-section without premium) matches no section
        // config in the client, so its reconcile turns the entry into a
        // lost-value stub: the entry's handle is still the type, and every
        // loaded value is merged into `lostValues` (flattenSectionToLostValues()
        // in src/lib/sectionsDataLayer.ts). The stub is therefore a form
        // entry whose values all arrived as orphans, and goes through the same
        // transform below. Before pds-4.5-3 it fell into a flat `type`-keyed
        // fallback that wrote the type name as the field's `handle` and no
        // `type` (pds-4.5-re-review M1). Nothing posts that flat shape: the
        // only caller is ConfigFormHandler, whose payload holds the entries of
        // configToEditor() or of the client's reconcile, so it was replaced.
        $type   = is_string($entry['handle'] ?? null) ? $entry['handle'] : '';
        $values = is_array($entry['values'] ?? null) ? $entry['values'] : [];

        // ── The entry's orphans (pds-4.5-review M1) ─────────────────────────
        // `lostValues` holds the field config's own keys that the field's form
        // has no input for: configToEditor() puts every untransformed key
        // there, and reconcile moves there any loaded value whose handle this
        // type's form lacks (a tabs field's `description`, a hidden field's
        // showWhenField/showWhenValue). The transform reads its handles from
        // the values first and from the orphans second, so a known key the
        // form cannot show is still written back in its YAML shape; the
        // orphans the transform does not read are written back verbatim at
        // the end. The unconsumed form values are never written: at field
        // level they are form handles, not config keys.
        $orphans = is_array($entry['lostValues'] ?? null) ? $entry['lostValues'] : [];
        $values += $orphans;

        $field = [];

        // ── Base properties ───────────────────────────────────────────────────
        $this->setIfPresent($field, 'label', $values['label'] ?? null);
        $this->setIfPresent($field, 'handle', $values['handle'] ?? null);
        // Type comes from the section handle, not a form field
        $this->setIfPresent($field, 'type', $type);
        $this->setIfPresent($field, 'description', $values['description'] ?? null);

        // ── Type-specific base-level properties ───────────────────────────────
        // Hidden fields store a fixed `value` key at the top level of the field
        // config (a sibling to label/handle/type, not under options:).
        if ($type === 'hidden') {
            $this->setIfPresent($field, 'value', $values['value'] ?? null);
        }
        // A shortcode field's `placeholder` is a top-level key too (schema
        // ShortcodeField.placeholder, read by ShortcodeField.tsx). Before
        // pds-4.5-2 neither direction carried it, so the editor's Placeholder
        // input was never saved.
        if ($type === 'shortcode') {
            $this->setIfPresent($field, 'placeholder', $values['placeholder'] ?? null);
        }

        if (!empty($values['triggersPreviewRefresh'])) {
            $field['triggersPreviewRefresh'] = $this->toBool($values['triggersPreviewRefresh']);
        }

        // ── showWhen ─────────────────────────────────────────────────────────
        $showWhenField = $values['showWhenField'] ?? null;
        $showWhenValue = $values['showWhenValue'] ?? null;
        if ($showWhenField !== null && $showWhenField !== '' && $showWhenValue !== null && $showWhenValue !== '') {
            $field['showWhen'] = [
                'field' => $showWhenField,
                'value' => $showWhenValue,
            ];
        }

        // ── Adornment ────────────────────────────────────────────────────────
        $adornment = $this->buildAdornmentForConfig($values);
        if ($adornment !== null) {
            $field['adornment'] = $adornment;
        }

        // ── Validation sub-repeater ──────────────────────────────────────────
        $validationEntries = $values['validation'] ?? [];
        if (is_array($validationEntries) && count($validationEntries) > 0) {
            $field['validation'] = $this->transformValidationToConfig($validationEntries);
        }

        // ── Type-specific options ─────────────────────────────────────────────
        $options = $this->buildTypeOptionsForConfig($type, $values);
        if (!empty($options)) {
            $field['options'] = $options;
        }

        // ── Nested fields (tabs, repeater, children) ─────────────────────────
        // Nested entries come back through transformFieldsToConfig() and so
        // through this method, which writes their own orphans at their depth.
        $this->buildNestedFieldsForConfig($field, $type, $values);

        return $this->writeBackEntryOrphans($field, $orphans, self::FIELD_TRANSFORMED_KEYS, $this->fieldFormHandles());
    }

    // =========================================================================
    // Entry orphans: a stored map's keys the transform does not read
    // =========================================================================

    /**
     * Collects the keys of a stored map (a field config, a children field's
     * inline section) that its transform does not read, for configToEditor()
     * to deliver in the editor entry's `lostValues`.
     *
     * Delivered in `lostValues`, not `values`, so the key reaches the save in
     * every payload shape: an editor that never mounted posts PHP's entry as
     * it is, and a mounted editor's reconcile keeps an entry's incoming
     * `lostValues` that match no form field. The field card lists them under
     * its Inactive Fields. A key the save would not write back (see
     * isPreservableEntryKey()) is not delivered either.
     *
     * @param array<string|int, mixed> $source          The stored map.
     * @param list<string>             $transformedKeys The keys its transform reads.
     * @param list<string>             $formHandles     The editor form handles for this kind of entry.
     * @return array<string|int, mixed>
     */
    private function untransformedEntryKeys(array $source, array $transformedKeys, array $formHandles): array
    {
        $orphans = [];
        foreach ($source as $key => $value) {
            if (in_array($key, $transformedKeys, true) || !$this->isPreservableEntryKey($key, $formHandles)) {
                continue;
            }
            $orphans[$key] = $value;
        }
        return $orphans;
    }

    /**
     * Writes an entry's orphans back into the map its transform built,
     * unchanged and under their own keys (pds-4.5-review M1).
     *
     * Precedence: a key the transform owns (`$transformedKeys`) or has just
     * written wins over an orphan of the same name, which is never copied.
     * The load hands every transformed key to the editor form, so an orphan
     * with such a name is not the config's own value; where it is the
     * editor's copy of one (a known key the type's form has no input for),
     * the transform has already read it. This matches pds-4.5-1's top-level
     * rule: the transformed value is the editor's latest word.
     *
     * Editor vocabulary is never written: form handles, editor markers and
     * reconcile's dotted tabs keys (see isPreservableEntryKey()).
     *
     * @param array<string|int, mixed> $written         The transformed map.
     * @param array<string|int, mixed> $orphans         The entry's lostValues.
     * @param list<string>             $transformedKeys The keys its transform owns.
     * @param list<string>             $formHandles     The editor form handles for this kind of entry.
     * @return array<string|int, mixed>
     */
    private function writeBackEntryOrphans(array $written, array $orphans, array $transformedKeys, array $formHandles): array
    {
        foreach ($orphans as $key => $value) {
            if (
                array_key_exists($key, $written)
                || in_array($key, $transformedKeys, true)
                || !$this->isPreservableEntryKey($key, $formHandles)
            ) {
                continue;
            }
            $written[$key] = $value;
        }
        return $written;
    }

    /**
     * Whether a key in an entry's `lostValues` can be a stored config's own
     * key, as opposed to the editor's vocabulary.
     *
     * Not preservable: an editor form handle (`$formHandles`), an editor
     * marker (ENTRY_EDITOR_MARKERS), and any dotted key. Reconcile flattens a
     * tabs value it cannot place (the field forms' `adornment` tabs) into
     * dotted `adornment.pre.adornmentPreIcon` keys; those are form handles
     * with a path, never a config key.
     *
     * Every other key is kept, whatever its name, so a key a later schema
     * adds survives without a transformer change unless it reuses a form
     * handle's name. ConfigTransformerTest's schema guard fails for that
     * case, which is the point at which the transformer must be taught it.
     *
     * @param list<string> $formHandles
     */
    private function isPreservableEntryKey(string|int $key, array $formHandles): bool
    {
        if (is_int($key)) {
            return true;
        }
        return !in_array($key, $formHandles, true)
            && !in_array($key, self::ENTRY_EDITOR_MARKERS, true)
            && !str_contains($key, '.');
    }

    /**
     * Field entries' editor vocabulary: top-level form handles and the
     * nested handles named in FIELD_NESTED_FORM_HANDLES.
     *
     * @return list<string>
     */
    private function fieldFormHandles(): array
    {
        return array_merge(self::FIELD_FORM_HANDLES, self::FIELD_NESTED_FORM_HANDLES);
    }

    /**
     * Builds the `adornment` config array from the editor values.
     *
     * The adornment field is a `tabs`-type field in the field-type YAMLs, stored
     * as a TaggedTabsValue: {__kind:'tabs', pre:{adornmentPreIcon,adornmentPreText},
     * post:{adornmentPostIcon,adornmentPostText}}. Read from nested tabs structure.
     *
     * Returns null if no adornment data is present.
     */
    private function buildAdornmentForConfig(array $values): ?array
    {
        $adornmentData = $values['adornment'] ?? null;

        if (is_array($adornmentData)) {
            // New structure: TabsValue with pre/post sub-objects
            $preIcon  = $adornmentData['pre']['adornmentPreIcon'] ?? null;
            $preText  = $adornmentData['pre']['adornmentPreText'] ?? null;
            $postIcon = $adornmentData['post']['adornmentPostIcon'] ?? null;
            $postText = $adornmentData['post']['adornmentPostText'] ?? null;
        } else {
            // No adornment data
            $preIcon  = null;
            $preText  = null;
            $postIcon = null;
            $postText = null;
        }

        // Nothing set → no adornment
        if (
            ($preIcon === null || $preIcon === '')
            && ($preText === null || $preText === '')
            && ($postIcon === null || $postIcon === '')
            && ($postText === null || $postText === '')
        ) {
            return null;
        }

        $adornment = [];

        if (($preIcon !== null && $preIcon !== '') || ($preText !== null && $preText !== '')) {
            $pre = [];
            if ($preIcon !== null && $preIcon !== '') {
                $pre['icon'] = $preIcon;
            }
            if ($preText !== null && $preText !== '') {
                $pre['text'] = $preText;
            }
            $adornment['pre'] = $pre;
        }

        if (($postIcon !== null && $postIcon !== '') || ($postText !== null && $postText !== '')) {
            $post = [];
            if ($postIcon !== null && $postIcon !== '') {
                $post['icon'] = $postIcon;
            }
            if ($postText !== null && $postText !== '') {
                $post['text'] = $postText;
            }
            $adornment['post'] = $post;
        }

        return $adornment ?: null;
    }

    /**
     * Transforms the validation sub-repeater entries into the config format.
     */
    private function transformValidationToConfig(array $entries): array
    {
        $rules = [];
        foreach ($entries as $entry) {
            if (!is_array($entry)) {
                continue;
            }
            $rule = [];
            $this->setIfPresent($rule, 'type', $entry['type'] ?? null);
            $this->setIfPresent($rule, 'message', $entry['message'] ?? null);

            // minLength / maxLength carry their value in a separate handle
            $ruleType = $entry['type'] ?? '';
            if ($ruleType === 'minLength') {
                $val = $entry['minLengthValue'] ?? null;
                if ($val !== null && $val !== '') {
                    $rule['value'] = $this->toInt($val);
                }
            } elseif ($ruleType === 'maxLength') {
                $val = $entry['maxLengthValue'] ?? null;
                if ($val !== null && $val !== '') {
                    $rule['value'] = $this->toInt($val);
                }
            }

            if (!empty($rule)) {
                $rules[] = $rule;
            }
        }
        return $rules;
    }

    /**
     * Transforms the top-level migrations array (editor format) into the config format.
     *
     * Mirrors transformValidationToConfig. Each migration entry in the editor has
     * an ephemeral `_id` (for React repeater row tracking) which is stripped here.
     * Two shapes are preserved:
     *  - {from, to}         → rename/move rule
     *  - {from, delete:true} → deletion rule
     *
     * Entries with no `from`, or with neither `to` nor `delete: true`, are skipped.
     */
    private function transformMigrationsToConfig(array $entries): array
    {
        $rules = [];
        foreach ($entries as $entry) {
            if (!is_array($entry)) {
                continue;
            }
            // Strip ephemeral _id
            $from   = $entry['from'] ?? null;
            $to     = $entry['to'] ?? null;
            $delete = $entry['delete'] ?? null;

            if ($from === null || $from === '') {
                continue;
            }

            $rule = [];
            $rule['from'] = $from;

            if ($to !== null && $to !== '') {
                $rule['to'] = $to;
            } elseif ($delete === true || $delete === 'true' || $delete === 1) {
                $rule['delete'] = true;
            } else {
                // Neither to nor delete: true — skip this entry
                continue;
            }

            if (!empty($rule)) {
                $rules[] = $rule;
            }
        }
        return $rules;
    }

    /**
     * Transforms YAML migration rules back into editor repeater entries.
     *
     * Mirrors transformValidationToEditor. Stamps each entry with an ephemeral
     * `_id` UUID so the React repeater can track rows for drag-ordering.
     */
    private function transformMigrationsToEditor(array $rules): array
    {
        $entries = [];
        foreach ($rules as $rule) {
            if (!is_array($rule)) {
                continue;
            }
            $entry = ['_id' => $this->generateId()];
            $from  = $rule['from'] ?? null;
            if ($from !== null && $from !== '') {
                $entry['from'] = $from;
            }
            if (isset($rule['to']) && $rule['to'] !== '') {
                $entry['to'] = $rule['to'];
            }
            if (!empty($rule['delete'])) {
                $entry['delete'] = true;
            }
            $entries[] = $entry;
        }
        return $entries;
    }

    /**
     * Builds the `options` array from type-specific form values (direct handles).
     *
     * Each field type's YAML form uses direct handles — e.g. `min` for number
     * rather than the old `numberMin`. The $values array is the Section's values
     * object (flat form values keyed by field handle).
     *
     * Returns an empty array if no type-specific options are present.
     */
    private function buildTypeOptionsForConfig(string $type, array $values): array
    {
        $opts = [];

        switch ($type) {
            case 'number':
                $this->setNumericOpt($opts, 'min', $values['min'] ?? null);
                $this->setNumericOpt($opts, 'max', $values['max'] ?? null);
                $this->setNumericOpt($opts, 'step', $values['step'] ?? null);
                break;

            case 'textarea':
                $this->setNumericOpt($opts, 'minLength', $values['minLength'] ?? null);
                $this->setNumericOpt($opts, 'maxLength', $values['maxLength'] ?? null);
                break;

            case 'range':
                $this->setNumericOpt($opts, 'min', $values['min'] ?? null);
                $this->setNumericOpt($opts, 'max', $values['max'] ?? null);
                $this->setNumericOpt($opts, 'step', $values['step'] ?? null);
                $this->setBoolOpt($opts, 'dual', $values['dual'] ?? null);
                $this->setNumericOpt($opts, 'defaultValue', $values['defaultValue'] ?? null);
                $this->setNumericOpt($opts, 'defaultMin', $values['defaultMin'] ?? null);
                $this->setNumericOpt($opts, 'defaultMax', $values['defaultMax'] ?? null);
                break;

            case 'select':
                $selectOpts = $this->stripIds($values['options'] ?? []);
                if (!empty($selectOpts)) {
                    $opts['options'] = $selectOpts;
                }
                $this->setStringOpt($opts, 'display', $values['display'] ?? null);
                $this->setBoolOpt($opts, 'searchable', $values['searchable'] ?? null);
                $this->setBoolOpt($opts, 'multiple', $values['multiple'] ?? null);
                break;

            case 'radio':
                $radioOpts = $this->stripIds($values['options'] ?? []);
                if (!empty($radioOpts)) {
                    $opts['options'] = $radioOpts;
                }
                break;

            case 'checkbox':
                $checkboxOpts = $this->stripIds($values['options'] ?? []);
                if (!empty($checkboxOpts)) {
                    $opts['options'] = $checkboxOpts;
                }
                break;

            case 'button-group':
                $this->setStringOpt($opts, 'display', $values['display'] ?? null);
                $this->setBoolOpt($opts, 'multiple', $values['multiple'] ?? null);
                $this->setStringOpt($opts, 'svgPath', $values['svgPath'] ?? null);
                $bgOpts = $this->stripIds($values['options'] ?? []);
                if (!empty($bgOpts)) {
                    $opts['options'] = $bgOpts;
                }
                break;

            case 'color':
                $this->setBoolOpt($opts, 'swatchesOnly', $values['swatchesOnly'] ?? null);
                $this->setBoolOpt($opts, 'freeform', $values['freeform'] ?? null);
                $this->setStringOpt($opts, 'svgPath', $values['svgPath'] ?? null);
                $swatches = $this->stripIds($values['swatches'] ?? []);
                if (!empty($swatches)) {
                    $opts['swatches'] = $swatches;
                }
                break;

            case 'calendar':
                $this->setStringOpt($opts, 'format', $values['format'] ?? null);
                break;

            case 'time':
                $this->setStringOpt($opts, 'format', $values['format'] ?? null);
                break;

            case 'datetime':
                $this->setStringOpt($opts, 'format', $values['format'] ?? null);
                break;

            case 'date-range':
                $this->setStringOpt($opts, 'format', $values['format'] ?? null);
                break;

            case 'icon':
                $this->setStringOpt($opts, 'svgPath', $values['svgPath'] ?? null);
                $this->setBoolOpt($opts, 'searchable', $values['searchable'] ?? null);
                $icons = $this->stripIds($values['icons'] ?? []);
                if (!empty($icons)) {
                    $opts['icons'] = $icons;
                }
                break;

            case 'tabs':
                $this->setBoolOpt($opts, 'showTitle', $values['showTitle'] ?? null);
                break;

            case 'repeater':
                $this->setNumericOpt($opts, 'maxEntries', $values['maxEntries'] ?? null);
                $this->setNumericOpt($opts, 'minEntries', $values['minEntries'] ?? null);
                $this->setBoolOpt($opts, 'collapsible', $values['collapsible'] ?? null);
                break;

            case 'block-padding':
                $breakpoints = $this->stripIds($values['breakpoints'] ?? []);
                if (!empty($breakpoints)) {
                    $opts['breakpoints'] = $breakpoints;
                }
                $presets = $this->stripIds($values['presets'] ?? []);
                if (!empty($presets)) {
                    $opts['presets'] = $presets;
                }
                $defaults = $this->stripIds($values['defaults'] ?? []);
                if (!empty($defaults)) {
                    $opts['defaults'] = $defaults;
                }
                break;

            case 'link':
                // types: [{value:'url'},{value:'page'}] → ['url','page']
                $linkTypes = $values['types'] ?? [];
                if (is_array($linkTypes) && !empty($linkTypes)) {
                    $opts['types'] = array_values(array_filter(array_map(function ($t) {
                        return $t['value'] ?? null;
                    }, $linkTypes)));
                }
                $anchors = $this->stripIds($values['anchors'] ?? []);
                if (!empty($anchors)) {
                    $opts['anchors'] = $anchors;
                }
                break;

            case 'address':
                $this->setStringOpt($opts, 'placeholder', $values['placeholder'] ?? null);
                // countries: [{value:'gb'},{value:'us'}] → ['gb','us']
                $countries = $values['countries'] ?? [];
                if (is_array($countries) && !empty($countries)) {
                    $opts['countries'] = array_values(array_filter(array_map(function ($c) {
                        return $c['value'] ?? null;
                    }, $countries)));
                }
                break;

            case 'map':
                $lat = $values['defaultCenterLat'] ?? null;
                $lng = $values['defaultCenterLng'] ?? null;
                if (($lat !== null && $lat !== '') || ($lng !== null && $lng !== '')) {
                    $center = [];
                    if ($lat !== null && $lat !== '') {
                        $center['lat'] = $this->toFloat($lat);
                    }
                    if ($lng !== null && $lng !== '') {
                        $center['lng'] = $this->toFloat($lng);
                    }
                    if (!empty($center)) {
                        $opts['defaultCenter'] = $center;
                    }
                }
                $this->setNumericOpt($opts, 'defaultZoom', $values['defaultZoom'] ?? null);
                $this->setBoolOpt($opts, 'reverseGeocode', $values['reverseGeocode'] ?? null);
                $this->setNumericOpt($opts, 'height', $values['height'] ?? null);
                break;

            case 'location':
                $this->setStringOpt($opts, 'placeholder', $values['placeholder'] ?? null);
                // countries: [{value:'gb'},...] → ['gb',...]
                $locCountries = $values['countries'] ?? [];
                if (is_array($locCountries) && !empty($locCountries)) {
                    $opts['countries'] = array_values(array_filter(array_map(function ($c) {
                        return $c['value'] ?? null;
                    }, $locCountries)));
                }
                $locLat = $values['defaultCenterLat'] ?? null;
                $locLng = $values['defaultCenterLng'] ?? null;
                if (($locLat !== null && $locLat !== '') || ($locLng !== null && $locLng !== '')) {
                    $center = [];
                    if ($locLat !== null && $locLat !== '') {
                        $center['lat'] = $this->toFloat($locLat);
                    }
                    if ($locLng !== null && $locLng !== '') {
                        $center['lng'] = $this->toFloat($locLng);
                    }
                    if (!empty($center)) {
                        $opts['defaultCenter'] = $center;
                    }
                }
                $this->setNumericOpt($opts, 'defaultZoom', $values['defaultZoom'] ?? null);
                $this->setNumericOpt($opts, 'height', $values['height'] ?? null);
                break;

            case 'gallery':
                $this->setNumericOpt($opts, 'max', $values['max'] ?? null);
                break;

            case 'post-object':
                // post_type: [{value:'posts'},{value:'pages'}] → ['posts','pages']
                $postTypes = $values['post_type'] ?? [];
                if (is_array($postTypes) && !empty($postTypes)) {
                    $opts['post_type'] = array_values(array_filter(array_map(function ($t) {
                        return $t['value'] ?? null;
                    }, $postTypes)));
                }
                $this->setStringOpt($opts, 'placeholder', $values['placeholder'] ?? null);
                break;

            case 'taxonomy':
                $this->setStringOpt($opts, 'taxonomy', $values['taxonomy'] ?? null);
                $this->setBoolOpt($opts, 'multiple', $values['multiple'] ?? null);
                $this->setStringOpt($opts, 'placeholder', $values['placeholder'] ?? null);
                break;

            case 'user':
                $this->setStringOpt($opts, 'placeholder', $values['placeholder'] ?? null);
                break;

            case 'menu':
                $this->setStringOpt($opts, 'placeholder', $values['placeholder'] ?? null);
                break;

            case 'oembed':
                $this->setStringOpt($opts, 'placeholder', $values['placeholder'] ?? null);
                break;

            case 'wysiwyg':
                $this->setStringOpt($opts, 'toolbar', $values['toolbar'] ?? null);
                break;
        }

        return $opts;
    }

    /**
     * Adds nested `fields` or `sections` to the field config based on type.
     *
     * The $values array is the flat form values from the Section's values object.
     * For tabs and repeater, nested fields are stored as Section[] under `fields`
     * (a children-type field in the field-type YAML with handle `fields`).
     */
    private function buildNestedFieldsForConfig(array &$field, string $type, array $values): void
    {
        switch ($type) {
            case 'tabs':
                // `fields` children-type field → nested Section[] → YAML fields array.
                // `fields` is a required property on tabs fields in the schema, so
                // we always write it (even if empty).
                // Fallback to legacy `tabsFields` handle for content-type forms.
                $tabEntries = $values['fields'] ?? $values['tabsFields'] ?? [];
                $field['fields'] = is_array($tabEntries)
                    ? $this->transformFieldsToConfig($tabEntries)
                    : [];
                break;

            case 'repeater':
                // `fields` children-type field → nested Section[] → YAML fields array.
                // `fields` is a required property on repeater fields in the schema.
                // Fallback to legacy `repeaterFields` handle for backward compatibility.
                $repEntries = $values['fields'] ?? $values['repeaterFields'] ?? [];
                $field['fields'] = is_array($repEntries)
                    ? $this->transformFieldsToConfig($repEntries)
                    : [];
                break;

            case 'tab':
                // Individual tab inside a `tabs` group — has nested fields when present.
                $tabEntries = $values['fields'] ?? [];
                if (is_array($tabEntries) && !empty($tabEntries)) {
                    $field['fields'] = $this->transformFieldsToConfig($tabEntries);
                }
                break;

            case 'sections':
            case 'section-picker':
                // A `sections` field may store a list of section handle strings
                // (schema SectionsField and SectionPickerField both carry it).
                $sectionsList = $values['sections'] ?? [];
                if (is_array($sectionsList) && !empty($sectionsList)) {
                    $field['sections'] = array_values(
                        array_filter($sectionsList, fn($h) => is_string($h) && $h !== '')
                    );
                }
                break;

            case 'children':
                $multiple = $values['multiple'] ?? null;
                if ($multiple !== null && $multiple !== '') {
                    $field['multiple'] = $this->toBool($multiple);
                }
                // childrenSections entries come in two shapes:
                //   (a) Handle-reference: {sectionHandle:'hero'} → write string 'hero'
                //   (b) child-section instance: {handle:'child-section', values:{label,...,fields}} → reconstruct inline object
                //   (b-legacy) Old inline object: {label:'...', handle:'...'} → preserve as-is (backward compat)
                // Both shapes must survive the round-trip unchanged.
                $sectEntries = $values['childrenSections'] ?? [];
                if (is_array($sectEntries) && !empty($sectEntries)) {
                    $sections = [];
                    foreach ($sectEntries as $s) {
                        $stripped = $this->stripId($s);
                        if (isset($stripped['sectionHandle'])) {
                            // Shape (a): bare handle reference
                            $handle = $stripped['sectionHandle'];
                            if (is_string($handle) && $handle !== '') {
                                $sections[] = $handle;
                            }
                        } elseif (($stripped['handle'] ?? '') === 'child-section' && isset($stripped['values'])) {
                            // Shape (b): child-section instance → reconstruct inline section object.
                            // Values contain the fields the user filled in via the child-section form
                            // (label, handle, category, description, fields). The other metadata
                            // (templatePath, image, icon) is in values after a pure PHP round trip,
                            // or in lostValues after React reconciliation, since the child-section
                            // form has no input for it: read values first, lostValues second, as
                            // transformFieldEntryToConfig() does for a field entry. The inline
                            // section's other own keys come back from lostValues verbatim
                            // (pds-4.5-review M1).
                            $lostVals = is_array($stripped['lostValues'] ?? null) ? $stripped['lostValues'] : [];
                            $vals     = (is_array($stripped['values'] ?? null) ? $stripped['values'] : []) + $lostVals;
                            $inlineSection = [];
                            foreach (['label', 'handle', 'description', 'category', 'templatePath', 'image', 'icon'] as $metaKey) {
                                $this->setIfPresent($inlineSection, $metaKey, $vals[$metaKey] ?? null);
                            }
                            // Convert fields from Section[] back to YAML field configs
                            $fieldEntries = $vals['fields'] ?? [];
                            if (is_array($fieldEntries) && !empty($fieldEntries)) {
                                $inlineSection['fields'] = $this->transformFieldsToConfig($fieldEntries);
                            }
                            $inlineSection = $this->writeBackEntryOrphans($inlineSection, $lostVals, self::INLINE_SECTION_TRANSFORMED_KEYS, []);
                            if (!empty($inlineSection)) {
                                $sections[] = $inlineSection;
                            }
                        } elseif (isset($stripped['label']) || (isset($stripped['handle']) && $stripped['handle'] !== 'child-section')) {
                            // Shape (b-legacy): old inline section object (pre-cef-5-3 data) — preserve as-is
                            // for backward compatibility with any data saved before this fix.
                            $sections[] = $stripped;
                        }
                    }
                    if (!empty($sections)) {
                        $field['sections'] = array_values($sections);
                    }
                }
                break;
        }
    }

    // =========================================================================
    // Config → Editor: field transformation
    // =========================================================================

    /**
     * Transforms an array of YAML field configs into Section objects for the editor.
     *
     * Each Section has `handle` = the field type (e.g. "number") and `values`
     * containing the flat form values keyed by direct handles.
     */
    private function transformFieldsToEditor(array $fields): array
    {
        $sections = [];
        foreach ($fields as $field) {
            if (!is_array($field)) {
                continue;
            }
            $fieldType = $field['type'] ?? '';
            $values    = $this->buildFieldValues($field);
            $entry     = [
                'id'     => $this->generateId(),
                'handle' => $fieldType,
                'values' => $values,
            ];
            // The field config's keys the transform does not read go to the
            // entry's lostValues, so the save writes them back whether or not
            // the editor mounted. Before pds-4.5-2 they were dropped here and
            // the next save deleted them from the file (pds-4.5-review M1).
            $orphans = $this->untransformedEntryKeys($field, self::FIELD_TRANSFORMED_KEYS, $this->fieldFormHandles());
            if (!empty($orphans)) {
                $entry['lostValues'] = $orphans;
            }
            $sections[] = $entry;
        }
        return $sections;
    }

    /**
     * Builds the flat values object for a YAML field config.
     *
     * Produces the structure the React editor expects in a Section's `values`:
     * direct-handle form values including nested tabs for adornment and arrays
     * for validation and options repeaters.
     */
    private function buildFieldValues(array $field): array
    {
        $values = [];

        // ── Base properties ───────────────────────────────────────────────────
        // Note: `type` is NOT written to values — it's represented by the Section
        // handle. Writing it here would be incorrect for the new architecture.
        $this->setIfPresent($values, 'label', $field['label'] ?? null);
        $this->setIfPresent($values, 'handle', $field['handle'] ?? null);
        $this->setIfPresent($values, 'description', $field['description'] ?? null);

        if (isset($field['triggersPreviewRefresh'])) {
            $values['triggersPreviewRefresh'] = $field['triggersPreviewRefresh'] ? 'true' : 'false';
        }

        // ── showWhen ─────────────────────────────────────────────────────────
        if (isset($field['showWhen']) && is_array($field['showWhen'])) {
            $values['showWhenField'] = $field['showWhen']['field'] ?? '';
            $values['showWhenValue'] = $field['showWhen']['value'] ?? '';
        }

        // ── Adornment (stored as TaggedTabsValue) ─────────────────────────────
        if (isset($field['adornment']) && is_array($field['adornment'])) {
            $adornment = $field['adornment'];
            $values['adornment'] = [
                '__kind' => 'tabs',
                'pre'    => [
                    'adornmentPreIcon' => $adornment['pre']['icon'] ?? '',
                    'adornmentPreText' => $adornment['pre']['text'] ?? '',
                ],
                'post'   => [
                    'adornmentPostIcon' => $adornment['post']['icon'] ?? '',
                    'adornmentPostText' => $adornment['post']['text'] ?? '',
                ],
            ];
        }

        // ── Validation sub-repeater ──────────────────────────────────────────
        $validation = $field['validation'] ?? [];
        if (is_array($validation) && !empty($validation)) {
            $values['validation'] = $this->transformValidationToEditor($validation);
        }

        // ── Type-specific options ─────────────────────────────────────────────
        $type    = $field['type'] ?? '';
        $options = $field['options'] ?? [];
        if (!is_array($options)) {
            $options = [];
        }

        $this->unflattenTypeOptionsToEditor($values, $type, $options, $field);

        return $values;
    }

    /**
     * Transforms YAML validation rules back into editor sub-repeater entries.
     */
    private function transformValidationToEditor(array $rules): array
    {
        $entries = [];
        foreach ($rules as $rule) {
            if (!is_array($rule)) {
                continue;
            }
            $entry = ['_id' => $this->generateId()];
            $this->setIfPresent($entry, 'type', $rule['type'] ?? null);
            $this->setIfPresent($entry, 'message', $rule['message'] ?? null);

            $ruleType = $rule['type'] ?? '';
            if ($ruleType === 'minLength' && isset($rule['value'])) {
                $entry['minLengthValue'] = $rule['value'];
            } elseif ($ruleType === 'maxLength' && isset($rule['value'])) {
                $entry['maxLengthValue'] = $rule['value'];
            }

            $entries[] = $entry;
        }
        return $entries;
    }

    /**
     * Unflattens type-specific options from the YAML config into the editor
     * values object using direct handles.
     *
     * Each field-type YAML uses direct handles (e.g. `min` for number) so the
     * $values array is written using those same keys. The $field parameter
     * provides access to the full YAML field config for nested fields.
     */
    private function unflattenTypeOptionsToEditor(array &$values, string $type, array $options, array $field): void
    {
        switch ($type) {
            case 'number':
                $this->setEditorOpt($values, 'min', $options['min'] ?? null);
                $this->setEditorOpt($values, 'max', $options['max'] ?? null);
                $this->setEditorOpt($values, 'step', $options['step'] ?? null);
                break;

            case 'textarea':
                $this->setEditorOpt($values, 'minLength', $options['minLength'] ?? null);
                $this->setEditorOpt($values, 'maxLength', $options['maxLength'] ?? null);
                break;

            case 'range':
                $this->setEditorOpt($values, 'min', $options['min'] ?? null);
                $this->setEditorOpt($values, 'max', $options['max'] ?? null);
                $this->setEditorOpt($values, 'step', $options['step'] ?? null);
                $this->setEditorBoolOpt($values, 'dual', $options['dual'] ?? null);
                $this->setEditorOpt($values, 'defaultValue', $options['defaultValue'] ?? null);
                $this->setEditorOpt($values, 'defaultMin', $options['defaultMin'] ?? null);
                $this->setEditorOpt($values, 'defaultMax', $options['defaultMax'] ?? null);
                break;

            case 'select':
                $this->setEditorBoolOpt($values, 'multiple', $options['multiple'] ?? null);
                $this->setEditorOpt($values, 'display', $options['display'] ?? null);
                $this->setEditorBoolOpt($values, 'searchable', $options['searchable'] ?? null);
                if (!empty($options['options'])) {
                    $values['options'] = $this->addIds($options['options']);
                }
                break;

            case 'radio':
                if (!empty($options['options'])) {
                    $values['options'] = $this->addIds($options['options']);
                }
                break;

            case 'checkbox':
                if (!empty($options['options'])) {
                    $values['options'] = $this->addIds($options['options']);
                }
                break;

            case 'button-group':
                $this->setEditorOpt($values, 'display', $options['display'] ?? null);
                $this->setEditorBoolOpt($values, 'multiple', $options['multiple'] ?? null);
                $this->setEditorOpt($values, 'svgPath', $options['svgPath'] ?? null);
                if (!empty($options['options'])) {
                    $values['options'] = $this->addIds($options['options']);
                }
                break;

            case 'color':
                $this->setEditorBoolOpt($values, 'swatchesOnly', $options['swatchesOnly'] ?? null);
                $this->setEditorBoolOpt($values, 'freeform', $options['freeform'] ?? null);
                $this->setEditorOpt($values, 'svgPath', $options['svgPath'] ?? null);
                if (!empty($options['swatches'])) {
                    $values['swatches'] = $this->addIds($options['swatches']);
                }
                break;

            case 'calendar':
                $this->setEditorOpt($values, 'format', $options['format'] ?? null);
                break;

            case 'time':
                $this->setEditorOpt($values, 'format', $options['format'] ?? null);
                break;

            case 'datetime':
                $this->setEditorOpt($values, 'format', $options['format'] ?? null);
                break;

            case 'date-range':
                $this->setEditorOpt($values, 'format', $options['format'] ?? null);
                break;

            case 'icon':
                $this->setEditorOpt($values, 'svgPath', $options['svgPath'] ?? null);
                $this->setEditorBoolOpt($values, 'searchable', $options['searchable'] ?? null);
                if (!empty($options['icons'])) {
                    $values['icons'] = $this->addIds($options['icons']);
                }
                break;

            case 'tabs':
                $this->setEditorBoolOpt($values, 'showTitle', $options['showTitle'] ?? null);
                // Nested fields stored as Section objects in the `fields` children field
                $tabFields = $field['fields'] ?? [];
                if (is_array($tabFields) && !empty($tabFields)) {
                    $values['fields'] = $this->transformFieldsToEditor($tabFields);
                }
                break;

            case 'repeater':
                $this->setEditorOpt($values, 'maxEntries', $options['maxEntries'] ?? null);
                $this->setEditorOpt($values, 'minEntries', $options['minEntries'] ?? null);
                $this->setEditorBoolOpt($values, 'collapsible', $options['collapsible'] ?? null);
                // Nested fields stored as Section objects in the `fields` children field
                $repFields = $field['fields'] ?? [];
                if (is_array($repFields) && !empty($repFields)) {
                    $values['fields'] = $this->transformFieldsToEditor($repFields);
                }
                break;

            case 'tab':
                // Individual tab inside a `tabs` group — stores nested fields in `fields`.
                $tabFields = $field['fields'] ?? [];
                if (is_array($tabFields) && !empty($tabFields)) {
                    $values['fields'] = $this->transformFieldsToEditor($tabFields);
                }
                break;

            case 'sections':
            case 'section-picker':
                // A `sections` field in the YAML may store a list of section handles.
                $sectionsList = $field['sections'] ?? [];
                if (is_array($sectionsList) && !empty($sectionsList)) {
                    $values['sections'] = $sectionsList;
                }
                break;

            case 'children':
                $multiple = $field['multiple'] ?? null;
                if ($multiple !== null) {
                    $values['multiple'] = $multiple;
                }
                // sections entries come in two shapes:
                //   (a) Bare string (handle reference): 'hero' → {_id:'...', sectionHandle:'hero'}
                //   (b) Inline object ({label, handle, fields, ...}) → wrap as child-section instance
                //       so React can reconcile it against the child-section field-type schema.
                //       Shape (b) is stored as {_id, handle:'child-section', values:{label,handle,...,fields}}.
                // Both shapes must survive the round-trip unchanged.
                $sections = $field['sections'] ?? [];
                if (is_array($sections) && !empty($sections)) {
                    $values['childrenSections'] = array_map(function ($entry) {
                        if (is_string($entry)) {
                            // Shape (a): bare handle string
                            return ['_id' => $this->generateId(), 'sectionHandle' => $entry];
                        } else {
                            // Shape (b): inline section object — wrap as a child-section instance
                            // so React's reconcileValues can match it to the child-section config.
                            // All metadata properties (label, handle, description, category, etc.)
                            // are included in values; category/templatePath/image/icon are extras
                            // that are not in child-section.yaml's schema and will be placed in
                            // lostValues by React reconciliation, but we include them here so the
                            // pure PHP round-trip (no React) also preserves them correctly.
                            $inlineFields = $entry['fields'] ?? [];
                            $wrappedFields = is_array($inlineFields)
                                ? $this->transformFieldsToEditor($inlineFields)
                                : [];
                            $inlineValues = [
                                '_inline' => true,  // marker: loaded from inline YAML section object (not a handle-ref)
                                'fields'  => $wrappedFields,
                            ];
                            foreach (['label', 'handle', 'description', 'category', 'templatePath', 'image', 'icon'] as $metaKey) {
                                if (isset($entry[$metaKey]) && $entry[$metaKey] !== null && $entry[$metaKey] !== '') {
                                    $inlineValues[$metaKey] = $entry[$metaKey];
                                }
                            }
                            $childSection = [
                                '_id'    => $this->generateId(),
                                'handle' => 'child-section',
                                'values' => $inlineValues,
                            ];
                            // The inline section's other own keys travel in the
                            // child-section entry's lostValues, as a field
                            // config's do (pds-4.5-review M1).
                            $orphans = $this->untransformedEntryKeys($entry, self::INLINE_SECTION_TRANSFORMED_KEYS, []);
                            if (!empty($orphans)) {
                                $childSection['lostValues'] = $orphans;
                            }
                            return $childSection;
                        }
                    }, $sections);
                }
                break;

            case 'block-padding':
                if (!empty($options['breakpoints'])) {
                    $values['breakpoints'] = $this->addIds($options['breakpoints']);
                }
                if (!empty($options['presets'])) {
                    $values['presets'] = $this->addIds($options['presets']);
                }
                if (!empty($options['defaults'])) {
                    $values['defaults'] = $this->addIds($options['defaults']);
                }
                break;

            case 'link':
                // types: ['url','page'] → [{_id:'...', value:'url'}, ...]
                $types = $options['types'] ?? [];
                if (is_array($types) && !empty($types)) {
                    $values['types'] = array_map(function ($t) {
                        return ['_id' => $this->generateId(), 'value' => $t];
                    }, $types);
                }
                $anchors = $options['anchors'] ?? [];
                if (!empty($anchors)) {
                    $values['anchors'] = $this->addIds($anchors);
                }
                break;

            case 'address':
                $this->setEditorOpt($values, 'placeholder', $options['placeholder'] ?? null);
                // countries: ['gb','us'] → [{_id:'...', value:'gb'}, ...]
                $countries = $options['countries'] ?? [];
                if (is_array($countries) && !empty($countries)) {
                    $values['countries'] = array_map(function ($code) {
                        return ['_id' => $this->generateId(), 'value' => $code];
                    }, $countries);
                }
                break;

            case 'map':
                $center = $options['defaultCenter'] ?? null;
                if (is_array($center)) {
                    $this->setEditorOpt($values, 'defaultCenterLat', $center['lat'] ?? null);
                    $this->setEditorOpt($values, 'defaultCenterLng', $center['lng'] ?? null);
                }
                $this->setEditorOpt($values, 'defaultZoom', $options['defaultZoom'] ?? null);
                $this->setEditorBoolOpt($values, 'reverseGeocode', $options['reverseGeocode'] ?? null);
                $this->setEditorOpt($values, 'height', $options['height'] ?? null);
                break;

            case 'location':
                $this->setEditorOpt($values, 'placeholder', $options['placeholder'] ?? null);
                // countries: ['gb','us'] → [{_id:'...', value:'gb'}, ...]
                $locCountries = $options['countries'] ?? [];
                if (is_array($locCountries) && !empty($locCountries)) {
                    $values['countries'] = array_map(function ($code) {
                        return ['_id' => $this->generateId(), 'value' => $code];
                    }, $locCountries);
                }
                $locCenter = $options['defaultCenter'] ?? null;
                if (is_array($locCenter)) {
                    $this->setEditorOpt($values, 'defaultCenterLat', $locCenter['lat'] ?? null);
                    $this->setEditorOpt($values, 'defaultCenterLng', $locCenter['lng'] ?? null);
                }
                $this->setEditorOpt($values, 'defaultZoom', $options['defaultZoom'] ?? null);
                $this->setEditorOpt($values, 'height', $options['height'] ?? null);
                break;

            case 'gallery':
                $this->setEditorOpt($values, 'max', $options['max'] ?? null);
                break;

            case 'post-object':
                // post_type: ['posts','pages'] → [{_id:'...', value:'posts'}, ...]
                $postTypes = $options['post_type'] ?? [];
                if (is_array($postTypes) && !empty($postTypes)) {
                    $values['post_type'] = array_map(function ($t) {
                        return ['_id' => $this->generateId(), 'value' => $t];
                    }, $postTypes);
                }
                $this->setEditorOpt($values, 'placeholder', $options['placeholder'] ?? null);
                break;

            case 'taxonomy':
                $this->setEditorOpt($values, 'taxonomy', $options['taxonomy'] ?? null);
                $this->setEditorBoolOpt($values, 'multiple', $options['multiple'] ?? null);
                $this->setEditorOpt($values, 'placeholder', $options['placeholder'] ?? null);
                break;

            case 'user':
                $this->setEditorOpt($values, 'placeholder', $options['placeholder'] ?? null);
                break;

            case 'menu':
                $this->setEditorOpt($values, 'placeholder', $options['placeholder'] ?? null);
                break;

            case 'oembed':
                $this->setEditorOpt($values, 'placeholder', $options['placeholder'] ?? null);
                break;

            case 'wysiwyg':
                $this->setEditorOpt($values, 'toolbar', $options['toolbar'] ?? null);
                break;

            case 'hidden':
                // `value` is stored as a top-level sibling key in the YAML config
                // (not under options:), so it is read from $field directly.
                $this->setEditorOpt($values, 'value', $field['value'] ?? null);
                break;

            case 'shortcode':
                // `placeholder` is a top-level sibling key too (schema
                // ShortcodeField.placeholder), not under options:.
                $this->setEditorOpt($values, 'placeholder', $field['placeholder'] ?? null);
                break;
        }
    }

    // =========================================================================
    // Helpers
    // =========================================================================

    /**
     * Sets $array[$key] = $value only if $value is not null and not empty string.
     */
    private function setIfPresent(array &$array, string $key, mixed $value): void
    {
        if ($value !== null && $value !== '') {
            $array[$key] = $value;
        }
    }

    /**
     * Adds a numeric option to $opts[$key] if the value is not null/empty.
     * Coerces string numerics to int or float.
     */
    private function setNumericOpt(array &$opts, string $key, mixed $value): void
    {
        if ($value === null || $value === '') {
            return;
        }
        $opts[$key] = $this->toNumber($value);
    }

    /**
     * Adds a boolean option to $opts[$key] if the value is not null/empty.
     */
    private function setBoolOpt(array &$opts, string $key, mixed $value): void
    {
        if ($value === null || $value === '') {
            return;
        }
        $opts[$key] = $this->toBool($value);
    }

    /**
     * Adds a string option to $opts[$key] if the value is not null/empty.
     */
    private function setStringOpt(array &$opts, string $key, mixed $value): void
    {
        if ($value === null || $value === '') {
            return;
        }
        $opts[$key] = (string)$value;
    }

    /**
     * Sets an editor entry handle from a config value, if not null.
     */
    private function setEditorOpt(array &$entry, string $key, mixed $value): void
    {
        if ($value !== null && $value !== '') {
            $entry[$key] = $value;
        }
    }

    /**
     * Sets a boolean editor entry handle from a config value as a string
     * ("true"/"false"), if not null. Switch fields in the React editor store
     * their values as strings for showWhen matching compatibility.
     */
    private function setEditorBoolOpt(array &$entry, string $key, mixed $value): void
    {
        if ($value !== null && $value !== '') {
            $entry[$key] = $this->toBool($value) ? 'true' : 'false';
        }
    }

    /**
     * Strips `_id` from all entries in a repeater array recursively.
     * Returns the cleaned array.
     */
    private function stripIds(array $entries): array
    {
        return array_map([$this, 'stripId'], array_values($entries));
    }

    /**
     * Strips `_id` from a single entry. Does not recurse into nested arrays
     * (top-level strip is sufficient for sub-option arrays like select options
     * which don't nest further).
     */
    private function stripId(array $entry): array
    {
        unset($entry['_id']);
        return $entry;
    }

    /**
     * Adds `_id` to each entry in an array. Used when converting from config
     * back to editor format.
     */
    private function addIds(array $entries): array
    {
        return array_map(function ($entry) {
            return array_merge(['_id' => $this->generateId()], $entry);
        }, array_values($entries));
    }

    /**
     * Coerces a value to its appropriate numeric type (int or float).
     * If the value is already numeric, returns it cast appropriately.
     */
    private function toNumber(mixed $value): int|float
    {
        if (is_int($value) || is_float($value)) {
            return $value;
        }
        $str = (string)$value;
        if (strpos($str, '.') !== false) {
            return (float)$str;
        }
        return (int)$str;
    }

    /**
     * Coerces a value to int.
     */
    private function toInt(mixed $value): int
    {
        return (int)$value;
    }

    /**
     * Coerces a value to float.
     */
    private function toFloat(mixed $value): float
    {
        return (float)$value;
    }

    /**
     * Coerces a value to bool. Handles string 'true'/'false' from switch fields.
     */
    private function toBool(mixed $value): bool
    {
        if (is_bool($value)) {
            return $value;
        }
        if ($value === 'true' || $value === '1' || $value === 1) {
            return true;
        }
        return false;
    }

    /**
     * Generates a unique ID for editor repeater entries.
     */
    private function generateId(): string
    {
        if (function_exists('wp_generate_uuid4')) {
            return wp_generate_uuid4();
        }
        return uniqid('sekeditor_', true);
    }
}
