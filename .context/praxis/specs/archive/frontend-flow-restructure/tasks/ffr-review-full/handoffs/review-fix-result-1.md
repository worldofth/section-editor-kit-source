# Review-Fix Result — ffr-review-full (Full-Spec Review)

**Task:** ffr-review-full review-fix — remediate the human-decision-approved scope from the full-spec review.
**Scope source:** `handoffs/human-decision-result-1.md` (authoritative). Decision 1 REQUEST_CHANGES/fix-all on code findings L1/L2/L3; Decision 2 APPROVE lesson weight bump; Decision 3 APPROVE all three template-catalogue recommendations.
**Path taken:** inline (all edits are markdown/docs + two comment-only Astro-infra touches; ≤ a dozen files — well within the inline threshold). No task creation.
**Progress session:** `progress/session-030.md` (type: review-fix), registered in `progress/index.yaml`.
**Hard constraints honoured:** no `active → completed` migration (spec still in `active.yaml`, absent from `completed.yaml`); no `git commit` (working-tree/staged only).

## Findings Addressed

| Finding | Severity | Status | Files | What changed |
|---------|----------|--------|-------|--------------|
| L1 | Low | Fixed | 6 progress sessions | Appended a `→ RESOLVED: see (closed: …)` traceability back-pointer to each of the 9 genuinely-closed `(open)` coordination-note marker lines (append-only; origin text verbatim) so a naive closure grep is trustworthy. |
| L2 | Low | Fixed | `init/SKILL.md`, `PlaceholderCard.astro`, `playground/.gitignore` | Genericised the remaining spec-internal provenance refs out of the infra mirrors, in lockstep between real source and SKILL mirror. |
| L3 | Low | Fixed | `progress/session-008.md`, `ffr-2-3/handoffs/process-reflection-documentation.md` | Added retroactive accuracy-correction notes to the two residual AVL-conflation narratives (the primary handoff was already corrected at ffr-2-review). |

### L1 detail — cross-checked each `(open)` origin against its `(closed:)` line, then annotated

9 marker lines, all genuinely dispositioned:

| Origin marker | Note | Closed by | Consolidating `(closed:)` evidence |
|---|---|---|---|
| session-001.md:84 | [ffr-1-1] init mirrors | ffr-7-1 | session-020/021 (init rework; implicit — no exact-tag closed line, now made explicit) |
| session-003.md:89 | [ffr-1-2] init File-5 nav mirror | ffr-7-1 | session-020.md:40 |
| session-011.md:96 | [ffr-1-1, re-carried] | ffr-7-1 | session-020/021 |
| session-011.md:100 | [ffr-3-1] governing-spec four-source prose | ffr-9-2 | session-024.md:41 (consolidated with [ffr-8-2]) |
| session-013.md:65 | [ffr-4-1] init altitude scaffold | ffr-7-1 | session-020 deviation #5 (implicit) |
| session-013.md:75 | [ffr-1-1] DRIFT-GUARD mirrors Files 1–5 | ffr-7-1 | session-020/021 mirror-parity audit |
| session-015.md:29 | [ffr-5-1] init lists deleted page-scaffold.md | ffr-7-1 | session-020 (zero `page-scaffold` hits at HEAD, verified) |
| session-017.md:60 | [ffr-6-1] library read-location | ffr-8-1 | session-022.md:55 |
| session-023.md:68 | [ffr-8-2] routes.md init catalogue | ffr-9-2 | session-024.md:41 (consolidated with [ffr-3-1]) |

The three init/SKILL.md families ([ffr-1-1]/[ffr-4-1]/[ffr-5-1]) had **no explicit consolidating `(closed:)` line with their exact tag** — closure was implicit in the ffr-7-1 init rework — which is exactly why the naive grep was untrustworthy; the back-pointer now names ffr-7-1 / session-020 explicitly. The `session-005.md` hits for the literal string `COORDINATION-NOTE (open):` are prose descriptions (ellipsis placeholders) of the already-`(closed: ffr-7-1)` source-tree markers in `scripts/generate-playground-nav.mjs`, not live markers — no annotation needed.

### L2 detail — lockstep genericisation, byte-parity preserved

Comprehensive `ffr-[0-9]|research §|spike|frontend-flow-restructure` sweep located the residual provenance; genericised in lockstep so the SKILL mirror still byte-matches its real source:

- `playground/src/components/PlaceholderCard.astro` (real File 2): descriptive comment body genericised to byte-match its already-genericised SKILL mirror (dropped `the ffr-1-1 spike proves out` and the `(research §1)` sentence). Extract-and-diff vs `init/SKILL.md` File-2 body → IDENTICAL.
- `playground/.gitignore` (real File 7) **and** `init/SKILL.md` File-7 mirror: `# Astro build-then-serve playground (ffr-1-1) — generated artefacts.` → `# Astro build-then-serve playground — generated artefacts.` (both sides).
- `init/SKILL.md` adopter-facing prose (~line 686): `an accepted standing deviation from ffr-1-review; … Phase 8's to own` → `an accepted, documented standing deviation; a styled browse shell can own the styling later …`.

