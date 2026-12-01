# Generator Result — ffr-9-2: Cross-spec reconciliation & closure disposition

## What was implemented

Phase 9's documentation-honesty work: I reconciled the two governing specs that `frontend-flow-restructure` reopened, authored this spec's Closure Disposition, and closed the open `[ffr-8-2]` `routes.md` coordination note. The restructure's code is fully shipped (Phases 1–8); this task closes the spec's own record so that no reconciled prose still asserts the retired render/model or the pre-restructure parity count as current.

Four surfaces, all markdown/YAML prose:

1. **quality-floor spec** — restated the Problem-Statement no-reopen relationship promise as superseded history, reconciled its self-contradictory "four-source" count (seven places) to the shipped "six-source", and reconciled the Problem-Statement render-medium (`raw-Tailwind-HTML` / `Vite` → static / Astro build-then-serve).
2. **framework spec** — reconciled the stale non-Data-Models prose (Problem Statement, Requirements, Testing Strategy, Acceptance Criteria) from the retired raw-Tailwind-HTML / Vite / four-source model to the shipped Astro / composition / six-source shape, and extended its Closure Disposition with a "Reconciled by `frontend-flow-restructure` (Phase 9)" note.
3. **frontend-flow-restructure spec** — authored a new `## Closure Disposition` section (the core deliverable) landing the reopen-two-closed-specs trajectory decision, the reconciliation record, a criterion-by-criterion acceptance walk, the AVL A1–A6 cross-reference, provenance, and the explicit `active.yaml → completed.yaml` deferral to `ffr-final`.
4. **routes.md** — repointed the `init` catalogue entry's stale "(sitemap, wireframes, library)" phrase to the shipped altitude collection folders (`pages/`, `sections/`, `elements/`, all created empty), verified against the live `init/SKILL.md`.

**Design decision — reconciling render-medium prose beyond the literal 3a/3a-bis naming.** The prompt's 3a and 3a-bis name only the relationship promise and the four-source count for the quality-floor spec, but Step 5's parity grep explicitly flags `raw tailwind`/`vite` hits that "assert the retired model as current" as findings-to-fix. Quality-floor line 5 (Problem Statement) and framework lines 25/152/161/285 (named reconcile subsections) each asserted the retired render medium (`raw-Tailwind-HTML` / `Vite` / `Tailwind-HTML`) as current, so I reconciled them to the Astro shape under Step 5's mandate and 3b's "prose no longer asserts the retired model" principle — the same "an internally-contradictory spec is not reconciled" logic 3a-bis applies to the count. I used render-neutral or explicitly-reconciled-from-history phrasing so no hit asserts the retired model as current.

## Files changed

- `/data/projects/wp-component-editor/.context/praxis/specs/frontend-quality-floor-and-budgets/spec.md` — Problem-Statement relationship promise restated as superseded history (line ~9); Problem-Statement render medium reconciled (line 5, `raw-Tailwind-HTML`/`Vite` → static/Astro); seven "four-source" → "six-source" reconciliations (lines 20, 42, 63, 72, 117, 121, 126). Data Models line 111 anchor left untouched.
- `/data/projects/wp-component-editor/.context/praxis/specs/frontend-framework/spec.md` — Problem Statement pinned-reference medium (line 25); Requirements playground surface (line 152) and design fan-out (line 161); Testing Strategy served surface (line 257) and parity-source count (line 266); Acceptance Criteria design fan-out (line 285); Closure Disposition extended with a Phase 9 "Reconciled by" note. Data Models eight-key anchor block (lines 228-247) left untouched.
- `/data/projects/wp-component-editor/.context/praxis/specs/frontend-flow-restructure/spec.md` — new `## Closure Disposition` section appended after Review Triggers.
- `/data/projects/wp-component-editor/.frameworks/frontend/routes.md` — `init` catalogue entry (line 15) repointed to the altitude collection folders.

## Deviations

One scope clarification (not a departure from intent): 3a/3a-bis literally name only the relationship promise and the four-source count for the quality-floor spec, and 3b names the framework spec's five narrative subsections for the raw-Tailwind/Vite/four-source model. I additionally reconciled the render-medium term (`raw-Tailwind-HTML` / `Vite` / `Tailwind-HTML`) in those named subsections and in quality-floor line 5, because Step 5's parity grep explicitly treats such current-model assertions as findings-to-fix. This is squarely within the prompt's reconciliation intent, not beyond it. No other deviations.

## Coordination notes

