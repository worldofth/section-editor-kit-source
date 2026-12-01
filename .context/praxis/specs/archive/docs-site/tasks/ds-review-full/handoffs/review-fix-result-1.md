# Review Fix: ds-review-full

## Scope (from human-decision)

Verbatim from `handoffs/human-decision-result-1.md` (2026-09-17T10:08:11Z). Review verdict: APPROVE (no Critical/High); human elected REQUEST_CHANGES — fix all.

| Decision | Verdict | Items in Scope |
|----------|---------|----------------|
| Decision 1 (code/content) | REQUEST_CHANGES — fix all | M1, L1, L2, L3, + author `follow-up.md`. Live-verification sidebar → (b) WAIVE. |
| Decision 2 (lessons) | Approve | `enumerate-then-reconcile-for-completeness-contracts` — Approve sharpening (fold ds-9-review durable-greppable clause into detail). `capture-evidence-verified-not-re-run-for-asset-gates` — no change (confirmatory). |
| Decision 3 (templates) | Approve both | T1 — author `generator/product-docs-content.md`. T2 — add documentation-template "literal-per-item token + self-grep" ledger clause. |

Complexity assessment: **inline fix path** (the closure-phase default). All items are documentation/metadata/template/lesson amendments — no content, product code, or runtime source touched, no red gate at HEAD. No task creation, no sub-phase (forbidden at closure). No deviation from the inline default.

## Findings Addressed

| Finding | Severity | Status | Notes (file) |
|---------|----------|--------|--------------|
| M1 — A3 not fully final (live Netlify deploy) | Medium | Fixed | `spec.md` A3 Outcome → closed-with-deferral, status stays Refined; carried to `follow-up.md` item 2 |
| L1 — phase table stops at Phase 9 | Low | Fixed | `spec.md` Implementation-Phases table → rows 9.5/10/11 added, each "(post-review insertion)" |
| L2 — two `(open)` coordination-note tokens | Low | Fixed | `[ds-10-5]` → `(closed: ds-review-full — cosmetic, no fix owed)` in `session-038.md`; `[ds-9-1 → domain-binding]` left open + carried to `follow-up.md` item 1 |
| L3 — DB-teardown evidence under-documented | Low | Fixed (process note) | one-line reinforcement in `fixture-isolation-for-round-trip-tests.md` detail; cross-noted in `follow-up.md` Process Notes. No code action (no demonstrated leak) |

## Deferred Findings (to follow-up.md)

| Item | Source | Reason |
|------|--------|--------|
| Custom-domain binding + `astro.config.mjs` `site` + sitemap emission | `[ds-9-1 → domain-binding]` (session-023:179, stays open); ds-1-review L3 | No real domain to bind/verify against; single downstream step gated on domain purchase |
| Live Netlify deploy verification | M1; AVL A3 | Only the live build/deploy dimension is unverified; depends on a connected site behind the unpurchased domain |
| REST security hardening | ds-10-7; `plans/rest-security-hardening.md` | Plugin-security code work, structurally distinct from a docs spec; already scoped into its own plan |

(L2's `[ds-10-5]` and the L3 process note are close-not-carry / process-only — NOT successor-spec work, correctly kept out of `follow-up.md`'s Deferred Items.)

## Spec Amendments Applied

- `spec.md` A3 row (M1): Outcome cell appended with **"Closed-with-deferral (ds-review-full): status stays Refined — not advanced to Confirmed. The live Netlify build/deploy was never executed because no custom docs domain has been purchased… deferred to a successor spec and carried forward in `follow-up.md`."** Current-Status column unchanged (still "Refined").
- `spec.md` Implementation-Phases table (L1): three rows added after Phase 9 —
  - `| 9.5 | Post-review content completion **(post-review insertion)** | … | complete | 9 | project-plan.md |`
  - `| 10 | Post-review remediation **(post-review insertion)** | … MIXED phase … | complete | 9.5 | project-plan.md |`
  - `| 11 | Post-closure content polish **(post-review insertion)** | … | complete | 10 | project-plan.md |`
- `progress/session-038.md` (L2): `COORDINATION-NOTE (open): [ds-10-5]` → `COORDINATION-NOTE (closed: ds-review-full — cosmetic, no fix owed): [ds-10-5]` + RESOLUTION line; self-grep annotation updated to record the present-day 0-open-hits state.
- `follow-up.md` created: three Deferred Items (domain-binding/sitemap; live Netlify deploy; REST hardening) + a Process Notes section (L3 DB-seeding hard-delete reinforcement).
- `tasks/index.yaml` `meta.deviation_tracking`: **no change** — the review recount confirmed the counter accurate (exactly 3 `budget_counted: true`: ds-3-1, ds-4-2, ds-6-1, matching `current_count: 3`), so no reconciliation was owed.
- `progress/index.yaml`: session 45 registered (`total_sessions`/`last_session` → 45).

