<?php

declare(strict_types=1);

namespace SEKEditor\Tests\Support;

/**
 * Mirrors what the config editor's reconcile does to its field entries before
 * HiddenInput.tsx posts them, so a PHP test can build the payload a mounted
 * editor would send.
 *
 * Source of truth: `reconcileSection()` / `reconcileFields()` in
 * src/lib/sectionsDataLayer.ts, run with `preserveLostValues = true`. Each
 * field entry is a Section whose `handle` is the field type, reconciled
 * against that type's form (configs/field-types/{type}.yaml `fields`):
 *
 *  - Step 1: one value per form field, the stored value or the empty default
 *    ('' for scalars, [] for repeater/children/multi-value, a `__kind: tabs`
 *    record for a tabs field); a children field's items are reconciled
 *    against their own section config (the field-type forms for
 *    `sections: fieldTypes`, the inline `tab` / `child-section` forms);
 *  - Step 2: an incoming lostValues key that names an empty scalar form
 *    field is re-applied to it;
 *  - Step 3: every stored value whose key has no form field moves to
 *    lostValues (an empty list is skipped), then the incoming lostValues
 *    that were not re-applied and are not in the stored values are kept.
 *
 * An entry or children item that matches no form is kept, as the client
 * keeps it (pds-4.5-3):
 *  - an entry whose type has no form becomes the client's lost-value stub
 *    `{id, handle, lostValues}` (`lostSectionStub()`: its values and its
 *    lostValues merged, values first, an empty list skipped; no stub when
 *    nothing is left), at the top level (`reconcileSections()`) and inside a
 *    children field (`reconcileFields()`'s children branch);
 *  - a children item that is a handle reference (`{_id, sectionHandle}`,
 *    no `handle`) is kept verbatim, in place (`isHandleReference()`).
 *
 * Not mirrored: re-applying incoming dotted tabs keys (`adornment.pre.x`),
 * which PHP's configToEditor() never delivers.
 */
trait EmulatesFieldEntryReconcile
{
    /**
     * @param list<array<string, mixed>>        $entries Field entries as configToEditor() built them.
     * @param array<string, list<array<string, mixed>>> $forms  Field-type handle => form `fields`.
     * @return list<array<string, mixed>>
     */
    private function reconcileFieldEntries(array $entries, array $forms): array
    {
        $out = [];
        foreach ($entries as $entry) {
            $formFields = $forms[$entry['handle'] ?? ''] ?? null;
            if (is_array($formFields)) {
                $out[] = $this->reconcileFieldEntry($entry, $formFields, $forms);
            } elseif (($entry['handle'] ?? '') !== '' && ($stub = $this->lostSectionStub($entry)) !== null) {
                $out[] = $stub;
            }
        }
        return $out;
    }

    /**
     * The client's lost-value stub for an entry that matches no form
     * (`lostSectionStub()` / `flattenSectionToLostValues()`).
     *
     * @param array<string, mixed> $entry
     * @return array<string, mixed>|null
     */
    private function lostSectionStub(array $entry): ?array
    {
        $lost = [];
        foreach (is_array($entry['values'] ?? null) ? $entry['values'] : [] as $key => $value) {
            if ($value === []) {
                continue;
            }
            $lost[$key] = $value;
        }
        foreach (is_array($entry['lostValues'] ?? null) ? $entry['lostValues'] : [] as $key => $value) {
            if (!array_key_exists($key, $lost)) {
                $lost[$key] = $value;
            }
        }
        if (empty($lost)) {
            return null;
        }
        return ['id' => $entry['id'] ?? $entry['_id'] ?? 'stub', 'handle' => $entry['handle'], 'lostValues' => $lost];
    }

