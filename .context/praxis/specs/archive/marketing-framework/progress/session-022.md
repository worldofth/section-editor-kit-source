## Session 22 - 2026-07-22T00:00:00Z

### Task: mf-6-2 - synthesise-plan route SKILL (mechanical ~2-page plan.md derivation with walkable provenance)
**Status**: passed
**Complexity**: 2hr

### What was done

Authored `.frameworks/marketing/routes/synthesise-plan/SKILL.md` — the marketing framework's mechanical plan-synthesis route that reads one subject's active planning cycle (session artefacts, category syntheses when present, cycle.yaml's capacity and cadence blocks, and kpis.yaml) and drafts plan.md's seven fixed sections with per-section provenance, writing the file only under explicit human acceptance across three gated phases, exactly mirroring the brand donor's phase-gated synthesis shape compressed from nine files to the single plan.md this framework's init route already template-seeded.

The route follows the donor's heading spine end to end (Philosophy and Lifecycle Role, Context Loading on Startup, Pre-init / Insufficient-Sources Refusal, Phase-Gated Synthesis Flow, The Five-Element Contract, Boundaries, What This Route Does NOT Do) with three task-prompt-specified departures:

1. **Refusal branches**: five branches rather than the donor's three, adding marketing-specific subject-not-bootstrapped and no-active-cycle branches the sibling subject-scoped routes already carry, and replacing the donor's insufficient-syntheses threshold with a zero-sessions threshold — a cycle with any sessions proceeds, thin coverage lands as named gaps rather than a refusal.

2. **Regeneration Preservation**: simplified from the donor's per-file diff-and-preserve-across-nine-files machinery to single-file overwrite-without-merge, since plan.md is one file and the task-prompt discipline is "hand edits found are named to the user and overwritten on acceptance," not a donor-parity preservation pause.

3. **Boundary against plan-evolution loop**: the route names one boundary the donor had no analogue for — the plan-evolution loop (quarterly review decisions → new-cycle pre-seed) runs through new-cycle, never through this route, so synthesise-plan reads no review file and no log file in the current cycle or any prior one.

The seven plan.md section names, their order, and the frontmatter keys (cycle-id, generated, source: synthesise-plan) are pinned byte-exact against the plan template at `.frameworks/marketing/routes/init/SKILL.md` File 13. The instance-aware latest-version resolution and the three verbatim gate sentences mirror the landed new-cycle and review siblings' presentation.

### Decisions Made

- Kept all six trigger phrases (task-prompt four plus two from routes.md) in the frontmatter description so the route dispatches correctly under either routes.md catalogue's wording or the task prompt's requirement — the route's own SKILL frontmatter is the dispatch skill's read surface, and carrying the union ensures compatibility without editing routes.md (out of this task's edit boundary).

- Followed the Transform-Not-Author discipline strictly: the route extraction/arrangement, never invents content; contradictions and gaps route to the human/workshops rather than resolving themselves.

- Maintained ~2-page compression discipline through the entire Phase 2 derivation — this is structural, not an afterthought, because the plan is a summary view and length discipline keeps it readable.

- Kept the zero-sessions refusal threshold (not synthesis-presence threshold) because sessions are evidence of human intention, whereas syntheses are enrichment read only when present — a cycle with no sessions has no named planning work yet and cannot proceed; a cycle with any sessions proceeds even with thin coverage.

### Validations

- Type-check: not-applicable
- Lint: not-applicable
- Test: not-applicable
- Build: not-applicable
- Structural verification (Phase S): PASS — sole deliverable present, boundary files confirmed absent, frontmatter complete, heading spine matches donor, refusal branches and gate count verified, all seven plan.md section names appear exactly twice each.
- Pattern-parity (Phase P): PASS — all required elements verified against canonical sources (init File 13, runner grammar, donor synthesise-system, new-cycle/review siblings), anti-pattern greps confirmed zero hits, pin sentence present verbatim.
- Portability (Phase Po): PASS — case-insensitive grep sweep for project-specific names returns zero hits; all subject/cycle references use placeholders.
- Acceptance audit (Phase A): PASS — generator handoff's 17-row Acceptance Reasoning table verified against deliverable; no contradictions surfaced in independent re-check; gap handling, contradictory-sources surfacing, and regeneration-overwrite semantics all match plan.

### Assumption Validation Log Audit

Read spec.md Assumption Validation Log (lines 49–74) and walked the table:

- **A1 (instance grammar)**: Current status Confirmed (Phase 4 review). This task is a consumer of the confirmed grammar (latest-version-per-instance reads via the double-hyphen separator). The consumption is unremarkable evidence of stability — the route cites the runner's grammar by name and the A1 (Confirmed) validation without re-deriving it. No change to A1 status this phase.

- **A6 (cycle subtree granularity)**: Current status Pending. This task adds the first synthesis consumer of the cycle-scoped tree: sessions in (shared runner), plan.md out (this route), all inside one cycle directory. The route's read scope is bounded to cycles/{cycle-id}/* and reads no subject-scoped artefacts. This represents the first empirical evidence that the cycle-scoped boundary works for at least one synthesis consumer, but does not close A6 (which is scoped to "Phase 8 scenario walk + SEK's first cycle" per the prompt's AVL guidance). No status change; A6 stays Pending. Disposition: no row closes this task. This task adds colour to A6's validation method but A6 closes only when Phase 8's behavioural testing and SEK's first cycle produce evidence of viability at scale.

- **All other rows (A2–A5, A7)**: Out of scope for this task's evidence walk.

### Coordination Notes

COORDINATION-NOTE (closed: phase-6-review): [mf-6-2] `.frameworks/marketing/routes.md` trigger-phrase drift — routes.md's existing `synthesise-plan` catalogue entry (authored Phase 1) lists five trigger phrases ("synthesise the plan", "produce the marketing plan", "generate plan.md", "regenerate the plan", "run plan synthesis"); the task prompt's Step 2 directive required four distinct phrases ("synthesise the plan", "generate the plan", "regenerate plan.md", "derive the marketing plan"). The two sets overlap on "synthesise the plan" and near-overlap on "generate plan.md" / "regenerate plan.md" but are not byte-identical. The SKILL's frontmatter description carries the union of both sets (six phrases) so the route dispatches correctly under either catalogue's wording, but routes.md itself was not edited (out of this task's edit boundary). A future documentation or phase-review pass may want to reconcile routes.md's five phrases with the SKILL's six for consistency, but no code/prose in routes.md was touched and the route's own deliverable is correct against the task prompt. (deferred: routes.md edits are outside this task's scope; routes.md authoring lives in Phase 1, mf-1-1 is the task; this task owns only the `.frameworks/marketing/routes/synthesise-plan/SKILL.md` deliverable)

### Lessons Applied

**cross-source-schema-parity** (weight 5, prescribed lesson) — applied as the target-schema-parity sub-shape. Concrete evidence: (1) the Plan Schema element pins frontmatter keys and all seven H2 section names byte-exact against init File 13, closing with the exact pin sentence the task prompt specified; (2) post-authoring re-grep confirms each of the seven section headings occurs exactly twice (Element 1 enumeration + derivation-map table row) with zero drift; (3) read-surface citations mirror landed producers (runner grammar, spec A1 Confirmed) rather than re-deriving them; (4) underscored-variant anti-finding and brand-bundle-residue anti-finding both returned zero hits.

### Next action

- Update task status to passed, failure_count: 0
- Advance next_task to mf-6-3
- Phase 6 review will reconcile the coordination note about routes.md trigger-phrase drift when it consolidates all Phase 6 findings
