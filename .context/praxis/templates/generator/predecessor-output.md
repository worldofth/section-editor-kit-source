# Predecessor Output Template

This template defines the structure of a `predecessor-output.md` file — the static-context briefing a generator reads before drafting code that builds on a prior task's work. The file is produced by `create-next-tasks` for any task whose work depends on completed predecessors. It complements (not replaces) the runtime-read discipline: the generator reads this static briefing first, then reads the predecessor's `generator-result-{N}.md` and the actual source files at runtime to confirm nothing has drifted.

## Path Format: ALWAYS Absolute

**Render predecessor file paths with the project-root prefix or an explicit "prepend the project root" instruction.** The generator's working-directory environment varies (especially in worktrees and in cross-plugin tasks where files live under `site/web/app/plugins/<plugin>/`), and project-relative paths force the generator to guess a base directory. Guesses that miss cost a Read retry and a wasted Bash call.

Use one of these two acceptable formats — never plain project-relative:

**Format A (preferred): absolute path verbatim.**

```markdown
`WCEPro\RestController` lives at `/data/projects/wp-component-editor/site/web/app/plugins/wp-component-editor-pro/includes/RestController.php`.
```

**Format B (acceptable): project-relative with explicit prefix instruction.**

```markdown
> All paths in this section are project-relative. Prepend the project root `/data/projects/wp-component-editor/` to resolve them.

`WCEPro\RestController` lives at `site/web/app/plugins/wp-component-editor-pro/includes/RestController.php`.
```

Format A is preferred because it removes the prefix-resolution step entirely — every Read call uses the path as-written. Format B is acceptable when the section enumerates many paths and the prefix would be visually noisy, but the prefix instruction MUST be the first line of the section.

What is NOT acceptable: paths that look project-relative without an explicit prefix instruction. The generator may misread them as worktree-relative, container-relative, or plugin-relative, and burn a Read call to discover the right base.

## Structure

A `predecessor-output.md` file typically contains:

### Header

```markdown
# Predecessor Output for <task-id>

This file captures the verbatim API surface from predecessor tasks <task-id> depends on. Read this before drafting code, then read the actual files at the cited paths to confirm nothing has drifted.
```

### One section per predecessor task

For each predecessor task whose output the current task depends on, include a section:

```markdown
## <predecessor-id>: <one-line summary> — current state

`<class or module name>` lives at `<absolute path>`. After <predecessor-id> it has <one-line shape summary>. <Current task> <does what — extends, replaces, references, etc>; **do not** <common mistake — create a parallel file, etc>.

Verbatim current shape:

\`\`\`<lang>
<verbatim excerpt of the relevant API surface — class declaration, method signatures, key constants, important constructor params>
\`\`\`

<Any non-obvious notes the generator must know — capability nuances, intentional deviations from a base pattern, forward-compat parameters, etc.>
```

Use verbatim code blocks for API surfaces — paraphrasing is a known failure mode (`handoff-runtime-read` lesson). The generator will re-read the actual file at runtime, but the verbatim block in this static briefing pins the expected shape so any drift is immediately visible.

### Deviations from plan (when applicable)

If a predecessor deviated from the spec's original plan, name the deviation explicitly:

```markdown
**Deviation note**: The plan for <predecessor-id> proposed <X>; the predecessor actually implemented <Y> (rationale: <reason from the predecessor's generator-result handoff>). The current task should work with <Y>, not <X>.
```

This is load-bearing — generators that work from the plan rather than reality re-introduce the deviation as a "fix."

### Cross-cutting state references

For tasks that touch shared files (e.g., `Bootstrap.php`, `BootstrapTest.php`, `FieldRenderer.tsx`), include the current line counts, assertion counts, or registration counts that downstream tests pin:

```markdown
**`BootstrapTest.php` assertion-count discipline.** After <prior tasks>, `test_onRegister_registers_*` asserts `assertCount(N, $tables)`. The current task increments this to N+1. Do not assume the original `assertCount(1, ...)` from the spec — the count has drifted with each register-table addition.
```

The drift discipline is what `handoff-runtime-read` is for; restating the current count here pre-empts the most common Phase-N+1 regression.