## Lesson Changes Applied

- `enumerate-then-reconcile-for-completeness-contracts.md` (Decision 2): added a "Closure validation (docs-site ds-review-full)" paragraph to the detail folding in the full-spec evidence — the durable-greppable half was the spec's single most load-bearing discipline across 6+ tasks (ds-3-1 43rd type, ds-8-1 43/43, the manifest reconciliations, ds-10-6 CLI-rename sweep), with the L2 residual at closure as the recurring failure mode. **Index summary unchanged** — it already carries the durable-greppable-artefact clause from the ds-9-review sharpening; no material summary change, so per the human decision's conditional ("update the index entry if the summary changes") no index edit was made and no weight change was approved (kept at 3).
- `fixture-isolation-for-round-trip-tests.md` (Decision 1 L3): one-line DB-seeding hard-delete reinforcement added to the detail. (This is the L3 process note, sanctioned by the prompt's "e.g. a lesson detail" direction; index summary/weight unchanged.)

## Template Catalogue Changes Applied

- `generator/product-docs-content.md` (Decision 3 T1): **new template** — a content-authoring variant of `generator/general.md` for net-new instructional prose describing a shipped product under a truthfulness-against-source pin, covering the four approved disciplines: prose-only-page conventions, screenshot wiring via the manifest `consumedBy` two-way index, source-of-definition helper attribution (`deriveBaseProperties()` vs editor-form `COMMON_OPTION_HANDLES`), and product-tier-badge discipline (badge answers only "free or premium", confirmatory leak grep).
- `documentation/standard.md` (Decision 3 T2): **new "Step 3e: Per-Item Ledger Discipline (General)"** generalising the coordination-note register's "one greppable line-start token per item + self-grep before close" shape to any per-item ledger a documentation session writes.
- **Composition diagram sync** (`templates/composition-diagram.md`): updated in the same pass — (1) the line-179 "product-documentation-brief (no template yet)" catalogue-note rewritten to "NOW A TEMPLATE: `generator/product-docs-content.md`" recording the three-instance threshold met (lpl-5-1 + 6 docs-site tasks) and the ds-review-full T1 promotion; (2) a full catalogue entry for `product-docs-content.md` added after the `markdown-content-authoring.md` entry (with selection guidance vs its four neighbours); (3) the template-index list entry added. T2's clause landed inside the already-tracked `documentation/standard.md`, so no new file to register there — noted, no additional diagram edit needed for T2.

## Validation Results

- **No canonical gate re-run warranted.** Every edit is praxis bookkeeping / spec / lesson / template content. `git status --porcelain` confirms zero files under `docs-site/`, `site/`, `src/`, or `cli/` were touched — no docs-site content/config/generator and no runtime source (plugin PHP / CLI / plugin JS) changed. The review's green-at-HEAD gate set (docs-build / docs-test / docs-type-check / free 550 + premium 260 PHPUnit / cli-test 51) is therefore not invalidated; per the prompt's "purely documentation/metadata" clause the docs gates plus the review's already-green confirmation suffice, and the base template's "post-closure-audit source changes" rule does not trigger (no source changed).
- **Self-grep confirmations (required by the task constraints):**
  - L1: `rg '^\| 9\.5 \||^\| 10 \||^\| 11 \|' spec.md` → all three rows present with "(post-review insertion)". ✓
  - L2a: `rg 'COORDINATION-NOTE \(open\)' session-038.md` → exit 1 / 0 hits (the `[ds-10-5]` token successfully flipped to closed). ✓
  - L2b: `rg 'COORDINATION-NOTE \(open\).*domain-binding' session-023.md` → 1 hit (domain-binding note correctly left open as carry-forward, not force-closed). ✓
  - M1: A3 Outcome carries "Closed-with-deferral (ds-review-full)", Current-Status column still "Refined". ✓
  - follow-up.md: 3 Deferred Items present. ✓

## Re-Review Recommendation

**No re-review needed** — narrow inline amendments (2 spec edits + `follow-up.md` + 1 token flip + 2 lesson-detail edits + 2 template edits + composition-diagram sync), no correctness impact, no runtime/docs-content surface touched. The documentation step's AVL final-status sweep is the implicit re-check for A3's intentionally-non-final status. Recommend the documentation step proceed directly, then `ds-final`.

## Note to documentation step

`meta.deviation_tracking` needs no reconciliation (counter verified accurate at review). No `ds-review-full` passed/failed mark was written (documentation owns that). No `completed.yaml` / `active.yaml` write performed (ds-final's scope). No git commit run (orchestrator owns git).