    /**
     * @param array<string, mixed>                      $entry
     * @param list<array<string, mixed>>                $formFields
     * @param array<string, list<array<string, mixed>>> $forms
     * @return array<string, mixed>
     */
    private function reconcileFieldEntry(array $entry, array $formFields, array $forms): array
    {
        $current      = is_array($entry['values'] ?? null) ? $entry['values'] : [];
        $incomingLost = is_array($entry['lostValues'] ?? null) ? $entry['lostValues'] : [];
        $values       = [];
        $lost         = [];
        $byHandle     = [];

        // Step 1
        foreach ($formFields as $field) {
            $handle            = $field['handle'];
            $byHandle[$handle] = $field;
            $stored            = $current[$handle] ?? null;

            if ($field['type'] === 'children') {
                $itemForms = is_string($field['sections'])
                    ? $forms
                    : array_column($field['sections'], 'fields', 'handle');
                $items = [];
                foreach (is_array($stored) ? $stored : [] as $item) {
                    if (is_string($item['sectionHandle'] ?? null) && !array_key_exists('handle', $item)) {
                        $items[] = $item;
                        continue;
                    }
                    $itemForm = $itemForms[$item['handle'] ?? ''] ?? null;
                    if (is_array($itemForm)) {
                        $items[] = $this->reconcileFieldEntry($item, $itemForm, $forms);
                    } elseif (($item['handle'] ?? '') !== '' && ($stub = $this->lostSectionStub($item)) !== null) {
                        $items[] = $stub;
                    }
                }
                $values[$handle] = $items;
            } elseif ($field['type'] === 'tabs') {
                $tabs = ['__kind' => 'tabs'];
                foreach ($field['fields'] as $tab) {
                    $storedTab = is_array($stored[$tab['handle']] ?? null) ? $stored[$tab['handle']] : [];
                    $tabValues = [];
                    foreach ($tab['fields'] as $tabField) {
                        $tabValues[$tabField['handle']] = $storedTab[$tabField['handle']] ?? '';
                    }
                    foreach ($storedTab as $key => $value) {
                        if (!array_key_exists($key, $tabValues)) {
                            $lost["{$handle}.{$tab['handle']}.{$key}"] = $value;
                        }
                    }
                    $tabs[$tab['handle']] = $tabValues;
                }
                $values[$handle] = $tabs;
            } elseif (
                in_array($field['type'], ['repeater', 'block-padding', 'gallery', 'section-picker', 'checkbox'], true)
                || (in_array($field['type'], ['select', 'button-group'], true) && ($field['options']['multiple'] ?? false) === true)
            ) {
                $values[$handle] = $stored ?? [];
            } else {
                $values[$handle] = $stored ?? '';
            }
        }

        // Step 2
        $reapplied = [];
        foreach ($incomingLost as $key => $value) {
            $field = $byHandle[$key] ?? null;
            if ($field === null || in_array($field['type'], ['sections', 'children', 'tabs'], true)) {
                continue;
            }
            if (in_array($values[$key], ['', null, []], true)) {
                $values[$key]    = $value;
                $reapplied[$key] = true;
            }
        }

        // Step 3
        foreach ($current as $key => $value) {
            if (array_key_exists($key, $byHandle) || $value === []) {
                continue;
            }
            $lost[$key] = $value;
        }
        foreach ($incomingLost as $key => $value) {
            if (isset($reapplied[$key]) || array_key_exists($key, $current)) {
                continue;
            }
            $lost[$key] = $value;
        }

        $result = [
            'id'     => $entry['id'] ?? $entry['_id'] ?? 'reconciled',
            'handle' => $entry['handle'],
            'values' => $values,
        ];
        if (!empty($lost)) {
            $result['lostValues'] = $lost;
        }
        return $result;
    }

    /**
     * Field-type forms from the plugin's configs/field-types/*.yaml, keyed
     * by handle, as AdminPages hands them to the editor.
     *
     * @return array<string, list<array<string, mixed>>>
     */
    private function fieldTypeForms(): array
    {
        $forms = [];
        foreach (glob(dirname(__DIR__, 2) . '/configs/field-types/*.yaml') ?: [] as $file) {
            $form = \Symfony\Component\Yaml\Yaml::parseFile($file);
            $forms[$form['handle']] = $form['fields'];
        }
        return $forms;
    }
}