Post-fix mirror-surface sweep is clean. The `ffr-*` refs in `generate-playground-nav.mjs` lines 8–28 are the two `COORDINATION-NOTE` blocks — the documented spec-internal-register exception, deliberately omitted from the SKILL mirror; left verbatim (not in scope for genericisation).

Note (unchanged non-finding): the review's "Files 3/6" framing was slightly imprecise about which mirror carried the residue; the authoritative comprehensive sweep placed it in File 2 (real source), File 7 (both sides), and one prose line. All are now genericised.

### L3 detail — residual AVL-conflation narratives corrected

`documentation-result-1.md` was already corrected at ffr-2-review (commit 944ecdcd, present at HEAD). The same wrong-spec conflation survived in two sibling narratives; added `Post-hoc accuracy correction (ffr-review-full, finding L3)` blockquotes to both (append-only, original text preserved):

- `progress/session-008.md` — states the spec under review is `frontend-flow-restructure/spec.md` (six rows A1–A6: A1 at ffr-1-review, A2/A6 at ffr-2-2, A3/A4/A5 Pending for Phases 5/3/8), and that `frontend-framework/spec.md`'s AVL was never touched by ffr-2-3, so no shipped deliverable was corrupted.
- `ffr-2-3/handoffs/process-reflection-documentation.md` — matching correction note.

## Lesson Changes Applied (Decision 2)

- `.context/praxis/lessons/index.yaml`: `astro-underscore-prefix-excludes-pages-routing` **weight 2 → 3**; summary's trailing "Emerging (one instance)" replaced with the recurrence + human-approved-promotion note.
- `.context/praxis/lessons/astro-underscore-prefix-excludes-pages-routing.md`: Validation section updated to record the 2nd/3rd/4th de-facto applications (design/wireframe/init surfaces) and the weight-3 promotion.
- `total_lessons` unchanged (74). The index schema tracks **no weight-sum aggregate**, so there is no counter to update; no lesson added.

## Template Catalogue Changes Applied (Decision 3)

- **Rec 1** — `generator/praxis-route-update.md`: the single frontmatter no-change section is now a **two-branch discipline** — default (frontmatter verbatim) and **substrate-changed** (authorised `description`/trigger-phrase rewrite, identity-key set `name`/`argument-hint`/`user-invocable`/`model`/`effort` held verbatim, recorded as a pre-approved Deviation). The "What You Do NOT Do" absolute was softened to protect the identity-key set while permitting the authorised `description` rewrite.
- **Rec 2** — `generator/context-references-conventions.md`: added a "Two context-delivery modes" section naming **Mode A** (static `context-references.md`) and **Mode B** (empty `context[]` + annotated runtime-read list, live-files-win — the zero-static-file frontend-flow-restructure house convention) with a selection heuristic. `composition-diagram.md`: added a cross-cutting "Context-delivery mode selection" authoring rule + updated the `context-references-conventions.md` catalogue entry.
- **Rec 3** — two new generator archetype templates authored and registered (H3 subsection + Template Reference entry + selection guidance, mirroring session-028's `diagram-authoring.md` registration):
  - `generator/wholesale-route-rewrite.md` — wholesale rewrite of an existing route SKILL riding a substrate migration (ffr-5-1/6-1/7-1 archetype).
  - `generator/framework-reference-doc.md` — from-scratch framework reference doc (ffr-2-1 archetype).

**Composition-diagram sync:** both new template files have a subsection AND a Template Reference entry; the `praxis-route-update.md` entry/subsection updated for the two-branch change; the `context-references-conventions.md` entry updated for the two modes. No template files removed/renamed. Generator category heading stays plural. Verified: every new subsection points to an existing file; Reference list and subsections agree.

## Validation

| Gate | Command | Exit | Result |
|------|---------|------|--------|
| type-check | `npm run type-check` | 0 | PASS |
| lint | `npm run lint` | 0 | PASS |
| build (incl. Astro playground build) | `npm run build` | 0 | PASS |

- Gates were re-run because L2 touched two real `playground/` source files (a `.astro` frontmatter comment and a `.gitignore` comment — both comment-only, semantically inert); all three green, per `test-failures-never-out-of-scope`.
- Mirror-parity re-verified by extract-and-diff (File 2 + File 7 SKILL mirrors byte-match real sources).
- **No diagram was touched** → no mermaid-cli parse in scope.
- All other edits are markdown/docs (progress sessions, handoffs, lessons, templates) — no further mechanical gate implicated.
- Closure boundary confirmed: `frontend-flow-restructure` still in `active.yaml`, absent from `completed.yaml`; no commit.

## Deferred Findings

None — the human elected fix-all and every approved item was remediated inline.

## Re-Review Recommendation

**Light re-review warranted.** The remediation was multi-file (9 progress-session annotations, a lockstep real+mirror genericisation across two Astro-infra surfaces, three template-catalogue edits including two net-new generator templates) but touched **no runtime-source semantics** (all gates green). A confirmation pass over (a) L1 back-pointer completeness, (b) L2 mirror byte-parity, and (c) the two new templates' composition-diagram registration is sufficient; a full re-run is not required.

## Next Step

Proceed to the ffr-review-full documentation step, then `ffr-final` for the `active → completed` migration (NOT performed here by design).
