# Evaluator: Fix sections.yaml sections handle

Read the evaluator template at `.claude/templates/evaluator/prompt.md` and follow its instructions.

## Task Context

This task fixes the sections.yaml `sections` handle from `type: hidden` to a proper section picker field type. The fix involves a new React field component, field type registration, YAML config update, and tests.

## Validation Commands

Read commands from `.claude/config/commands.json`. Run the following checks:
- type-check
- lint
- test
- build

## Key Verification Points

1. The `sections.yaml` field type no longer uses `type: hidden` for the sections handle
2. The new field type is registered in `FieldRenderer`'s component registries
3. The new field component uses `ComponentSelectorModal` in multi-select mode
4. Tests cover basic rendering, modal interaction, and onChange callback
5. Build succeeds (the new component is tree-shakeable or always included)
