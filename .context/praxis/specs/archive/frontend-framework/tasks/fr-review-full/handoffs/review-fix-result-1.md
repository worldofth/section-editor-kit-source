# Review-Fix Result — fr-review-full (Full-spec closure review)

**Spec**: frontend-framework
**Step**: review-fix (Phase 999 closure gate — terminal)
**Review report**: `.context/praxis/specs/frontend-framework/reviews/full-spec-review.md`
**Predecessor handoffs read**: `handoffs/review-result-1.md`, `handoffs/human-decision-result.md`
**Executed**: 2026-08-06

Scoping honoured the human-decision record verbatim (no re-ask). Decision 1 = REQUEST_CHANGES "fix all" (L1/L2/L3, all Low); Decision 2 = lesson no-op; Decision 3 = apply all three template recommendations inline. All four Closure-Time Boundaries held — no Phase 6 evidence rewritten, no subject/target deliverable manufactured, no architectural/downstream concern executed inline, no consumer-over-canonical alignment. None of the three Lows tripped a boundary (pure portability prose scrubs). The diagram flip to `implemented` was NOT performed (documentation step owns it); there is no diagram finding.

## Code Findings Addressed (finding → file → change)

### L1 — stale `routes.md` `## Status` prose
- **File**: `.frameworks/frontend/routes.md` (line 9)
- **Change**: Replaced the stale paragraph ("no route SKILL directories exist under `.frameworks/frontend/routes/` — every link below dangles until its owning phase lands", plus the `init` Phase 3 … `library` Phase 7 landing schedule and the brand/marketing "written once ahead" rationale) with shipped-state prose: all five routes shipped, each with a SKILL directory, every link resolving, grouped by workshop stage (`init` bootstrap; `sitemap`/`wireframe` planning; `design` design; `library` support).

### L2 — downstream production-stack names genericised
- **Files/sites**: `.frameworks/README.md:37`; `design/SKILL.md:14,20,158`; `sitemap/SKILL.md:20,158`; `wireframe/SKILL.md:20,163`; `library/SKILL.md:135`.
- **Change**: Genericised to stack-agnostic phrasing mirroring the already-genericised `pin-rationale.md` ("the project's production templating language"): "Blade templates" → "production templates"; "SEK YAML config" → "production configuration"; "real Blade/SEK theme" / "real SEK theme" → "the production theme"; "port near-mechanically to Blade later" → "port near-mechanically to the project's production templating language later". Replacements only — no fallback phrasing left alongside.
- **Deliberately untouched** (per scope): `pin-rationale.md` (already correct); `--sek-*` design-token references (framework contract, explicitly permitted, not part of this finding); infra tokens `playground` / `design:dev` / `agent-browser` (framework-standard infra, permitted).

### L3 — spec-phase-number cross-references to sibling routes
- **Files/sites**: `design/SKILL.md:14` ("`library` route (Phase 7)" → "`library` route"), `design/SKILL.md:160` ("`sitemap` (Phase 4), `wireframe` (Phase 5), and `library` (Phase 7)" → "`sitemap`, `wireframe`, and `library`"); `sitemap/SKILL.md:160` ("`wireframe` (Phase 5), `design` (Phase 6), and `library` (Phase 7)" → "`wireframe`, `design`, and `library`"); `wireframe/SKILL.md:14` ("`design` route (Phase 6)" → "`design` route"), `wireframe/SKILL.md:165` ("`sitemap` (Phase 4), `design` (Phase 6), and `library` (Phase 7)" → "`sitemap`, `design`, and `library`").
- **Change**: Removed the meaningless-in-a-copied-project spec-phase numbers from sibling-route cross-references, leaving plain route-name references.
- **Deliberately untouched** (not in scope; not flagged by the review's L3 enumeration): each route's own internal workshop phase gates (Phase 1–4), `sitemap/SKILL.md:39`'s "Phase 4 artefact" (the route's own close phase), `init/SKILL.md:14`'s Phase 1/2/4 build-phase references, and the pin-templates' "Phase 7 cross-source parity audit" references — none are sibling-route cross-references.

No deferred findings — all approved findings fixed.

