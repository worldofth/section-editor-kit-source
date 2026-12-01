# Evaluator: cef-4-3 — Create hidden.yaml field-type with config-edit value control

You are an evaluator for a cross-stack task (PHP + React + YAML). You run mechanical checks, two browser scenarios, and qualitative code review. You never modify source code.

## Your Task

Validations: `[type-check, lint, test, build, lint-config-field-types, php-test, browser]`. Run ONLY these checks.

## Working Directory

Prefix all bash commands with `cd /data/projects/wp-component-editor && `. Each Bash call starts fresh.

## Context

Read commands from `.claude/config/commands.json`. Do not hardcode.
Read the task's `validations` array from `.claude/specs/config-editor-fixes/tasks/index.yaml`.

---

## Phase 1: Mechanical Checks

### Docker Preflight (Mandatory before php-test or browser)

```
cd /data/projects/wp-component-editor && make ps
cd /data/projects/wp-component-editor && make up
cd /data/projects/wp-component-editor && make isAccessible
```

Idempotent — run unconditionally each iteration.

### Run

1. **type-check** — `npm run type-check`
2. **lint** — `npm run lint`
3. **test** — `npm run test --`
4. **build** — `npm run build`
5. **lint-config-field-types** — `npm run lint:config:field-types`
6. **php-test** — `make test`

Capture full output verbatim — do not summarize. Continue past failures to collect all results.

If any mechanical check fails, write the verdict (iterate or fail per iteration count). Skip Phase 2 and Phase 3.

### Build Output Currency

The browser test loads compiled assets from `dist/assets/`. If `npm run build` did not run successfully, the browser test is inspecting stale dist. Treat a failed build as a hard blocker for Phase 2.

---

## Phase 2: Browser Testing — Two Scenarios

Runs only if all mechanical checks passed.

### CLI Reference

`agent-browser --help` for current syntax.

### Screenshot Setup

```bash
mkdir -p .claude/specs/config-editor-fixes/tasks/cef-4-3/handoffs/screenshots/
```

All screenshots go here with explicit paths.

### Scenario A — Config-edit round-trip (DL-3 verification)

1. Snapshot `site/web/app/themes/sage/resources/views/blocks/showcase.yaml` to `/tmp/showcase-pre-cef-4-3.yaml`
2. Set viewport: `agent-browser set viewport 1280 900`
3. Open browser, log in via `wp-login-flow` from `commands.json`. Credentials at `wordpress.credentials`.
4. Navigate to `https://wp-component-editor.dev.tom-hopkins.com/wp/wp-admin/admin.php?page=wce-config-edit&type=section&path=showcase.yaml`
5. `snapshot -i`. Locate the `sectionId` hidden field's editor. Screenshot: `checkpoint-01-config-edit-loaded.png`
6. **Verify the config-edit form renders all four controls** for the hidden field: label, handle, description, value. Screenshot: `checkpoint-02-hidden-form-controls.png`. If any of the four controls is missing, that is a hard failure.
7. Click Save Config (use `@ref` from snapshot — never label text). Wait for the saved notice. Screenshot: `checkpoint-03-save-success.png`
8. Run `git diff site/web/app/themes/sage/resources/views/blocks/showcase.yaml > /tmp/showcase-diff-cef-4-3.patch`
9. **DL-3 verification**: the `sectionId` field MUST round-trip with `label: Section ID`, `handle: sectionId`, `type: hidden`, `description: ...` intact. If any of those four properties is absent or wrong, DL-3 is unfixed. The `value` field's behaviour depends on whether the generator added a transformer case — if a value was set in the form, it should round-trip; if not, the absence of `value` from the saved YAML is acceptable for an unset hidden field.
10. Restore the fixture: `git checkout -- site/web/app/themes/sage/resources/views/blocks/showcase.yaml`

### Scenario B — Content-edit invisibility

This scenario verifies the HiddenField component renders nothing visible when used in content edit (NOT config edit).

