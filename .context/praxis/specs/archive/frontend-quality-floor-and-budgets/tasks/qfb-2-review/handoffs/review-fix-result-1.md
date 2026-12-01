# Review-Fix Result — Phase 2 Review (qfb-2-review)

**Execution path:** Inline Execution (small, contained metadata/template edits; no runtime source touched).
**Scope source:** `handoffs/human-decision-result-1.md` (REQUEST_CHANGES; L1 fix + A4 advance + both approved Section-3 template-catalogue edits). No lesson-index edits (Decision 2 approved "no new lessons").
**Verdict:** all four changes applied; validation gates re-run green.

---

## Changes Applied

### 1. L1 — `detector-api.md` import-subpath correction (briefing-accuracy fix, no live defect)

**File:** `.context/praxis/specs/frontend-quality-floor-and-budgets/tasks/qfb-2-1/generator/detector-api.md`

Rewrote the "The design system is passed EXPLICITLY" section's step 2. Previously it instructed
`import { parseFrontmatter, normalizeDesignSystem } from '<detector>/cli/engine/design-system.mjs'`.
Corrected to import both helpers **from the pinned package root** (`impeccable`), and added an
**Exports-map restriction** callout stating that against `impeccable@3.5.0` the `exports` map exposes
only `"."` and `"./browser"`, so the deep subpath throws `ERR_PACKAGE_PATH_NOT_EXPORTED`; the parser is
reachable at root only under the **alias `parseDesignFrontmatter`** (re-exported by
`detect-antipatterns.mjs`), and `normalizeDesignSystem` is a root export. Downstream references in
steps 2/3 and the closing paragraph updated to the alias name for internal consistency.

**Verified against the live wrapper** as directed: `scripts/design-floor.mjs` line 89 imports
`import { detectHtml, normalizeDesignSystem, parseDesignFrontmatter } from 'impeccable';` — the
corrected briefing now matches this exact shape, so qfb-4-1 (the next detector-wrapper task) can copy
it directly rather than re-deriving `ERR_PACKAGE_PATH_NOT_EXPORTED`.

### 2. AVL A4 → Confirmed (A1 left Pending)

**File:** `.context/praxis/specs/frontend-quality-floor-and-budgets/spec.md`

A4 row (`The single-file dual-audience contract coexists with the detector's YAML-subset parser`):
Current Status **Pending → Confirmed**. Updated the row's Outcome trailing sentence — the previous
`Full A4 close deferred to Phase 2 contemplative pause review (qfb-2-review)` was replaced with a
`Confirmed at the Phase 2 contemplative pause review (qfb-2-review): …` statement citing the
well-evidenced coexistence claim (Phase 1 parse + unknown-key inertness; Phase 2 live
`normalizeDesignSystem` on-token/off-token discrimination; the reviewer's independent `loadDesignSystem()`
re-run), plus a parenthetical noting **A1 remains Pending** pending a Phase 3+ cross-variant fan-out.

A1 row: **untouched** (Current Status stays `Pending`), per the human decision.

### 3. Template Catalogue Recommendation 1 — new first-class evaluator variant (approved)

**New file:** `.context/praxis/templates/evaluator/prompt-markdown-with-browser-roadtest.md`

Authored the first-class "markdown deliverable + behavioural-browser road-test" evaluator variant (chose
the **new sibling file** realisation over a `prompt-markdown-only.md` sub-mode, per the recommendation's
"first-class variant … a template to select rather than re-derive" framing). It:
- Composes Phases **S / P / Q + Phase Behavioural-S** (deferring to `prompt-markdown-only.md`'s S1–S5
  sub-checks + severity scheme + df2-6-1 worked example rather than restating them).
- Carries **Phase Br** in the **fr-6-1 shape** — VERIFY the generator-recorded road-test evidence +
  independently confirm cleanup, do NOT re-run the navigate → run → screenshot loop (evidence-drift +
  restricted evaluator-subagent browser perms).