## Template Catalogue Edits Applied (Decision 3)

| Rec | Target (file § heading) | Disposition |
|-----|-------------------------|-------------|
| Rec 1 | `generator/session-skill.md` § "The Four-Element Contract" (four-element-discipline paragraph) | **Applied (strengthen).** Prior note already stated "expected resolution, not a deviation" + "four independently spot-checkable elements". Added the deviation-budget angle the recommendation specifically named: re-derivation is `pre_approved: true, budget_counted: false` at most, does not increment the budget, and a countable classification is the error — rather than duplicating a second note. |
| Rec 2 | `generator/session-skill.md` § "Behavioural-Validation Evidence" (new H2) | **Applied (add).** New section pointing to `generator/general.md` § "Conversational-vs-Autonomous Validation (main-thread execution discipline)" and siblings; enumerates main-thread execution, verbatim recording, browser-leg md5 evidence, AVL road-test handoff shape. Closes the gap `fr-4-1`/`fr-5-1`/`fr-6-1` each hand-grafted. |
| Rec 3a | `review/phase-review.md` § "Specific Recommendations" (`**Template**` bullet) | **Applied (add).** Now requires a concrete `file.md § ## Heading` anchor (not a descriptive label), the way findings cite `file:line`. |
| Rec 3b | `documentation/standard.md` § "How to Work" | **Applied (add) to the documentation-step template.** Read-before-write precondition note (`cat`/`sed`/`grep` do not register the Read the Edit/Write tools need). `generator/general.md` already carried the equivalent (line 68), so only the documentation-step half needed adding. |
| Rec 3c | agent-browser MEMORY notes | **Already satisfied (no-op).** MEMORY.md lines 33–34 already carry the absolute-screenshot-path requirement and the kill-then-port-probe teardown discipline (added by fr-6-1). |
| Rec 3d | `documentation/deviation.md` Step 3a AVL grep | **Already satisfied (no-op).** Line 118 already uses `rg -n 'Assumption Validation Log'` (plain substring) with the explicit "not a `^## `-anchored pattern — level-3 `### Assumption Validation Log` heading" rationale. |

**Composition-diagram sync**: reviewed, no change needed — every edit is in-place; no template file was added, renamed, or removed.

## Lesson Changes

None. Decision 2 was APPROVE with no lesson-index changes. `lessons/index.yaml` untouched.

## Validation / Re-grep Verification

No mechanical code gates re-run: no file under `playground/`, `scripts/`, or `package.json` was touched — all edits are prose/metadata in `.frameworks/` and `.context/praxis/templates/`. Phase 2 code stays green at HEAD per the review's Validation Results. Re-grep of the corrected surfaces:

- **L2**: `rg "Blade|SEK YAML config" .frameworks/frontend/ .frameworks/README.md` → **zero matches** (was 9 lines pre-fix).
- **L3**: `rg "\((Phase [4-7])\)" .frameworks/frontend/routes/` → **zero matches**.
- **L1**: `.frameworks/frontend/routes.md:9` now carries the shipped-state Status prose; "dangles" / "will surface" gone. `docs/README.md` re-checked — no stale-status / stack-name / phase residue (not in L1/L2/L3 scope, confirmed clean).
- **Rec 1**: budget-neutral clause present in `session-skill.md:80`.
- **Rec 2**: `## Behavioural-Validation Evidence` present at `session-skill.md:136`.
- **Rec 3a**: heading-anchor requirement present at `phase-review.md:404`.
- **Rec 3b**: read-before-write note present at `standard.md:47`.
- **Rec 3c / 3d**: confirmed already present at MEMORY.md:33–34 and deviation.md:118.

## Re-Review Recommendation

Recommend a lightweight re-review (or the documentation-step's closure verification) to confirm remediation. The three Lows were the only findings and all three are scrubbed with zero-match re-greps against their canonical surfaces; the two genuinely-missing template recommendations (Rec 2, Rec 3a) plus the two strengthen/add items (Rec 1, Rec 3b) are applied inline, and the two already-present items (Rec 3c, Rec 3d) verified. No blocker remains to the documentation step flipping the diagram to `implemented` and `fr-final` advancing the spec `active → completed`.