### VERIFY-AT-RUNTIME claims (when the briefing names a contested or aging claim)

When a predecessor-output briefing names a claim that could plausibly have drifted since the briefing was authored (a wrapper component that "currently" exists, a context provider that "wraps" the consumer, a hook that "is called by" a parent, an import that "is exported from" a module, a flag that "is currently set"), promote that claim to a `## VERIFY-AT-RUNTIME claims` section in the predecessor-output file. The section's purpose is to pre-flag the claim so the generator's `handoff-runtime-read` step (lesson weight 5) re-confirms the claim against the source at runtime rather than discovering the drift as iter-1 friction.

The section format:

```markdown
## VERIFY-AT-RUNTIME claims

The claims below are stated in this briefing but the source-of-truth file may have changed since the briefing was authored. Re-confirm each against the cited source before relying on it.

- **Claim**: `<one-line statement>`
- **Cited source**: `<absolute path>`
- **How to verify**: `<one-line check the generator runs (e.g., "rg -F '<Provider>' src/main.tsx" or "Read src/components/X.tsx line ~40-60 and confirm the <Y> import path")>`
- **What to do if the claim is stale**: `<one-line corrective (e.g., "adopt the actual wrapper found at runtime; do not assume the briefed wrapper exists")>`
```

Use one bullet per claim. Two or three claims is typical; a section with ten claims is a signal the briefing is too fragile and the task brief itself needs reshaping.

Originated from inactive-fields-and-migrations Phase 7.5 (review recommendation T2): the ifm-7.5-3 predecessor-output briefing claimed `MassMigrationPage` wrapped its content in `<PortalContainerProvider>` — it did not at the time the briefing was read. The generator caught the discrepancy via `handoff-runtime-read` and adapted at iter-1, but at the cost of one iter-1 friction step. The `## VERIFY-AT-RUNTIME claims` pre-flag would have shifted the discovery from iter-1 evaluator feedback to iter-1 generator runtime check, removing the friction step.

Counter-example: when the briefing's claim is a static API surface (a class declaration's method signature, a TypeScript interface's field shape) cited verbatim from the canonical source, the `handoff-runtime-read` re-read is sufficient on its own — no `VERIFY-AT-RUNTIME` callout is needed because verbatim copies don't drift silently. Reserve the section for claims that name *behavioural* state (wraps, calls, is exported from, currently does X) rather than *structural* state (declares interface I with field f of type T).

### WP-core behaviour assertions: prefer runtime-verification over confident claim

When a briefing names a WordPress-core behaviour — `wp_kses_post`'s allowlist (which tags survive, which are stripped), `esc_html`/`esc_attr`/`esc_url` output shape, `wp_unslash` round-trip semantics, REST permission-callback signature expectations, capability-stripping rules under `DISALLOW_FILE_EDIT`, `apply_filters` argument-arity contracts — do NOT assert the behaviour from memory or from a paraphrased reading of WP docs. WP-core behaviour drifts across major versions (the canonical example: `<form>` was removed from `$allowedposttags` in WP 5.0.1; `<input>` was never in it; a briefing that asserts "wp_kses_post preserves CF7's `<form>` / `<input>`" is false against WP 6.x and costs the generator iter-1 cycles diagnosing).

Instead, run a one-line live-environment check at briefing-authoring time and quote the actual output verbatim:

```bash
docker exec wce_free_php_cli php -r 'echo wp_kses_post("<form><input name=\"x\"/></form>");'
```

Or, if the behaviour is easier to surface through a smoke test, run `make test` against a fixture that pins the behaviour as the contract. Either form gives the briefing a concrete, dated, version-pinned anchor — and if a future WP update changes the behaviour, the next briefing-author re-running the same check will surface the drift before it reaches a generator.

The discipline composes with the existing `static-context-briefing-inaccuracy-as-iter-1-signal` lesson (which covers the *recovery* shape when an inaccuracy is detected mid-task); this guidance covers the *prevention* shape (run the check at authoring time, before the briefing ships). Originated from wordpress-integrations Phase 3 review (L1): wpi-3-1's briefing-asserted CF7-form survival was factually wrong for WP 6.9.1 and burned two test-authoring iterations to diagnose.

