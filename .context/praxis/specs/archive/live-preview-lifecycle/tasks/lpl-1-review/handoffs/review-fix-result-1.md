# Review-Fix Result — lpl-1-review (Phase 1: Free-tier enablement), iteration 1

**Scope**: Decision 1 was APPROVE — NO code remediation in scope. This review-fix was scoped EXCLUSIVELY to the approved documentation refinements: L-1 (`config-enablement` lesson) and T-1/T-2 (`templates/evaluator/prompt.md`). No source, test, or build-profile files were touched. Confirmed via `git status` — the only modified files are the two lesson files, the evaluator template, and the composition-diagram catalogue.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---|---|---|---|
| L1 (byte-identical checkpoint screenshots) | Low | Accepted as-is (no remediation) | Per Decision 1 APPROVE — accepted, not dispatched. Root-cause of the underlying evidence-hygiene surfaces indirectly in the T-2 template note (iframe verification via `contentDocument` + network POST rather than a single ambiguous capture). |
| L2 (`main` post-type slug inaccuracy in brief/research) | Low | Accepted as-is; root cause addressed via L-1 | Per Decision 1 APPROVE — no code/brief remediation dispatched. The recurring `main`-is-not-a-slug root cause is addressed forward via the L-1 lesson refinement and the T-1 template check. |

No code findings existed at Critical/High/Medium; no task marked `failed`. Nothing was deferred.

## Lesson Changes Applied (Decision 2 — L-1)

**Refined `config-enablement`** (weight unchanged at 1; `total_lessons` unchanged at 69 — no new lesson, no deprecation).

- `lessons/config-enablement.md` — added a **Resolvable-coordinate clause (lpl-1-1)** paragraph: the cited enablement coordinate must resolve to the actual runtime handle the verification step will drive (a registered post-type slug confirmed via `wp post-type list`, an existing post id, or a reachable URL), not merely an internal config-registry key or a config applied indirectly via fallback. Carries the concrete evidence: `main` is a `ConfigLoader` fallback key (`ConfigLoader.php:80-93`), so `?post_type=main` 404s; the browsable equivalent is `page`, which inherits `main.yaml`'s `preview: true` via the same fallback. Added a matching **When it applies** bullet, and updated **Validation** from 1 to 2 validations (lp-2-1 flag-absent + lpl-1-1 `evaluator-result-1.md` tool_friction #1).
- `lessons/index.yaml` — extended the `config-enablement` one-line summary to name the resolvable-coordinate emphasis (weight field left at 1). Parse-validated; index still 69 lessons.

## Template Catalogue Changes Applied (Decision 3 — T-1, T-2)

**Edited `templates/evaluator/prompt.md`** (Phase 2, Browser Testing):

- **T-1** — new subsection **"Browser-Smoke Target Resolvability (Pre-Authoring Check)"** (inserted after Docker Pre-Check, before CLI Reference): a pre-authoring reminder that a smoke step must name a resolvable target handle — verify the post-type slug is registered (`wp post-type list`) or the post id exists before authoring the step, with the fallback pre-stated (config-registry fallback keys like `main` are not browsable slugs; `?post_type=main` 404s; use the `page` equivalent). Cites lpl-1-1 evaluator + lesson `config-enablement`.
- **T-2** — new **"Iframe / live-preview host verification"** Patterns note (inserted in the Phase 2 Patterns block): a `src`-attribute check does not fit the `document.open`/`write`/`close`-into-`contentDocument` preview host (`PreviewPanel.tsx:75-109`, which sets no `src`); verify the load with a network-log `POST /sek-preview/{id}/full` capture PLUS a `contentDocument` `readyState`/`body` assertion.

### Composition-Diagram Sync

`templates/evaluator/prompt.md` was materially changed (two new Phase 2 subsections), so — following the established changelog precedent in `templates/composition-diagram.md` (every prior material evaluator-prompt change is logged there) — the catalogue was updated in the same pass:

- The `### evaluator/prompt.md` H3 "What it contains" changelog gained an **"As of the lpl-1-review update (T-1/T-2)"** bullet describing both new subsections.
- The bottom **Template Reference** entry for `evaluator/prompt.md` gained the matching "As of the lpl-1-review update" clause.

No template file under `templates/` was added, renamed, or removed — only `evaluator/prompt.md` was edited in place — so no new catalogue subsection or Template Reference list-item was needed beyond the two changelog appends. The `config-file-edit.md` + `react-component.md` non-JSX composition described in the review report Section 3 was reviewed and left unchanged (already correctly described; no catalogue addition warranted).

## Validation

Only markdown (three files) and one YAML (`lessons/index.yaml`) were touched — no `.ts`/`.tsx`/`.php`/source/build-profile edits, so the code gates (type-check / lint / test / build / make test) are not applicable to this change set (and were all green at review HEAD `2bc2166d`).

| Check | Result |
|---|---|
| `npm run lint:config` | PASS — 14 YAMLs (11 blocks + 3 post-types), 0 failed (matches review baseline) |
| `lessons/index.yaml` YAML parse (`js-yaml`) | PASS — 69 lessons, `total_lessons: 69`, `config-enablement` weight=1 |
| `git status` scope containment | PASS — only the 4 documentation files modified; zero source/test/build-profile files |

## Recommendation

Re-review to verify the remediation. This is a documentation-only change (one lesson refinement + two evaluator-template refinements + the paired catalogue sync); a lightweight confirmation that (a) the lesson clause and validation count read correctly, (b) the two evaluator subsections say what Decision 3 approved, and (c) the composition-diagram changelog matches, is sufficient. After that, proceed to documentation to record the phase-review outcome; next implementation task is `lpl-2-1` (Phase 2, server anchor contract).
