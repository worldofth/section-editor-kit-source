# Task Creation Result: cev2-4-2

## Task Overview

- **ID**: cev2-4-2
- **Title**: Recursive nesting for tabs and repeater field types
- **Phase**: 4 — Section Config Edit Experience
- **What it accomplishes**: Enables recursive field-type nesting within tabs and repeater field types. Users can add a tabs or repeater field type, then within each tab or repeater use the field-type picker to add nested field types. This validates assumption A3 from the spec (recursive nesting works for tabs/repeater in config editing).

## Template Catalogue Patterns

- **Generator**: Adapted from `templates/generator/react-component.md`. The template's React component patterns apply directly — the work is pure React component nesting. Adapted by adding a Predecessor Output section pointing to cev2-4-1 results, and detailed guidance on the ChildrenField recursion pattern and YAML structure changes needed.
- **Evaluator**: Adapted from `templates/evaluator/prompt.md`. Full suite (type-check, lint, test, build) plus browser testing. Browser scenarios customised for recursive nesting — add tabs, add fields within tabs, verify rendering at 2 levels. Round-trip exclusion carried forward from cev2-4-1.
- **Documentation**: `templates/documentation/standard.md` used directly.

## Validations Rationale

- **type-check**: Task modifies `.tsx` files and YAML configs — type-check catches interface mismatches
- **lint**: Standard for TypeScript source changes
- **test**: Recursive rendering requires test coverage for nesting correctness
- **build**: Recursive components must work in production bundle
- **browser**: Critical — the acceptance criteria require visual verification of recursive nesting at multiple levels

All commands confirmed in `.claude/config/commands.json`.

## Prompt Design Choices

### Generator prompt
- Optimised for: understanding the existing ChildrenField recursion pattern and replicating it for config editor context
- Does NOT hardcode what cev2-4-1 built — instead instructs the generator to read the cev2-4-1 handoff and current code state before starting
- Provides detailed guidance on the tabs vs repeater distinction (tabs have per-tab structure with label/handle plus nested fields; repeater is simpler with just a subfield list)
- Instructs reading 3 key recursion files (ChildrenField, ComponentList, RepeaterField) before making changes
- Emphasises backwards compatibility — these are shared components used by the content editor

### Evaluator prompt
- Browser scenarios specifically test recursive nesting depth (add tabs → add fields within tabs → verify rendering)
- DnD context isolation is a qualitative review focus area — each nesting level must have independent drag context
- YAML structure correctness added as review dimension

### No context files
- Same rationale as cev2-4-1: runtime reads give current state rather than stale snapshots. Especially important here since this task depends on cev2-4-1's output.

## Concerns and Risks

- **Dependency on cev2-4-1**: This task's approach depends heavily on how cev2-4-1 structured the data flow. The prompt compensates by instructing the generator to read cev2-4-1 results first.
- **YAML structure uncertainty**: The exact field type needed in tabs.yaml and repeater.yaml to trigger recursive rendering depends on the current code. The prompt gives guidance but the generator must determine the correct approach from the code.
- **Tabs complexity**: Tabs have a more complex structure than repeater (per-tab metadata plus nested fields). The generator may need to create a more complex YAML structure or adjust component rendering.
- **No prescribed lessons**: No lessons are prescribed for this task. The acceptance-criteria lesson from cev2-4-1 carries forward implicitly through the browser testing requirement.
