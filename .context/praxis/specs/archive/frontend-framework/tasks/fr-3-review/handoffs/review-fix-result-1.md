# Review Fix: Phase 3 (init route)

Inline execution path. All three code findings (M1, L1, L2) applied, the emerging lesson adopted, and both template-catalogue recommendations applied — per the recorded human-decision scoping (REQUEST_CHANGES / fix-all; lessons APPROVE; templates APPROVE both). No git staging/commit performed; the orchestrator commits after documentation.

## Findings Addressed

| Finding | Severity | Status | Notes |
|---------|----------|--------|-------|
| M1: inline-embedded shared-infra copies carry no drift-guard | Medium | Fixed | Added reciprocal `DRIFT-GUARD` comments to all four real committed sources AND to each inline copy in the SKILL, plus a Step 3 lockstep-note blockquote naming all four mirrored files |
| L1: spec Data Models phrases root-level nav shell as per-target | Low | Fixed | Fixed Data Models prose (not the SKILL — SKILL already correct): moved the `index.html` nav-shell clause out of the `playground/{target}/` sentence to a root-level clause |
| L2: absent-then-lay-down branch unexercised in this dogfood repo | Low | Fixed | Added a residual-risk-note blockquote in the SKILL's Step 3 preamble flagging the first fresh-project `/frontend init` as first-exercise territory |

## Deferred Findings

None. "Fix all" honoured across every severity; no finding skipped.

## Phase-3 Sidebar (Decision 1) — accepted clean, no code change

Portability, scaffold-parity, idempotence, and the playground-instantiation decision were all accepted clean per the human decision; no code change required. Post-remediation the portability sweep on the SKILL is still zero-hit on the canonical `wp-component-editor|wce-config|sek.dev|tom-hopkins|make up|make down|npm run` token set (two `website` hits, both illustrative prose at lines 14, 24). The added drift-guard comments introduce no banned tokens.

## Files Changed

M1 (reciprocal drift-guard, both directions):
- `playground/vite.config.ts` — `DRIFT-GUARD` header comment → SKILL File 2 (comment-only)
- `playground/playground.css` — `DRIFT-GUARD` header comment → SKILL File 3 (comment-only)
- `playground/determinism.css` — `DRIFT-GUARD` header comment → SKILL File 4 (comment-only)
- `scripts/generate-playground-nav.mjs` — `DRIFT-GUARD` header comment → SKILL File 5 (comment-only)
- `.frameworks/frontend/routes/init/SKILL.md` — reciprocal `DRIFT-GUARD` comment inside each of the four inline code blocks + a Step 3 "Lockstep note (drift-guard)" blockquote (M1) and a "Residual-risk note (absent-then-lay-down branch)" blockquote (L2)

L1:
- `.context/praxis/specs/frontend-framework/spec.md` — Data Models line: nav-shell clause moved out of the per-target sentence to "A single generated `index.html` nav shell lives at the `playground/` root (not per-target), spanning every target."

Progress + lesson bookkeeping:
- `.context/praxis/lessons/inline-embedded-infra-copy-drifts-without-a-seed-directory.md` (new)
- `.context/praxis/lessons/index.yaml` — appended entry, `total_lessons` 71 → 72
- `.context/praxis/specs/frontend-framework/progress/session-009.md` (new)
- `.context/praxis/specs/frontend-framework/progress/index.yaml` — registered session 9, `total_sessions`/`last_session` 8 → 9

Template catalogue:
- `.context/praxis/templates/generator/skill-implementation.md` — new subsection "Embedded Near-Verbatim Copy of an Already-Committed Source (Drift-Guard + File-Specific Banned-Substring Heads-Up)"
- `.context/praxis/templates/spec.md` — Data Models authoring-guidance blockquote (root-level-spanning artefacts phrased outside the per-entity sentence)

## Lesson Changes Applied

- Adopted `inline-embedded-infra-copy-drifts-without-a-seed-directory` (weight 2, category architecture) via the write-md-then-edit-index two-step pattern: wrote the detail file, then appended the index entry and incremented `total_lessons` 71 → 72. Verified: 72 lesson `.md` files on disk match `total_lessons: 72`.

## Template Catalogue Changes Applied

- `generator/skill-implementation.md`: added a subsection prescribing, for scaffold SKILLs that embed a near-verbatim copy of an already-committed source, (a) a file-specific banned-substring heads-up (the `npm run`-in-comments class named per file) and (b) a reciprocal drift-guard cross-reference between the inline copy and each real source (preferring a `.frameworks/{framework}/templates/{infra}/` seed directory + copy step where the deliverable scope permits).
- `templates/spec.md`: added Data Models guidance to phrase root-level-spanning generated artefacts outside the per-entity sentence.
- **Composition diagram sync**: reviewed, no changes needed. Both edits add operational guidance to existing template files; no template file was created, renamed, removed, or materially re-scoped (`skill-implementation.md` still serves praxis-infrastructure authoring; `spec.md` remains the spec-authoring template), so `composition-diagram.md` selection entries remain accurate.

## Validation

- Type-check: PASS (`npm run type-check`, exit 0)
- Lint: PASS (`npm run lint`, exit 0)
- Portability sweep on the SKILL: PASS (zero hits on canonical token set; `website` illustrative-only)
- SKILL code-fence balance: PASS (16 fences, even — the inline drift-guard comments were inserted inside existing fences, adding no new fences)
- Tests/build not re-run: the four runtime-source touches are comment-only with no behavioural surface, and Phase 3 review is a phase review (not a spec/phase-closure audit), so the post-closure-audit gate-re-run clause does not bind. Type-check + lint are the relevant gates and both pass.

## Recommend Re-Review

Recommend a Phase 3 re-review (or documentation-step confirmation) to verify the remediation, then proceed to Phase 4 (sitemap route). The orchestrator commits after the documentation step.