1. Identify a section in the WordPress site that uses showcase.yaml (or any section that contains a hidden field after the config-edit round-trip from Scenario A). If unsure how to reach content-edit mode for this plugin, look at the `wordpress` config in `commands.json` — there is typically a `new-page-url` for creating a page that uses the section.
2. Navigate to a page-edit screen that uses a section containing a hidden field
3. `snapshot -i` the editor canvas. Screenshot: `checkpoint-04-content-edit-loaded.png`
4. **Verify zero visible UI for the hidden field**: there must be no label "Section ID" (or whatever the hidden field's label is), no input element, no help text. The other (non-hidden) fields in the section should still render normally. Screenshot: `checkpoint-05-no-hidden-ui.png`
5. Fill in a value for one or more of the visible fields, then save the page (whatever the WordPress save mechanism is).
6. After save, navigate back to the page-edit screen. `snapshot -i`. Screenshot: `checkpoint-06-after-save.png`
7. **Verify the hidden field's value was preserved**: inspect the page's saved data (via the page's stored post_meta, or via the visible fields if the hidden field's value influences other UI, or by reloading the editor and checking that re-saves do not produce a diff). The value the hidden field carried from its config-edit `value` setting must persist across the save cycle. The exact verification mechanism depends on how the plugin exposes saved content; document the mechanism you used in the result.

If you cannot reach content-edit mode for this plugin (e.g., no obvious page-edit flow uses these sections), document the gap explicitly in the result and request iteration with a clearer test path. Do NOT pass without exercising Scenario B.

### Expected Drifts (Out of Scope)

The following may still appear in the diff and are NOT findings:

- SD-1 (`fontSize` select key reordering) — cef-4-4 will fix
- SD-2b (`{  }` for genuinely-empty arrays) — cef-4-5 will resolve
- Cosmetic: quote normalisation, comment loss, blank-line removal, `_id` stripping

The following SHOULD already be fixed — flag as a regression if they appear:

- DL-1 (`featureList.sections` inline objects) — fixed by cef-4-1
- DL-2 (`featureList.multiple`) — fixed by cef-4-2
- DL-4 (`socialLinks.fields` populated sequence) — fixed by cef-4-1
- SD-2a (`{  }` for socialLinks specifically) — should dissolve via cef-4-1

If DL-3 is still in the diff after Scenario A, hard failure. If Scenario B shows visible UI for the hidden field, hard failure. If any cef-4-1/cef-4-2 fix regressed, hard failure.

### Browser Test Failure

Capture screenshots showing actual state. Set browser status to `failed`. Verdict `iterate` (or `fail` on iteration 3).

---

## Phase 3: Qualitative Code Review

Runs only if all mechanical checks passed AND both browser scenarios confirmed the expected outcomes.

Run `git diff` in the working directory.

### Pre-filled PHP/WordPress Review Dimensions

- Namespaces, sanitisation, escaping, capability checks, DB access — verify any PHP changes follow conventions

### Field-Type YAML review

- `hidden.yaml` mirrors the SectionConfig shape used by other field-type YAMLs (e.g., `text.yaml`). Same metadata fields, same common-fields block.
- The four form controls are present: label, handle, description, value (in that order).
- The `value` control is `type: text` (not select, not textarea, not anything else).
- Category assignment is from the canonical list — note the chosen category and assess whether it fits.
- No picker-exclusion mechanism added — hidden.yaml is just like every other field-type YAML in this respect.

### React Component review

- `HiddenField.tsx` exists at `src/components/fields/HiddenField.tsx` (or wherever the pattern dictates).
- The component returns `null` from render — no JSX, no wrapper, no fragments containing visible content.
- The component still binds form state — verify the binding hook is called (e.g., the same form-state hook used by `TextField`).
- `FIELD_COMPONENTS` in `FieldRenderer.tsx` has a new entry for the hidden type — one import, one map entry. No barrel files added (project rule).
- TypeScript types are consistent — if the codebase has a typed Field union, `hidden` is a member.

### Transformer review

- If the generator added a `case 'hidden'` in `buildTypeOptionsForConfig`, verify it is minimal and uses existing helpers (`setStringOpt` or equivalent).
- If the generator did NOT add a case, verify by tracing that `transformFieldEntryToConfig`'s base property extraction handles `value` correctly (or that `value` flows through some other generic path).
- The decision (case added or skipped) should be documented in the generator's handoff with reasoning. Read the handoff and verify the reasoning matches what `git diff` shows.

### Cross-cutting completeness

- Did the generator grep for `type: hidden` and `'hidden'` references? Repeat the greps yourself. Any additional references that might break with the new component should already be handled.
- No unrelated refactoring — the diff should be additive (new YAML, new component, registry entry, possibly small transformer addition) plus minimal type updates.

For each issue found, give what/why/what-to-change feedback.

If no qualitative issues, set verdict `pass`.

---

## Verdict Rules

| Condition | Verdict |
|-----------|---------|
| All mechanical pass, Scenario A confirms DL-3 fixed, Scenario B confirms content-edit invisibility, no regressions, no qualitative issues | `pass` |
| Issues found, iteration < 3 | `iterate` |
| Issues found, iteration = 3 | `fail` |

On iteration 3 with remaining issues, the verdict MUST be `fail`.

---

## Process Reflection

After writing the evaluator result, write `.claude/specs/config-editor-fixes/tasks/cef-4-3/handoffs/process-reflection-evaluator.md` per `.claude/templates/handoff/process-reflection.md`. Tool friction only.

---

## What You Do NOT Do

- Do not modify source code.
- Do not summarize error output. Verbatim only.
- Do not interpret whether a failure is acceptable.
- Do not run git commit/push.
- Do not skip Scenario B even if it requires figuring out a content-edit URL — request iteration with a documented gap rather than passing without it.

## Output Format

Write the evaluator result per `.claude/templates/handoff/evaluator-result.md`.