- **`[ffr-8-2]` COORDINATION-NOTE closed.** The `routes.md` `init` entry's stale "(sitemap, wireframes, library)" phrase — the open coordination note deferred from Phase 8 — is repointed to the shipped altitude folders (`pages/`, `sections/`, `elements/`), verified against the live `init/SKILL.md` (it scaffolds those three collection folders empty; it does NOT create sitemap/wireframes/library dirs — those subfolders are created at runtime by downstream routes). The documentation step flips the token.
- **Observed-but-out-of-scope staleness (not fixed).** The quality-floor Problem-Statement pipeline listing `(init → sitemap → wireframe → design → library)` at line 5 omits the new `content-hierarchy` stage the restructure added. This is not a count/model token, is not named by 3a/3a-bis, and touching it expands into `ffr-4` route-narrative territory; I left it untouched. Flagging for a downstream reviewer's awareness only.
- **Known residual inside the NOT-touch Data Models region.** The framework spec's Data Models line 237 still reads "`index.html` (the chosen rendered Tailwind-HTML variant)" and lines 244-245 name `{variant}.html` / `index.html`. These render-medium descriptors are stale under the Astro model but sit inside the parity-locked Data Models anchor block (NOT-touch per Section 4); the eight-KEY schema itself is consistent across all sources. Left untouched by mandate; noted so the residual is auditable rather than silent.

## Acceptance Reasoning

### (a) Each TOUCH surface — line/section of inserted/revised content

**quality-floor spec:**
- Problem Statement line 5 — render medium reconciled (`raw-Tailwind-HTML variants into an isolated Vite playground` → `static variants into an isolated Astro playground (build-then-serve)`).
- Problem Statement line ~9 — no-reopen promise restated as authoring-time history superseded by the restructure's reopen of both specs, cross-referencing the Architecture "Reopened by" note and the restructure's Closure Disposition. Original premise preserved as superseded history (not deleted), per `spec-trajectory-decisions-in-spec-durable-records`.
- Seven four-source → six-source reconciliations: What We Know (20), How We'll Learn (42), Implementation Phases Phase-3 row (63), Architecture Overview (72), Testing Strategy (117), Acceptance Criteria (121), Review Triggers (126). Vocabulary matches the Data Models line-111 anchor ("six-source" / "six parity sources").

**framework spec:**
- Problem Statement line 25 — "a pinned Tailwind-HTML reference" → "a pinned rendered reference" + reconciled-from-history clause pointing at the Architecture note and composition-model.
- Requirements line 152 — "static Tailwind-HTML surface" → "static Astro surface (plain `class`/`<slot>` subset, reconciled from raw Tailwind HTML)".
- Requirements line 161 — "N Tailwind-HTML variants" → "N Astro variants".
- Testing Strategy line 257 — "the Vite server serves" → "the Astro preview server serves the built output".
- Testing Strategy line 266 — "across all four sources" → cross-source parity audit reconciled to the restructure's six-parity-source re-audit at Phase 3 (`ffr-3-review`), pointing at Data Models.
- Acceptance Criteria line 285 — "N Tailwind-HTML variants" → "N Astro variants" (pin file-list `index.html + ...` left intact to preserve parity with the locked Data Models).
- Closure Disposition — appended a "Reconciled by `frontend-flow-restructure` (Phase 9)" paragraph recording the reopen, the reconciled surfaces, the history-permitted regions, the untouched Data Models anchor, and the `ffr-final` closure boundary.

**frontend-flow-restructure spec:**
- New `## Closure Disposition` section after Review Triggers: the trajectory decision (reopening two closed specs + voiding the quality-floor no-reopen promise); the reconciliation across four surfaces (3a relationship restated, 3b framework prose reconciled, ffr-9-1 diagrams, Phase 3 six-source parity + drift fix); an eight-criterion acceptance walk each citing its closing phase/task; AVL A1–A6 all Confirmed; provenance to this task's handoffs + session and ffr-9-1/session-026; explicit `active.yaml → completed.yaml` deferral to `ffr-final`.

**routes.md:**
- `init` catalogue entry line 15 — folder vocabulary repointed to `pages/`, `sections/`, `elements/`.

### (b) Data Models eight-key blocks and diagrams — zero diff hunks

