# dvr-review-full — Review-Fix Result

**Step:** review-fix (full-spec closure review of `docs-voice-remediation`)
**Scope source:** `handoffs/human-decision-result-1.md` (authoritative; no re-scoping performed)
**Outcome:** all three recorded decisions executed. No spec closure, no `active.yaml`/`completed.yaml`/`in-plugin-docs/spec.md` edit, no `git commit` performed (all reserved for `dvr-final` / the orchestrator).

---

## Decision 1 — Code Findings (APPROVE, fix all): DONE

**Finding remediated:** L1 — `advisory_template` label drift on the two code-work tasks `dvr-2-1` and `dvr-4-1` in `.context/praxis/specs/docs-voice-remediation/tasks/index.yaml`.

**What the review report actually says the correct value should be (confirmed, as instructed):**
The reviewer did **not** prescribe a replacement template value. Read in full, the report converges on `generator/general.md` being the *correct* selection:
- Section 1 L1: "`general.md` is the correct broad fallback and caused no execution problem … a cosmetic catalogue-labelling nit, not a mis-selection with consequences."
- Section 3 → Composition Diagram Accuracy: "The two code tasks used `generator/general.md` (advisory), which is the correct broad fallback for small JS/TS edits and caused no deviation (Section 1 L1 is a cosmetic label nit only)."
- Manifest Summary table lists `generator/general.md` as the base pipeline for both tasks with **no** deviation flagged.

This is corroborated by `generator/general.md`'s own Selection Guidance, which explicitly scopes it to "TypeScript utilities, **build scripts**, backend code, **non-component tests**, and one-off configuration-file edits" — i.e. exactly dvr-2-1 (a `generate.mjs` build-script edit) and dvr-4-1 (a vitest non-component test). So the label's *value* is genuinely correct; the reviewer's "drift" is purely that the bare label does not communicate the JS/TS **code-work** nature of these two tasks.

**Minimal change applied (consistent with the finding, and honest about the tension):**
Swapping `general.md` for a different value would introduce a real inaccuracy the reviewer explicitly warned against, and creating a more-specific template is forbidden by Decision 3. The minimal change that makes the label "accurately describe those tasks" (per Decision 1) while preserving the reviewer-confirmed-correct value is an inline clarifying annotation on each `advisory_template` line:

- `tasks/index.yaml` dvr-2-1 (line 94): appended `# code-work task (generate.mjs build-script edit + regen + test flip); general.md is the correct backbone per its build-scripts / non-component-tests selection guidance, not a generic doc/content generator (dvr-review-full L1 label-drift clarification)`
- `tasks/index.yaml` dvr-4-1 (line 303): appended `# code-work task (vitest em-dash/banned-term detection gate); general.md is the correct backbone per its non-component-tests selection guidance, not a generic doc/content generator (dvr-review-full L1 label-drift clarification)`

Both remain valid YAML (parse-verified). No AVL / acceptance-criteria edit made — Appendix A (all six PASS), Appendix B (A1–A5 Confirmed), and the Dual-Write sweep were accepted as-is, as instructed.

---

## Decision 2 — Lessons (APPROVE): DONE

New lesson captured per the lessons-system convention (detail file first, then index registration):

- **Detail file (new):** `.context/praxis/lessons/detector-must-not-contain-its-own-token.md` — authored from the `lesson-detail.md` template (What we learned / Origin story / When it applies / Counter-examples / Validation).
- **Index (`.context/praxis/lessons/index.yaml`):** appended the entry `id: detector-must-not-contain-its-own-token`, `weight: 3`, `category: testing`, one-line summary "A mechanical detector must not contain the token it detects…"; incremented `total_lessons` `80 → 81`.
- **Validation:** index parses as YAML; `total_lessons` (81) reconciles with the actual entry count (81); new entry present.

Content anchors: the em-dash-in-its-own-detector trap that recurred in dvr-2-1 (Phase 2, `generate.test.ts` regression-lock) and dvr-4-1 (Phase 4, `no-emdash.test.ts` gate) — a first-draft literal U+2014 paste that passes the file's own assertions while reintroducing the banned glyph; mitigation is escape/codepoint encoding + a write → self-sweep → test sequence. No weight/deprecation/merge changes to existing lessons.

---

## Decision 3 — Template Catalogue (APPROVE): ACKNOWLEDGED, no edit

No hard template change is mandated; the review's Section 3 note is informational. I judged the `skill-implementation.md` standing Mode-B voice-authority note does **not** warrant a documentation touch: the review (Recommendation 1) explicitly confirms the generalization ("any content-authoring task whose deliverable is prose the reader reads for tone") is already at the right altitude for the blocked `in-plugin-docs` phases 2–5 to inherit — the note is a confirmation, not a change request. Accordingly **no catalogue edit and no `composition-diagram.md` update were needed** (no template file created, no applicability changed).

---

## Validation status

No fix touched `docs-site/` code or content — all edits are praxis metadata (`tasks/index.yaml` inline comments) and the lessons system. The prompt's docs-site re-validation gate ("If any fix touched `docs-site/` code or content, re-run docs-test/docs-build/check-field-reference + tree-wide sweep") is therefore not triggered; the Appendix A green gates and clean sweep from the review remain valid at HEAD. Both edited YAML files parse cleanly.

Coordination-note token flips: none. The sole prior note (dvr-2-review em dashes outside field-reference) was already `(closed: dvr-2-review)` and confirmed REMEDIATED by the review's tree-wide sweep; no `(open)` note remained for this wave to flip.

## Files changed
- `.context/praxis/specs/docs-voice-remediation/tasks/index.yaml` (dvr-2-1 + dvr-4-1 `advisory_template` clarifying comments)
- `.context/praxis/lessons/index.yaml` (`total_lessons` 80→81; new entry appended)
- `.context/praxis/lessons/detector-must-not-contain-its-own-token.md` (new)

## Next step
Proceed to **documentation** (per the human-decision routing on the clean-APPROVE spine), which should record the `type: review-fix` progress session and set `next_task` to `dvr-final`. This step did not record a progress session or commit — both are owned downstream (documentation records the session; the orchestrator commits). `dvr-final` performs the `active.yaml`→`completed.yaml` move and the Criterion-6 `docs-voice-rewrite` → `docs-voice-remediation` rename in `in-plugin-docs/spec.md`.
