# Review-Fix Result — Phase 3: Expressive-budget layer (iteration 1)

**Status: SUCCESS**

**Execution path:** Inline Execution (small, contained, metadata-only changes — no source-code surface).

**Scope honoured:** Per `handoffs/human-decision-result-1.md` — Decision 1 (code, L1 only), Decision 2 (lessons: none), Decision 3 (templates: all three recs). Nothing beyond L1 touched in the code scope.

---

## Decision 1 — L1 (code): `diagrams:` entry normalisation

**Finding:** The `architecture/frontend-framework-flow.md` `diagrams:` entry (carried by qfb-3-2) resolves against the shared `.context/praxis/diagrams/architecture/` root, not the spec-local `architecture/` dir (which mirrors only `frontend-quality-floor-flow.md`).

**Reviewer options:** (A) colocate/duplicate the shared diagram into the spec-local dir, OR (B) document that `diagrams:` entries resolve against the shared `.context/praxis/diagrams/` root.

**Chosen: Option B (document the resolution root) — the lower-risk option.** Colocating (A) would create a maintenance duplicate of `frontend-framework-flow.md` with no automated sync, i.e. the drift anti-pattern the framework's own lessons warn against. Documenting (B) requires no file duplication and is consistent by construction: BOTH referenced files (`frontend-framework-flow.md` and `frontend-quality-floor-flow.md`) already exist under the shared `.context/praxis/diagrams/architecture/` root, so every entry resolves correctly against it.

**Change made:** Added a header comment block immediately above the `tasks:` key in
`.context/praxis/specs/frontend-quality-floor-and-budgets/tasks/index.yaml`
stating that every `diagrams:` entry is a path relative to the shared `.context/praxis/diagrams/` root (not a spec-local `architecture/` dir), with the `frontend-framework-flow.md` worked example and a note that the spec-local copy is a convenience mirror while the shared root is authoritative.

**Note on the finding's scope wording:** The review/decision named "qfb-3-2 and qfb-3-3" as carrying the `frontend-framework-flow.md` entry. In the live file, only **qfb-3-2** (line ~195) carries `frontend-framework-flow.md`; **qfb-3-3** (line ~218) carries only `frontend-quality-floor-flow.md`. The documentation fix normalises the resolution semantics for BOTH entries regardless of which file each references, so both are covered. No per-entry path edits were made (rewriting only two of the 19 entries to full/absolute paths would have created inconsistency with the other 17, violating "apply it consistently"). The Phase-4 entry (qfb-4-2) that carries the same reference was left untouched per "Do NOT fix anything beyond L1."

---

## Decision 3 — Template Recommendations (all three)

### Rec 1 — `templates/generator/skill-implementation.md`
Added a **"Mark per-quote fidelity in the `canonical-sources.md` briefing"** paragraph to Layer 2 of the *Cross-Source Schema Parity Directive*. It directs the generator to tag every quoted block as `[EXACT]` (byte-for-byte verbatim parity target the `rg -F` check applies to) or `[PARAPHRASE]` (semantic guidance only), and explains that the marker is what makes Layer 3's per-identifier parity claims and the evaluator's Phase Q parity grep unambiguous.

### Rec 2 — `templates/evaluator/prompt-markdown-only.md`
Added a new subsection **"Presence-Check (≥1 Hit), Not Exact-Count, for Common-Prose Parity Identifiers"** in Phase P, immediately after the *Anchored-vs-Unanchored Pattern Selection for Cross-Source Schema Parity* section. It states that for parity identifiers that are also common prose vocabulary (canonical cases `motion`, `delight`) the parity grep is a presence check (≥1 hit per source), not an exact-count match — an exact-count assertion false-fails because the word recurs in ordinary prose — and that exact-count parity is reserved for hyphenated key-only compounds (`budget-profile`, `color-strategy`, `depth-materiality`). Ties it back to the Keyword-Grep Semantics Rubric's class (c) vs (a).

### Rec 3 — `templates/evaluator/generative-artefact-pipeline-verification.md`
Added a **"Consumer-call-shape note for frontmatter-ingesting pipelines (`normalizeDesignSystem`)"** paragraph at the end of T4. It notes that `normalizeDesignSystem` takes a wrapper object `{ frontmatter?, sidecar?, sourcePath?, sidecarPath?, mdNewerThanJson? }` (all fields optional), so passing raw parsed frontmatter (or any wrong shape) **fails silently** — a degenerate normalized system, no thrown error, no type-check/freshness signal — and directs the evaluator to confirm the call site wraps the frontmatter (verified against the live `scripts/design-floor.mjs` `loadDesignSystem`, which does `normalizeDesignSystem({ frontmatter, sourcePath: DESIGN_CONTRACT_PATH })`). Signature confirmed verbatim against `scripts/impeccable.d.ts:72`.

---

## Decision 2 — Lessons
No lesson-index edits (no lesson recommendations were made). `lessons/index.yaml` untouched.

## Composition-diagram update
No `templates/` file was added/renamed/removed and no template's registration surface changed (three in-place prose additions to existing templates), so `templates/composition-diagram.md` did not require an update.

## AVL / spec.md
No AVL rows were approved for advancement in the review (A2/A3/A5 correctly held at Pending-with-partial-evidence; APPROVE was a clean pass). `spec.md` untouched.

---

## Files changed
- `.context/praxis/specs/frontend-quality-floor-and-budgets/tasks/index.yaml` — L1: added `diagrams:` resolution-root documentation comment.
- `.context/praxis/templates/generator/skill-implementation.md` — Rec 1: per-quote fidelity markers in Layer 2.
- `.context/praxis/templates/evaluator/prompt-markdown-only.md` — Rec 2: presence-check-not-exact-count subsection in Phase P.
- `.context/praxis/templates/evaluator/generative-artefact-pipeline-verification.md` — Rec 3: `normalizeDesignSystem` wrapper-shape note in T4.

## Validation
- YAML parse of `tasks/index.yaml` via `js-yaml`: OK (19 tasks; qfb-3-2 and qfb-3-3 `diagrams` arrays intact).
- `npm run type-check`: exit 0.
- `npm run lint`: exit 0.
- No `generate:design-contract` / `check:design-contract` re-run needed — changes are metadata/prose only, no detector value-layer or budget-block byte was touched.

## Re-review recommendation
**Not required.** The remediation is metadata/prose-only (one YAML documentation comment + three in-place template-guidance additions), no source-code or artefact surface. The original verdict was APPROVE (clean pass); L1 was nil-impact config carry-over and the three template recs were low-priority/optional. Documentation may record `task_status_intent: passed` per the human-decision routing.
