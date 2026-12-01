---
title: "Validation Flow: Error Detection and Display"
type: sequence
status: implemented
created: 2026-02-06
updated: 2026-03-12
spec: sections-field
changelog:
  - date: 2026-02-06
    reason: Initial creation from codebase analysis
  - date: 2026-02-13
    reason: "Add showWhen skip logic and tabs field recursion to validateSectionsRecursive"
  - date: 2026-03-12
    reason: "Update for sf-6-1: Bulk validation entry point changed from validateSectionsRecursive(sections) to validateTopLevelFields(config.fields, values). Single-field validation uses getFieldConfig() from ConfigContext instead of findFieldConfigByPath()."
---

# Validation Flow: Error Detection and Display

Validation is non-blocking: errors display inline as warnings but never prevent editing or saving. There are two validation triggers: a debounced bulk validation that runs on every values change, and a single-field validation that runs on blur. Both produce `ValidationError[]` stored in context and queried by path at render time.

## Bulk Validation (Debounced on State Change)

```mermaid
sequenceDiagram
    autonumber
    participant ESCtx as EditorStateContext
    participant VCtx as ValidationProvider
    participant Timer as Debounce Timer
    participant TopLevel as validateTopLevelFields()
    participant Recursive as validateSectionsRecursive()
    participant Rules as validateRule()
    participant State as errors state

    ESCtx->>VCtx: values changed (new reference)

    Note over VCtx,Timer: useEffect triggers on values change

    VCtx->>Timer: clearTimeout(previous)
    VCtx->>Timer: setTimeout(validateAll, 100ms)

    Timer->>VCtx: 100ms elapsed, fire validateAll()
    VCtx->>+TopLevel: validateTopLevelFields(config.fields, values)

    loop For each field in config.fields
        Note over TopLevel: Build fieldPath = [fieldHandle]

        alt Field has showWhen condition
            TopLevel->>TopLevel: Check sibling value in root values record
            Note over TopLevel: If sibling mismatch, skip field (continue)
        end

        alt Field has validation rules (primitive)
            loop For each validation rule
                TopLevel->>+Rules: validateRule(value, rule, path)
                alt rule.type === 'required'
                    Rules->>Rules: Check value !== undefined/null/''
                else rule.type === 'email'
                    Rules->>Rules: Check regex /^[^\s@]+@[^\s@]+\.[^\s@]+$/
                else rule.type === 'minLength'
                    Rules->>Rules: Check string length >= rule.value
                else rule.type === 'maxLength'
                    Rules->>Rules: Check string length <= rule.value
                end
                Rules-->>-TopLevel: ValidationError or null
            end
        end

        alt Field is sections type
            TopLevel->>+Recursive: validateSectionsRecursive(sections,<br/>field.sections, [fieldHandle])
            Note over Recursive: Recurse through sections with<br/>path prefixed by sections field handle
            Recursive-->>-TopLevel: ValidationError[]
        end

        alt Field is children type with Section[] value
            TopLevel->>+Recursive: validateSectionsRecursive(childSections,<br/>field.sections, [fieldHandle])
            Recursive-->>-TopLevel: ValidationError[]
        end

        alt Field is tabs type with TabsValue
            loop For each tab config in field.fields
                Note over TopLevel: Resolve tabValues from TabsValue[tabHandle]
                loop For each field in tab config
                    alt Tab field has showWhen condition
                        TopLevel->>TopLevel: Check tab-local sibling value<br/>matches showWhen.value
                        Note over TopLevel: If mismatch, skip tab field (continue)
                    end
                    alt Tab field has validation rules
                        TopLevel->>+Rules: validateRule(tabFieldValue, rule, tabFieldPath)
                        Rules-->>-TopLevel: ValidationError or null
                    end
                end
            end
        end
    end

    TopLevel-->>-VCtx: ValidationError[]
    VCtx->>State: setErrors(allErrors)

    Note over State: Components re-render with new errors
```

## Single-Field Validation (On Blur)

```mermaid
sequenceDiagram
    autonumber
    participant Field as TextField / EmailField
    participant Body as ComponentBody
    participant VCtx as ValidationProvider
    participant CCtx as ConfigContext
    participant Rules as validateRule()
    participant State as errors state

    Field->>Body: onBlur event
    Body->>VCtx: validateSingleField(path, value)

    VCtx->>+CCtx: getFieldConfig(path)
    Note over CCtx: Navigate config.fields tree using<br/>path segments to resolve field config
    CCtx-->>-VCtx: fieldConfig (with validation rules)

    alt No validation rules on this field
        VCtx->>State: Remove existing errors for this path
    else Has validation rules
        loop For each rule
            VCtx->>+Rules: validateRule(value, rule, path)
            Rules-->>-VCtx: ValidationError or null
        end
        VCtx->>State: Replace errors at this path with new results
        Note over State: filter(e => !pathsEqual(e.fieldPath, path))<br/>then append new errors
    end
```

## Error Display at Render Time

```mermaid
sequenceDiagram
    autonumber
    participant Body as ComponentBody
    participant VCtx as ValidationProvider
    participant FR as FieldRenderer
    participant TF as TextField / EmailField
    participant FE as FieldErrors

    Body->>VCtx: getErrorsForPath(fieldPath)
    VCtx-->>Body: ValidationError[] (filtered by path equality)

    Body->>FR: errors={fieldErrors}
    FR->>TF: errors={fieldErrors}

    alt errors.length > 0
        TF->>TF: Apply aria-invalid, destructive border styling
        TF->>FE: Render FieldErrors component
        FE->>FE: Display error messages inline<br/>with destructive text color
    else No errors
        TF->>TF: Normal styling, no FieldErrors rendered
    end
```

### Key Points

- **Two-level validation** -- `validateTopLevelFields()` walks `config.fields` to validate the root values record first. For `type: 'sections'` fields, it delegates to `validateSectionsRecursive()` with the sections field handle as the path prefix. This means errors inside sections are prefixed with the sections field handle (e.g., `["sections", 0, "title"]`).

- **Debounced bulk validation** -- `validateAll()` runs 100ms after the last values change. This prevents excessive validation during rapid typing or drag operations while keeping feedback responsive.

- **Single-field validation on blur** -- When a field loses focus, `validateSingleField` uses `getFieldConfig()` from ConfigContext to resolve the field's config by path, then runs only the rules for that specific field. This gives immediate feedback without waiting for the debounce timer.

- **Error replacement, not accumulation** -- Single-field validation removes all existing errors for the path before adding new ones. Bulk validation replaces the entire error array. No stale errors persist.

- **Path-based error matching** -- `getErrorsForPath` does element-wise comparison of `fieldPath` arrays. Components use the same path for `updateField` and error lookup, so there is no translation layer.

- **Four rule types currently** -- `required` checks for empty/null/undefined, `email` checks a regex pattern (only when value is non-empty), `minLength` checks string length against a minimum, `maxLength` checks string length against a maximum. Rules evaluate independently; a field can have multiple errors.

- **showWhen skip in validation** -- If a field defines `showWhen` and the sibling condition is not met, validation is skipped entirely for that field. At the top level, the sibling lookup uses the root values record. At the section level, the sibling lookup uses `section.values`. Inside tabs, the sibling lookup uses the tab-local values record.

- **Tabs field recursion** -- Tabs fields are validated by iterating each tab config, resolving the tab values record from `TabsValue[tabHandle]`, and validating each tab field with appropriate paths. showWhen inside tabs uses the tab-local values for sibling lookup, not the parent values.

- **Non-blocking by design** -- Validation errors never prevent saving. The hidden input syncs regardless of validation state. Errors are visual warnings only.
