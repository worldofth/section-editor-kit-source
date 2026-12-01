# Generator Result — cev2-1-1

## What was implemented

Six field-type YAML files were created in `site/web/app/plugins/wp-component-editor/configs/field-types/`, each following the SectionConfig shape. All six share an identical common fields block (label, handle, description, showWhenField, showWhenValue, validation repeater, adornment tabs, triggersPreviewRefresh). Two files include type-specific options after the common block:

- `number.yaml` adds `min`, `max`, and `step` (direct handles, matching `NumberFieldOptions`)
- `textarea.yaml` adds `minLength` and `maxLength` (direct handles, matching `TextareaFieldOptions`)

A new npm script `lint:config:field-types` was added to `package.json` and registered in `.claude/config/commands.json` under key `lint-config-field-types`.

## Files changed

- `site/web/app/plugins/wp-component-editor/configs/field-types/text.yaml` — created; common fields only, canonical reference
- `site/web/app/plugins/wp-component-editor/configs/field-types/email.yaml` — created; common fields only
- `site/web/app/plugins/wp-component-editor/configs/field-types/url.yaml` — created; common fields only
- `site/web/app/plugins/wp-component-editor/configs/field-types/password.yaml` — created; common fields only
- `site/web/app/plugins/wp-component-editor/configs/field-types/number.yaml` — created; common fields + min/max/step
- `site/web/app/plugins/wp-component-editor/configs/field-types/textarea.yaml` — created; common fields + minLength/maxLength
- `package.json` — added `lint:config:field-types` script
- `.claude/config/commands.json` — registered `lint-config-field-types` command

## Deviations

None. The prompt was followed exactly:

- No `type` field in any YAML (type is implicit from the file itself)
- Type-specific option handles use direct names (`min` not `numberMin`, `minLength` not `textareaMinLength`)
- Adornment and validation sub-field handles remain namespace-prefixed (`adornmentPreIcon`, `minLengthValue`, etc.) as specified
- All six belong to category `Text`
- Icons match the suggested assignments from the prompt

## Round-trip verification

- `text`, `email`, `url`, `password`: no type-specific options in TypeScript interfaces — common fields only, confirmed complete
- `number`: showcase uses `min`, `max`, `step` under `options` — all three present in `number.yaml` with matching direct handles
- `textarea`: showcase uses `minLength`, `maxLength` under `options` — both present in `textarea.yaml` with matching direct handles
- Adornment (pre/post icon/text): showcase `price` field demonstrates adornment usage — tabs structure with `adornmentPreIcon`, `adornmentPreText`, `adornmentPostIcon`, `adornmentPostText` covers all four sub-fields
- Validation repeater: showcase uses `required` and `email` rule types — all four options (required, email, minLength, maxLength) present with showWhen guards for length values

## Lessons applied

No lessons were prescribed for this task.