### Scope-statement amendment protocol (ftc-9-review R2)

When a `predecessor-output.md` (or any static-context briefing) carries a "What's NOT in scope for this task" section (or any boundary-statement: "No edits to X", "No new Y", "No agent-browser orchestration") and the task's actual scope is amended in-conversation during execution (e.g., the user approves "the change needed to get this to work is always in scope" in response to an iter-N evaluator finding that surfaces a precondition gap), the static context file MUST be updated to reflect the amendment before the task's review step runs. The static context is the canonical source future readers consult — for Phase N+1 audits, for template re-use across specs, for future generators that read the task as a precedent — and an unamended scope-boundary statement silently misleads every future reader.

The discipline is the static-context-side mirror of `discovery-first-scope-expansion-vs-phase-boundary-deferral` (weight 3): that lesson covers the *decision* (fix in scope vs defer to next phase) and the *deviation record* (the `tasks/index.yaml` entry with `pre_approved: true, budget_counted: false`); this discipline covers the *static-context audit trail* (the `predecessor-output.md` boundary statement is updated to reflect the amendment).

Two acceptable amendment shapes:

**Shape A (preferred): inline annotation on the affected boundary lines.**

```markdown
- No edits to `src/hooks/usePostSearch.ts` (or any production source).
- ~~No edits to committed fixtures.~~ **Amended in-conversation at iter-2: one fixture edit (`tests/e2e/fixtures/sections/kitchen-sink-premium.yaml` — `options.post_type: wce_e2e_test`) approved per user guidance. See `tasks/index.yaml`'s ftc-9-1 deviation entry.**
- ~~No new fixtures.~~ **Amended in-conversation at iter-4/iter-5: two mu-plugin extensions (`exclude_from_search` flag + `WCE_E2E_Post_Search_Handler` subclass) approved per user guidance. See deviation entry.**
- No agent-browser orchestration …
```

The strikethrough preserves the original authoring-time intent (a reader can still see what was originally scoped out); the bold annotation names the iter-N where the amendment landed and the forward-pointer to the deviation entry. The reader gets the full audit trail without having to cross-reference iteration handoffs.

**Shape B (acceptable when many lines are affected or the original statement is too short to mark up): "Scope Expansion Record" appendix at the bottom of the file.**

```markdown
## Scope Expansion Record (in-conversation amendments)

The "What's NOT in scope" section above reflects the task-authoring-time intent. The following amendments were approved in-conversation during execution and recorded as deviations in `tasks/index.yaml`'s <task-id> deviation entry:

- **iter-2 fixture edit**: `tests/e2e/fixtures/sections/kitchen-sink-premium.yaml` — added `options.post_type: wce_e2e_test`. Rationale: required for the SearchCombobox to query the `wce_e2e_test` subtype. User approval: "the change needed to get this to work is always in scope".
- **iter-4 mu-plugin extension**: `tests/e2e/mu-plugin/wce-e2e-fixtures.php` — added `exclude_from_search => false`. Rationale: WP's `register_post_type` defaults `exclude_from_search` to `true` for `public => false` post types, excluding them from REST search index.
- **iter-5 mu-plugin extension**: `tests/e2e/mu-plugin/wce-e2e-fixtures.php` — added `WCE_E2E_Post_Search_Handler` subclass + `wp_rest_search_handlers` filter. Rationale: WP 6.9.1's `WP_REST_Post_Search_Handler::__construct()` builds its subtype list from `get_post_types(['public' => true, 'show_in_rest' => true])`; the subclass is the only mechanism to expose `public => false` post types to the REST search handler.
```

The appendix preserves the original boundary statement verbatim (no inline edits to the existing lines) and groups the amendments at the bottom. Use this shape when 3+ amendments land or when the original boundary statement is itself a forward-looking precedent the spec's future maintainers should preserve.

When to use which shape:
- **Shape A** is preferred when 1-2 boundary lines are affected and the strikethrough markup is readable. The inline placement keeps the amendment co-located with the original statement.
- **Shape B** is preferred when 3+ amendments land, when the boundary statements are referenced by paragraph rather than by single-line bullets, or when the user explicitly requests preserving the original statement verbatim ("I want the original to stand as the authoring-time intent").

