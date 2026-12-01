# Session 030 — ffr-review-full Review-Fix

**Task:** ffr-review-full — full-spec review-fix — remediate all three human-decision-approved decisions (Code findings L1/L2/L3; lesson weight bump; three template-catalogue recommendations)

**Timestamp:** 2026-08-19T20:00:00Z

**Status:** passed

**Type:** review-fix

## Summary

The full-spec review of `frontend-flow-restructure` returned APPROVE with three non-blocking Low findings plus a lesson weight-bump candidate and three template-catalogue recommendations. The human elected REQUEST_CHANGES / fix-all on the code findings and APPROVE on the lesson bump and all three catalogue recommendations. This review-fix remediated all of it inline (no task creation — the scope is markdown/docs edits across ≤ a dozen files, well within the inline threshold). No `active → completed` migration was performed (reserved for `ffr-final`); no git commit (orchestrator owns commits).

## Findings Addressed

| Finding | Severity | Status | What changed |
|---------|----------|--------|--------------|
| L1 — `COORDINATION-NOTE (open)` grep returns dispositioned-but-verbatim origin notes | Low | Fixed | Appended a `→ RESOLVED: see (closed: …)` traceability back-pointer to each of the **9** genuinely-closed `(open)` marker lines across 6 progress sessions, so a naive closure grep is trustworthy. Append-only; origin note text preserved verbatim. |
| L2 — Phase-7 inline-mirror comment genericisation inconsistent | Low | Fixed | Genericised the remaining spec-internal provenance refs out of the infra mirrors, in lockstep between real source and SKILL mirror. |
| L3 — ffr-2-3 documentation-result AVL narrative inaccuracy | Low | Fixed | The primary handoff (`documentation-result-1.md`) was already corrected at ffr-2-review; added matching retroactive-accuracy correction notes to the two residual conflated narratives (`session-008.md`, `process-reflection-documentation.md`). |

### L1 — coordination-note back-pointers (9 marker lines, 6 files)

Cross-checked each `(open)` origin against its consolidating `(closed:)` line first, then appended a back-pointer. Mapping:

- `session-001.md:84` `[ffr-1-1]` init mirrors → closed by **ffr-7-1** (session-020/021)
- `session-003.md:89` `[ffr-1-2]` init File-5 nav mirror → closed by **ffr-7-1** (explicit closed line session-020.md:40)
- `session-011.md:96` `[ffr-1-1, re-carried]` → closed by **ffr-7-1** (session-020/021)
- `session-011.md:100` `[ffr-3-1]` governing-spec four-source prose → closed by **ffr-9-2** (consolidated closed line session-024.md:41)
- `session-013.md:65` `[ffr-4-1]` init altitude scaffold → closed by **ffr-7-1** (session-020 deviation #5)
- `session-013.md:75` `[ffr-1-1]` init DRIFT-GUARD mirrors Files 1–5 → closed by **ffr-7-1** (mirror-parity audit)
- `session-015.md:29` `[ffr-5-1]` init lists deleted page-scaffold.md → closed by **ffr-7-1** (zero `page-scaffold` hits at HEAD)
- `session-017.md:60` `[ffr-6-1]` library read-location → closed by **ffr-8-1** (explicit closed line session-022.md:55)
- `session-023.md:68` `[ffr-8-2]` routes.md init catalogue entry → closed by **ffr-9-2** (consolidated closed line session-024.md:41)

The three init/SKILL.md families ([ffr-1-1]/[ffr-4-1]/[ffr-5-1]) had no explicit consolidating `(closed:)` line with their exact tag — the closure was implicit in the ffr-7-1 init rework — which is precisely why the naive grep was untrustworthy; the back-pointer now names ffr-7-1 / session-020 explicitly. The four `session-005.md` hits for the literal string are prose descriptions (ellipsis placeholders) of the already-`(closed: ffr-7-1)` source-tree markers in `scripts/generate-playground-nav.mjs`, not live note markers, so they need no annotation.

### L2 — mirror-comment genericisation (lockstep real + SKILL)

Comprehensive `ffr-[0-9]|research §|spike|frontend-flow-restructure` sweep found the residual provenance in the mirror surfaces, genericised in lockstep to preserve byte-parity:

- `playground/src/components/PlaceholderCard.astro` (real File 2) — genericised the descriptive comment body to byte-match its already-genericised SKILL mirror (dropped `the ffr-1-1 spike proves out` and the `(research §1)` sentence). Parity restored (extract-and-diff IDENTICAL to init/SKILL.md File 2 body).
- `playground/.gitignore` (real File 7) **and** `.frameworks/frontend/routes/init/SKILL.md` File-7 mirror — both `# Astro build-then-serve playground (ffr-1-1) — generated artefacts.` → `# Astro build-then-serve playground — generated artefacts.` (lockstep).
- `.frameworks/frontend/routes/init/SKILL.md` prose (~line 686) — `an accepted standing deviation from ffr-1-review; … Phase 8's to own` → `an accepted, documented standing deviation; a styled browse shell can own the styling later …`.

Post-fix sweep of the mirror surfaces is clean. The `ffr-*` refs remaining in `scripts/generate-playground-nav.mjs` lines 8–28 are the two `COORDINATION-NOTE` blocks — the documented spec-internal-register exception, deliberately omitted from the SKILL mirror; left verbatim.

### L3 — residual AVL-conflation narratives

`documentation-result-1.md` was already corrected at ffr-2-review (commit 944ecdcd, present at HEAD). The full-spec reviewer's L3 pointed at the same conflation surviving in the sibling narratives. Added retroactive `Post-hoc accuracy correction (ffr-review-full, finding L3)` blockquotes to:
- `progress/session-008.md` (the durable ffr-2-3 documentation session) — names the correct spec (`frontend-flow-restructure`, six rows A1–A6), the correct dispositions (A1 at ffr-1-review, A2/A6 at ffr-2-2, A3/A4/A5 Pending for Phases 5/3/8), and states no shipped deliverable was corrupted. Append-only; original text preserved.
- `tasks/ffr-2-3/handoffs/process-reflection-documentation.md` — matching correction note.

## Lesson Changes Applied (Decision 2 — APPROVE)

- `astro-underscore-prefix-excludes-pages-routing`: **weight 2 → 3** in `.context/praxis/lessons/index.yaml` (rationale: predicted recurrence in Phases 5/6/7 held — guardrail hand-encoded into design / wireframe / init surfaces = 2nd/3rd/4th de-facto application). Index summary's trailing "Emerging (one instance)" replaced with the recurrence + promotion note.
- `.context/praxis/lessons/astro-underscore-prefix-excludes-pages-routing.md` Validation section updated to record the three de-facto applications and the weight-3 promotion.
- `total_lessons` unchanged (74) — no lesson added; the index schema tracks no weight-sum aggregate, so no counter to update.

## Template Catalogue Changes Applied (Decision 3 — APPROVE all three)

- **Rec 1** — `.context/praxis/templates/generator/praxis-route-update.md`: replaced the single "Trigger-Phrase / Frontmatter No-Change Discipline" section with a **two-branch** discipline (default no-change branch + authorised substrate-changed `description`/trigger-rewrite branch preserving the identity-key set `name`/`argument-hint`/`user-invocable`/`model`/`effort`, recorded as a pre-approved Deviation). Softened the "What You Do NOT Do" absolute to protect the identity-key set while allowing the authorised `description` rewrite.
- **Rec 2** — codified "empty `context[]` + annotated runtime-read list (live-files-win)" as **Mode B**, a first-class named context-delivery mode, in `.context/praxis/templates/generator/context-references-conventions.md` (new "Two context-delivery modes" section) + a new cross-cutting "Context-delivery mode selection" authoring rule in `composition-diagram.md` + updated its catalogue entry.
- **Rec 3** — authored two new generator archetype templates and registered both in `composition-diagram.md` (H3 subsection + Template Reference entry + selection guidance, mirroring the session-028 `diagram-authoring.md` registration):
  - `generator/wholesale-route-rewrite.md` — wholesale rewrite of an existing route SKILL riding a substrate migration (ffr-5-1/6-1/7-1 archetype).
  - `generator/framework-reference-doc.md` — from-scratch framework reference doc (ffr-2-1 archetype).

**Composition-diagram sync:** both new template files have a subsection AND a Template Reference entry; the `praxis-route-update.md` entry/subsection were updated for the two-branch change; the `context-references-conventions.md` entry was updated for the two modes. No template files were removed or renamed. Category heading stays plural ("Generator Templates").

## Validation

Source/script gates — I touched two real source files under `playground/` (`PlaceholderCard.astro` comment body, `.gitignore` comment), both comment-only and semantically inert, but re-ran the affected JS gates per `test-failures-never-out-of-scope`:

| Gate | Command | Exit | Result |
|------|---------|------|--------|
| type-check | `npm run type-check` | 0 | PASS |
| lint | `npm run lint` | 0 | PASS |
| build (incl. Astro playground build) | `npm run build` | 0 | PASS |

Mirror-parity re-verified (extract-and-diff): File 2 (`PlaceholderCard.astro`) and File 7 (`.gitignore`) SKILL mirrors byte-match their real sources. No diagram was touched, so no mermaid-cli parse was in scope. All other edits are markdown/docs (progress sessions, handoffs, lessons index/detail, templates) — no further mechanical gate implicated. Closure boundary held: `frontend-flow-restructure` remains in `active.yaml`, absent from `completed.yaml`; no commit made.

## Re-Review Recommendation

A light re-review is warranted: the remediation was multi-file (nine progress-session annotations, a lockstep real+mirror genericisation across two Astro-infra surfaces, and three template-catalogue edits including two net-new generator templates). None of it touched runtime source semantics (all gates green), so a full re-run is not required — a confirmation pass over the L1 back-pointer completeness, the L2 mirror parity, and the two new templates' composition-diagram registration is sufficient.

## Derivation Notes

Session 029 recorded the ffr-9-review documentation. ffr-review-full's review + human-decision steps preceded this; this review-fix is the next artefact — session 030. The next task after documentation is `ffr-final` (the `active → completed` migration), which this step deliberately did NOT perform.