- **Legitimises the `[browser]` `validations` entry** on a markdown deliverable (explicitly "confirm
  `validations == [browser]` and proceed; not a stop-and-flag condition").
- Folds in the **narrower infra-driving-route Phase Po** token set for SKILL-edit tasks that name
  framework infra (`playground` / `design:dev` / `agent-browser` / script paths permitted; only
  project-identity tokens banned; positive Boundaries statement required).
- Drops Phase 1 mechanical checks but runs `npm run test` once as a no-source-regression guard.

Studied `prompt-markdown-only.md`, fr-6-1's Phase Br (`tasks/fr-6-1/evaluator/prompt.md`), and qfb-2-2's
evaluator adaptation (`tasks/qfb-2-2/evaluator/prompt.md`) before authoring, so the variant matches
existing catalogue conventions.

**Catalogue registration** (per review-fix template's "update composition-diagram.md for any template
file change" discipline): added an H3 subsection `` ### `evaluator/prompt-markdown-with-browser-roadtest.md` ``
(backtick-wrapped path per convention; what-it-is / What-it-contains / Suited-for / Examples / Selection
guidance), a one-line `## Template Reference` list entry under Evaluator Templates, and a cross-reference
exception clause in `prompt-markdown-only.md`'s selection guidance routing the `[browser]` road-test shape
to the new variant. Backtick-aware grep confirms the H3 registers exactly once.

### 4. Template Catalogue Recommendation 2 — node-subprocess-wrapper optional-dep caution (approved)

**File:** `.context/praxis/templates/generator/node-subprocess-wrapper.md`

Added an **"Optional browser-automation dependency caution"** one-liner (plus one sentence of scoping) to
the § Version-pin inline comment / pinning guidance: pinning a package with an optional
`puppeteer`/`playwright` dependency may trigger a large postinstall browser download; suppress via the
**package's own scoped config** (`"puppeteer": { "skipDownload": true }`), NOT a project-wide
`--omit=optional` (which strips genuinely-required optionalDependencies like esbuild's/rollup's platform
binaries). Cites qfb-2-1's ~2.5 GB Chromium discovery on `impeccable@3.5.0`.

---

## Not Applied (per scope)

- **No lesson-index edits.** Decision 2 approved the reviewer's "no new lessons / no weight adjustments /
  no deprecations / no merges" outcome; `lessons/index.yaml` and lesson detail files untouched.
- **A1 not changed** — left `Pending` per explicit human decision.
- No live source defect existed for L1 (the wrapper already imports correctly); this was a task-input
  briefing-accuracy fix only.

---

## Validation Gates (re-run after edits; all green)

Changes 1/3/4 are markdown template/briefing files and change 2 is spec.md — none touch runtime source —
but the gates were re-run per `test-failures-never-out-of-scope` to confirm no regression.

| Gate | Command | Exit | Result |
|------|---------|------|--------|
| Type-check | `npm run type-check` | 0 | PASS |
| Lint | `npm run lint` | 0 | PASS |
| Test | `npm run test --` | 0 | PASS — **133 files / 2083 tests passed** (matches the reviewer's independently-reproduced count) |

Build: N/A (markdown/spec deliverables; no bundle impact).

`git status` confirms exactly the five expected files changed (4 modified + 1 new), no scope drift:
`spec.md`, `qfb-2-1/generator/detector-api.md`, `templates/composition-diagram.md`,
`templates/generator/node-subprocess-wrapper.md` (all `M`), and
`templates/evaluator/prompt-markdown-with-browser-roadtest.md` (new).

---

## Recommendation

The remediation is contained metadata/template/briefing edits with all gates green. A full re-review is
**not warranted** — the changes carry no live-code surface, the reviewer already recommended APPROVE with
these as the only follow-ups, and the human-decision scope was applied exactly. The documentation step may
record `task_status_intent: passed`.

No `git commit` run (orchestrator commits).