What triggers the amendment requirement:
- A user-in-conversation approval that explicitly overrides a stated boundary ("the change needed to get this to work is always in scope" overriding "No edits to committed fixtures").
- A deviation recorded in `tasks/index.yaml` with `pre_approved: true, budget_counted: false` that touches files the boundary statement excluded.
- An iter-N evaluator finding that surfaces a precondition gap requiring a fix outside the stated scope, where the generator's iter-N+1 handoff records the user's approval to absorb the fix in scope.

The amendment MUST land before the task's review step runs. The review step reads `predecessor-output.md` (per `handoff-runtime-read`, weight 5) as part of cross-checking the deliverable against the task's stated intent; an unamended boundary statement causes the review to surface a spurious "scope-statement drift" finding (as Phase 9 review M1 surfaced for ftc-9-1). Updating the static context inline (Shape A or Shape B) at the moment the in-conversation approval lands prevents the review-time finding entirely.

Counter-example: when the scope expansion is a routine bounded fix that does NOT override a boundary statement (e.g., adding a one-line type-coercion fix in a file the predecessor task created but whose scope was not pre-statemented), no amendment is required — the deviation record in `tasks/index.yaml` is the canonical audit trail, and the `predecessor-output.md` doesn't carry a contradictory claim to update. Apply the discipline only when a stated boundary is amended; do not retrofit boundary statements to cover every in-scope fix.

Originated from field-type-coverage-audit Phase 9 review (ftc-9-review M1): the `tasks/ftc-9-1/generator/predecessor-output.md` "What's NOT in scope" section carried "No edits to committed fixtures" + "No new fixtures" boundary statements that were overridden by in-conversation user approval during iter-2 / iter-4 / iter-5. The deliverable was correct and the deviation record was recorded, but the static context's boundary statements were not amended — a future reader (Phase 10 audit, future template re-use) would surface the contradiction without context.

### Field-type Options interfaces (when the predecessor added a new field type)

When the predecessor task added a new field type to the `FieldType` union, quote the field type's `Options` interface verbatim alongside the union member. A bare union member like `| 'icon'` is insufficient — the downstream generator needs the per-field options shape to construct test fixtures correctly.

Example for an `icon`-typed predecessor:

```markdown
**`IconFieldOptions` shape.** The `icon` field type takes an `options` block of shape:

\`\`\`typescript
interface IconFieldOptions {
  svgPath: string
  icons: Array<{ label: string; value: string }>
}
\`\`\`

When constructing a test fixture for an `icon`-typed field, use `options: { svgPath: '/path/to/sprite.svg', icons: [...] }` — NOT the generic `options: { options: [...] }` shape that text/select/radio fields use.
```

The shape-mismatch failure mode is a one-time `TS2353` (`Object literal may only specify known properties`) when the fixture is constructed; trivial to fix but costs a Read + Edit roundtrip per occurrence. ifm-4-1 generator hit this writing a Vitest fixture; ifm-4-review Recommendation 6 promoted the explicit-quote discipline.

For predecessor field-type additions, include the `Options` interface verbatim wherever non-trivial (anything beyond the generic `options.options` array shape).

## What This Template Does NOT Do

- It does NOT replace the runtime-read discipline. A generator must still read the predecessor's latest `generator-result-{N}.md` and the actual source files before making edits. This briefing is a static priming aid, not a substitute for current state.
- It does NOT prescribe a rigid section order. Adapt to the task's actual dependencies — a task with one predecessor needs one section; a task extending three predecessors needs three.
- It does NOT include test-method enumeration unless the predecessor's tests are themselves part of the API surface (e.g., when the current task adds parallel tests that mirror the predecessor's coverage shape).

## Example

See `.context/praxis/specs/premium-architecture-and-section-tools/tasks/pa-7-3/generator/predecessor-output.md` for a representative example: it cites pa-6-4's `RestController` at an absolute path, embeds the verbatim class declaration, names the constructor-signature change pa-7-3 introduces, and includes a capability-distinction call-out (the pre-existing `manage_options` rebuild route stays, the new routes use `edit_posts`).
