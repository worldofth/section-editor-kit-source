## Session 9 - 2026-08-06T10:30:00Z

### Task: fr-3-review - Phase 3 review — init route (review-fix step)
**Status**: passed
**Complexity**: 1hr

### Summary

Phase 3 review recommended APPROVE with one Medium (M1) and two Low (L1, L2) non-blocking findings. The human elected REQUEST_CHANGES / fix-all at the decision gate, and approved both the emerging lesson and both template-catalogue recommendations. This review-fix step applied all three code findings inline, adopted the new lesson, and applied both template updates. The Phase-3 sidebar resolutions (portability / scaffold-parity / idempotence / playground-instantiation) were all accepted clean and required no code change. Type-check and lint re-run green; the source-file touches are comment-only.

### Findings Addressed

**M1 (Medium) — Inline-embedded shared-infra copies carried no drift-guard.**
Files 2–5 of the `init` SKILL's Step 3 are inline literal copies of this repo's committed Phase 2 playground infra; the single-file deliverable scope forbade brand's `cp -r`-from-a-seed-directory approach, so a future un-mirrored edit to a real `playground/` file would silently ship a fresh adopter a stale scaffold. Remediation (reciprocal drift-guard cross-reference, both directions):
- Added a `DRIFT-GUARD` header comment to each of the four real committed sources — `playground/vite.config.ts`, `playground/playground.css`, `playground/determinism.css`, `scripts/generate-playground-nav.mjs` — pointing at `.frameworks/frontend/routes/init/SKILL.md` (Step 3, File N of 5) as the mirror to update in lockstep.
- Added a reciprocal `DRIFT-GUARD` comment inside each of the four inline code blocks in the SKILL (so a laid-down copy self-documents), plus a **Lockstep note (drift-guard)** blockquote in the SKILL's Step 3 preamble naming all four mirrored files.
Status: Fixed.

**L1 (Low) — spec Data Models phrased the root-level nav shell as per-target.**
`spec.md` read `playground/{target}/` holds "a generated `index.html` nav shell plus `{page}/{variant}.html` files", which reads as one `index.html` per target; the SKILL and Phase 2 implementation both correctly place a single `index.html` at the `playground/` root spanning all targets. Fixed Data Models (not the SKILL — the SKILL is already correct): moved the nav-shell clause out of the per-target sentence to "A single generated `index.html` nav shell lives at the `playground/` root (not per-target), spanning every target."
Status: Fixed.

**L2 (Low) — absent-then-lay-down branch unexercised in this dogfood repo.**
Because every shared-infra piece is committed here, no live `/frontend init` in this project writes Files 2–5, so that branch is verified only by reading, not by running. Added a **Residual-risk note (absent-then-lay-down branch)** blockquote in the SKILL's Step 3 preamble flagging that the first `/frontend init` against a genuinely fresh project is that branch's first real exercise and should be treated as first-exercise territory (verify each laid-down file actually produces a working playground).
Status: Fixed.

### Phase-3 Sidebar Resolutions (Decision 1 — accepted clean, no code change)

- **Portability**: accepted — Appendix A clean; scaffold bodies use `{subject}`/`{target}`, no literal target baked into any scaffold instruction. Re-run post-remediation: zero hits on the canonical `wp-component-editor|wce-config|sek.dev|tom-hopkins|make up|make down|npm run` sweep; two `website` hits, both illustrative prose (lines 14, 24). The added drift-guard comments introduce no banned tokens.
- **Scaffold-parity**: accepted — Appendix B per-path table byte-matches Data Models; L1 was a spec-prose phrasing fix, not a real path drift.
- **Idempotence**: accepted — refusal block present, non-clobbering, spans both trees; shared Phase 2 infra handled present-then-skip without duplication/overwrite.
- **Playground-instantiation decision**: confirmed — present-then-skip / absent-then-lay-down is defensible for both the dogfood project and a fresh adopter, and is reflected in the SKILL body.

### Lesson Changes Applied (Decision 2 — Approve)

Adopted the emerging lesson `inline-embedded-infra-copy-drifts-without-a-seed-directory` (weight 2, category architecture): wrote `.context/praxis/lessons/inline-embedded-infra-copy-drifts-without-a-seed-directory.md`, then appended the index entry and incremented `total_lessons` 71 → 72. Captures the present-then-skip / absent-then-lay-down drift trade-off and its mitigation (prefer a seed directory + copy step; when the single-file deliverable scope forbids it, add reciprocal drift-guard cross-references).

### Template Catalogue Changes Applied (Decision 3 — Approve both)

1. **`.context/praxis/templates/generator/skill-implementation.md`** — added a new subsection **"Embedded Near-Verbatim Copy of an Already-Committed Source (Drift-Guard + File-Specific Banned-Substring Heads-Up)"** after the Inner-Fence Bookkeeping section. It prescribes (a) enumerating each embedded file's specific banned-substring traps by file (the `npm run`-in-comments class), and (b) adding a reciprocal drift-guard cross-reference between the SKILL's inline copy and each real source file (preferring a seed directory + copy step where scope permits).
2. **`.context/praxis/templates/spec.md`** — added a Data Models authoring guidance blockquote: phrase a generated artefact whose location spans all instances of a parameterised entity (root-level nav shell) outside the per-entity sentence, so it is not misread as a per-entity artefact.

**Composition Diagram Sync**: reviewed, no changes needed. Both edits add operational guidance to existing template files; no template file was created, renamed, removed, or materially re-scoped (`skill-implementation.md` still serves praxis-infrastructure authoring; `spec.md` is still the spec-authoring template). The catalogue's selection entries remain accurate.

### Validations

- Type-check: PASS (exit 0)
- Lint: PASS (exit 0)
- Tests: Not re-run — the four touched runtime-source files (`playground/*.{ts,css}`, `scripts/generate-playground-nav.mjs`) received comment-only additions with no behavioural surface; no test or build behaviour is implicated. This is not a post-closure-audit change (Phase 3 review is a phase review, not a spec/phase-closure audit), so the closure-gate re-run clause does not bind. Type-check + lint are the relevant gates and both pass.
- Portability sweep on the SKILL: PASS (zero hits on canonical token set; two illustrative `website` hits in prose only).

### Lessons Applied

`inline-embedded-infra-copy-drifts-without-a-seed-directory` — newly authored this session; its own trade-off is the M1 remediation (reciprocal drift-guard cross-references both directions, because the single-file deliverable scope forbids a seed-directory + copy step).

### Next action

Review-fix complete. Recommend a Phase 3 re-review (or documentation-step confirmation) to verify the remediation, then proceed to Phase 4 (sitemap route). The orchestrator commits after the documentation step — no git staging performed here.

---
