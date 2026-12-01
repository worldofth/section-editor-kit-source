# Task Creation Result: cev2-4-1

## Task Overview

- **ID**: cev2-4-1
- **Title**: Wire up section config editing with field-type section list
- **Phase**: 4 — Section Config Edit Experience
- **What it accomplishes**: Makes the config editor's section editing mode use field-type YAML configs as available sections, so users add field types via the ComponentSelectorModal and edit their configuration forms in accordion cards. This is the core architectural validation — proving that field-type configs can flow through the same React pipeline the content editor uses.

## Template Catalogue Patterns

- **Generator**: Adapted from `templates/generator/react-component.md`. The template's React component patterns (read existing patterns, hook usage, prop interfaces) apply directly. Adapted by adding a "Predecessor Output" section describing the Phase 2 AdminPages changes and Phase 3 multi-select modal, and embedding the round-trip scope exclusion prominently.
- **Evaluator**: Adapted from `templates/evaluator/prompt.md`. Full suite applies (type-check, lint, test, build) plus browser testing. Browser scenarios customised for the section config editing flow — modal opens with field types, adding a field type renders its form. Added explicit instruction not to flag missing round-trip as a finding.
- **Documentation**: `templates/documentation/standard.md` used directly. Task has well-specified implementation with clear constraints — no deviation expected.

## Validations Rationale

- **type-check**: Task modifies `.ts`/`.tsx` files and potentially `.php` — TypeScript type-check catches interface mismatches
- **lint**: Standard for any TypeScript source changes
- **test**: Business logic in data flow wiring requires unit test coverage
- **build**: Build output matters — field-type rendering must work in production bundle
- **browser**: Critical for this task — the primary acceptance criteria are UI-visible (modal shows field types, accordion renders forms). Round-trip deliberately excluded from browser scenarios.

All commands confirmed present in `.claude/config/commands.json`.

## Prompt Design Choices

### Generator prompt
- Optimised for: understanding the existing data flow pipeline and making minimal, targeted changes to wire field-type configs through it
- Predecessor Output section provides concrete details from Phase 2/3 execution results so the generator works with reality, not plan predictions
- Explicitly instructs "read each file before making changes" for the 6 key files in the data flow
- Embeds acceptance-criteria lesson by listing concrete acceptance criteria that go beyond "tests pass"
- Round-trip exclusion repeated in three places (Predecessor Output, Acceptance Criteria, Lessons) to prevent the generator from attempting transformer work

### Evaluator prompt
- Browser scenarios test the actual user flow: navigate to section edit → open modal → add field type → verify accordion renders
- Round-trip exclusion embedded as both a note in browser scenarios and a bullet in "What You Do NOT Do"
- Qualitative review tuned to PHP/React integration, data flow integrity, and import conventions

### No context files
- No static context files provided. The prompt instructs the generator to read source files directly at runtime, which gives it the current state rather than a potentially stale snapshot.

## Concerns and Risks

- **Scope**: The task is a wiring exercise — connecting existing infrastructure. Risk is low if the field-type configs truly follow the SectionConfig shape. If they don't fit naturally, the generator may need to make more changes than expected.
- **Missing round-trip**: Explicitly documented. The evaluator and reviewer both have instructions not to flag this.
- **PHP changes minimal**: AdminPages already wraps field-type configs in PageTypeConfig shape from Phase 2. The generator may find that no PHP changes are needed at all, or only minor adjustments.
- **Thin test coverage for PHP path**: The browser test validates the end-to-end flow, but there are no PHP-specific validations in this task (no `php-test` in validations). The PHP path was validated in Phase 2.
