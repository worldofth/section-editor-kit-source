# Human Decision Result — Phase 2 review (audit-remediation)

## Decision 1: Code Findings — REQUEST_CHANGES (scoped to L1)

The human reviewed the Phase 2 review report (`reviews/phase-2-review.md`, recommendation APPROVE) and elected to fix **L1**, despite the reviewer marking it doc-only / no-action-required.

**Scope of code remediation:**
- **L1 — A3 AVL outcome label precision.** In `.context/praxis/specs/audit-remediation/spec.md`, the A3 row's Current Status reads **Confirmed**. Per the Confirmed/Refined/Challenged taxonomy, a pattern that "held but needed principled adaptation" is **Refined**. The A3 pattern (IconField's error/loading surfacing as canonical to mirror) held but required three principled adaptations, all already enumerated in the outcome cell: (1) inline surface for ButtonGroupField vs IconField's popover; (2) gating on `showIcon`/`svgPath` that IconField does not need; (3) `error.message` for ShortcodeField vs IconField's `{error}`. Change the A3 Current Status from `Confirmed` to `Refined`. Leave the outcome cell text intact (it already documents the adaptations). Do not touch any other AVL row.

Not in scope: **L2** is addressed via the Decision 2 lesson (below), not as a code finding. No Critical/High/Medium findings exist.

## Decision 2: Lessons — L1 Approve

**Approve (apply as written):** Author a new lesson capturing the **sibling-hook Error-shape asymmetry**.
- **Content**: When a component mirrors a sibling's error/loading surfacing pattern but the two consume hooks whose `error` differs in shape (`string | null` vs `Error | null`), the object case must render a derived string (`error.message`), not the object — a `{error}` render of an `Error` object throws "Objects are not valid as a React child" at runtime and is invisible to a unit test that mocks only `error: null`. The error-state test must mock an actual `Error` instance so a regression to `{error}` fails the test.
- **Suggested weight**: 2
- **Category**: react
- **Apply**: Write `lessons/{id}.md` detail file first, then append an entry to `lessons/index.yaml` and increment `total_lessons` (per the lessons index+detail pattern). Choose a clear kebab-case id (e.g. `sibling-hook-error-shape-asymmetry`).

No weight adjustments, summary rewrites, deprecations, or merges.

## Decision 3: Template Catalogue — T1 Approve

**Approve (apply as written):** Add a note to `.context/praxis/templates/generator/react-component.md` under the hook-consumption/test guidance:

> When a component surfaces a hook's `error`, confirm the hook's `error` shape before choosing the render. A `string | null` error renders directly (`{error}`); an `Error | null` error must render a derived string (`{error.message}`) — a raw `{error}` render of an Error object throws "Objects are not valid as a React child" at runtime and is invisible to a test that mocks only `error: null`. The error-state test must mock an actual `Error` instance so a regression to `{error}` fails the test.

## Routing

Decision 1 REQUEST_CHANGES → review-fix runs for code remediation (L1 spec.md edit). Decision 2 (L1 Approve) and Decision 3 (T1 Approve) are applied inline by review-fix. After review-fix, proceed to documentation.