- `git diff` on the framework spec shows hunks at Problem Statement (22-24), Requirements (151-152, 161), Testing Strategy (257, 266), Acceptance Criteria (286), Closure Disposition (338+). The Data Models section (228-247) sits between the 266 and 286 hunks with **no hunk in that range** — the eight-key anchor block is untouched. `git diff` confirms "This schema stays byte-symmetric across six parity sources…" (line 242) and the `index.html` file-list (line 237) are not in the diff.
- The quality-floor Data Models line 111 ("keeps its five existing keys…") is **not in the diff** — confirmed untouched.
- `git status --porcelain` shows exactly the four named surfaces modified; **no `architecture/*.md` diagram file is in the changeset** (the "diagram" grep match is prose inside my Closure Disposition, not a diagram file). ffr-9-1 owns the diagrams.

### (c) Step 5 parity-grep results per check

- **Check 1 — surviving stale count/model tokens** (`rg -i "four source|four-source|raw tailwind|\bvite\b"` over both governing specs): every surviving hit is history-permitted or a reconciliation-note. Quality-floor line 92 (Reopened-by note, "was authored against" — history). Framework lines 35/45/51 (Epistemic Humility / What We Know — authoring-time epistemic record), 115 (AVL A6 row — explicitly history-permitted), 136 (Implementation-Phases Phase-2 row — historical plan record), 186 (Architecture-Overview region — history-permitted per prompt ~183/208), 213 (Reopened-by note), 326 (Closure-Disposition A6 quote), plus my own new reconciliation clauses at 27/155/345 that name the retired model explicitly as the *prior* state reconciled *from*. **No hit asserts the retired model as current in a named reconcile-target subsection.** PASS.
- **Check 2a — count vocabulary consistency** (`rg -i "six parity source|six source|eight key"`): reads consistently across both governing specs and the restructure spec's Data Models — all "six parity sources" / "six-source" / "eight key(s)"; no "four"-count survives in any parity-context prose. PASS.
- **Check 2b — underscored-variant anti-grep** (`rg "child_references|render_link"`): the only match is the restructure spec AVL A4 row (line 53), a pre-existing untouched line whose prose *describes* the anti-grep pattern (`` `child_references` `` inside backticks). No actual underscored key exists; every real key is hyphenated (`child-references`, `render-link`). Effectively zero drift. PASS.
- **Check 3 — routes.md init entry** (`rg "per-target"`): line 15 now reads "creating the per-target altitude collection folders (`pages/`, `sections/`, `elements/`, all created empty)"; it no longer names `wireframes`/`library` as init-created directories. PASS.

### (d) active→completed migration left for ffr-final

The restructure spec's `active.yaml` entry was **not** moved to `completed.yaml`; neither file is in the changeset. The new Closure Disposition states explicitly that it "records readiness for closure only" and that the `active.yaml → completed.yaml` migration is "deferred to `ffr-final`, to be performed after the holistic full-spec review". Confirmed.

## Lessons applied

- **`spec-trajectory-decisions-in-spec-durable-records` (weight 3) — applied.** The restructure's most consequential trajectory decision (reopening both closed governing specs and voiding the quality-floor spec's explicit "does not reopen" promise) is landed as a durable spec-level record: the new `## Closure Disposition` section names the prior state (both specs closed, diagrams `implemented`, no-reopen promise) and the new one (both reopened, reconciled), cross-references this task's handoffs/session where the dialogue lives, and the quality-floor Problem-Statement restatement preserves the original premise as superseded history rather than deleting it — the lesson's exact fix pattern (name prior + new, cross-ref the dialogue, don't rely on handoffs/commits to carry it).
- **`cross-source-schema-parity` (weight 5) — applied.** The count reconciliation reads byte-consistently across all three specs: every "four-source" became "six-source"/"six parity sources" matching each spec's own Data Models anchor (the single authoritative count source), verified by Check 2a; the hyphenated keys were confirmed drift-free by the Check 2b underscored anti-grep; and I explicitly did NOT treat the quality-floor spec as a clean reference (it carried its own stale four-source prose per 3a-bis) — both governing specs were reconciled to their own Data Models anchors, not to each other's prose.
- **`handoff-runtime-read` (weight 5) — applied.** I runtime-read the live state of all four surfaces and the composition-model reference rather than trusting the prompt's paraphrased line numbers/counts, and re-verified the quality-floor Data Models line-111 "six-source" anchor and the framework line-242 anchor as the byte-consistent targets before reconciling the prose around them. The prompt's cited line numbers were approximate; the live files won.
- **`spec-assumption-verification` (weight 3) — applied.** Before rewriting the `routes.md` `init` phrase I read the live `init/SKILL.md` and confirmed it scaffolds `pages/`/`sections/`/`elements/` (created empty) and deliberately does NOT create sitemap/wireframes/library directories — the folder vocabulary I wrote is verified against the live source, not the prompt's paraphrase.
