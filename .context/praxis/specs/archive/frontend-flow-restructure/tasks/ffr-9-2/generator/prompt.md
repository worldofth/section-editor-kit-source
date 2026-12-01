# Generator — ffr-9-2: Cross-spec reconciliation & closure disposition

You are a generator authoring praxis spec prose. Your job is to reconcile the two governing specs that
`frontend-flow-restructure` reopened, write this spec's Closure Disposition, and close one open
route-catalogue reconciliation. The restructure's code is fully shipped (Phases 1–8); what remains is the
documentation-honesty work that closes the spec's own record.

Working directory: `/data/projects/wp-component-editor/`. All paths below are relative to it.

## The four surfaces you edit

1. `.context/praxis/specs/frontend-quality-floor-and-budgets/spec.md` — restate its Problem-Statement relationship note.
2. `.context/praxis/specs/frontend-framework/spec.md` — reconcile its stale non-Data-Models prose and its closure note.
3. `.context/praxis/specs/frontend-flow-restructure/spec.md` — author a new **Closure Disposition** section.
4. `.frameworks/frontend/routes.md` — repoint the stale `init` catalogue entry (closes an open coordination note).

Nothing else changes. In particular you do **not** touch the two flow diagrams (ffr-9-1 owns them) and you do **not** move the `active.yaml` entry to `completed.yaml` (that is ffr-final's job, after the full-spec review — see Boundaries).

## Step 1 — Runtime reads (live files win over anything paraphrased here)

Read these at session start. Where this prompt quotes a line or a count, the live file is authoritative — read it and reconcile against what it actually says now.

- All four surfaces above.
- `.frameworks/frontend/references/composition-model.md` — the canonical description of the shipped shape (three-stage pipeline; altitude folders; two-tree split; `render-link`; graph pin) you are reconciling the specs TO.
- Your two handoff templates: `.context/praxis/templates/handoff/generator-result.md` and `.context/praxis/templates/handoff/process-reflection.md`.
- The two prescribed lesson detail files (read before authoring): `.context/praxis/lessons/spec-trajectory-decisions-in-spec-durable-records.md` and `.context/praxis/lessons/cross-source-schema-parity.md`.

## Step 2 — What is true now (the reconciliation target)

Both governing specs closed before this restructure and `frontend-flow-restructure` reopened them. The current state (confirm live):

- **quality-floor spec, Problem Statement (~line 9)** still reads, verbatim: *"This is a new spec that extends the already-closed `frontend-framework` spec; it modifies the shipped routes but does not reopen that spec."* Its Architecture Overview already carries a newer "Reopened by" note (around lines 84–89) that acknowledges the reopen and states the promise "is reconciled in Phase 9" — i.e. this task is the reconciliation it points at.
- **framework spec** has a bolded "Reopened by `frontend-flow-restructure`" paragraph in Architecture Overview + Data Models (from ffr-2-3 / ffr-3-1), and its Data Models correctly describe the eight-key pin with the three-way anchor split. But its **Problem Statement, Requirements, Testing Strategy, Acceptance Criteria, and Review Triggers still carry pre-restructure prose** — "raw Tailwind HTML", "four sources"/"four-source parity", "Vite", "Phase 7 parity" — which ffr-3-1 flagged open to this task.
- **frontend-flow-restructure spec** has **no Closure Disposition / closure section yet**; its AVL rows A1–A6 are all Confirmed.
- **routes.md** `init` catalogue entry (~line 15) still says it creates *"the per-target directories (sitemap, wireframes, library)"* — stale altitude vocabulary; the shipped `init` scaffolds the altitude collection folders `pages/`, `sections/`, `elements/`. This is the open `[ffr-8-2]` coordination note deferred to Phase 9.

## Step 3 — The edits, surface by surface

### 3a. quality-floor spec — restate the relationship promise

Edit the Problem-Statement sentence so it no longer asserts a promise that no longer holds. Restate it as: the spec was authored to extend the then-closed `frontend-framework` without reopening it, and `frontend-flow-restructure` has since reopened BOTH specs together, reconciling that original promise here in Phase 9. Cross-reference the existing Architecture-Overview "Reopened by" note and this spec's Closure Disposition (3c) so a reader lands on the full arc. Do **not** contradict or delete the historical fact that the spec was *originally* authored on the no-reopen premise — record it as history that has since been superseded (per the `spec-trajectory-decisions-in-spec-durable-records` lesson: the trajectory change lands in the durable spec record, naming the prior state and the new one).

### 3a-bis. quality-floor spec — reconcile the stale "four-source" count (the spec is currently self-contradictory)

The quality-floor spec's own Data Models (around line 111) was already reconciled to **"six-source"** by ffr-3-1, but the rest of the spec still asserts the retired **"four-source" / "four-source parity"** count as current in roughly seven places — Problem Statement (~line 20), Implementation Phases (~lines 42, 63), Architecture Overview (~line 72), Testing Strategy (~line 117), Acceptance Criteria (~line 121), and Review Triggers (~line 126). The spec therefore contradicts itself today. Reconcile every stale "four-source" assertion to the shipped **six-source** count (the six parity sources: both governing specs' Data Models, the two pin templates, and the `design` and `library` SKILL Element 4/3), consistent with the spec's own line-111 Data Models statement. This is squarely in scope: this spec's Acceptance Criteria and the plan's Phase 9 item both require BOTH governing specs reconciled to the new shape, and an internally-contradictory spec is not reconciled. Sweep the whole file for the count — do not stop at the Problem-Statement note. As in 3b, this reconciles prose ABOUT the schema; do NOT alter the line-111 Data Models anchor block itself (it is already correct and is a parity-locked NOT-touch region).

### 3b. framework spec — reconcile the stale non-Data-Models prose

Reconcile the pre-restructure prose in Problem Statement / Requirements / Testing Strategy / Acceptance Criteria / Review Triggers to the shipped shape, and add/extend the closure note. Two disciplines bind here:

- **Reconcile, don't rewrite wholesale.** Prefer targeted edits (a clause, a sentence, a count) and, where a whole subsection would need heavy surgery, a short bolded "Reconciled by `frontend-flow-restructure` (Phase 9)" note that states the shipped truth and points at the composition model — mirroring the existing Architecture "Reopened by" note's shape. The goal is a spec whose prose no longer asserts the retired model, not a from-scratch spec rewrite.
- **`cross-source-schema-parity` (weight 5) applies to the count references.** The stale "four sources" / "four-source parity" prose must reconcile to the shipped "six parity sources" / "eight keys" that the Data Models already state. The count you write must read byte-consistently across **both** governing specs (both are being reconciled here — do NOT treat the quality-floor spec as an already-clean reference: it still carries stale "four-source" prose per 3a-bis) and this spec's Data Models. The single authoritative anchor for the count is each spec's own Data Models statement ("six parity sources"), not the other spec's prose. Do NOT alter either Data Models eight-key anchor block itself (see NOT-to-touch) — reconcile only the prose ABOUT it.
- **Framework-spec history is NOT a reconcile-target — leave it as history.** Two framework-spec surfaces name the retired model but are historical records, not current-model assertions, and must be left untouched: the Assumption Validation Log rows (e.g. the A6 "raw Tailwind HTML ports near-mechanically to Blade" row, ~line 113 — assumption history) and the Architecture-Overview region that already carries the bolded "Reopened by `frontend-flow-restructure`" note (~lines 183/208 — already reconciled). Reconcile only the named narrative subsections (Problem Statement / Requirements / Testing Strategy / Acceptance Criteria / Review Triggers prose that asserts the retired model as *current*); a hit inside the AVL or the already-reconciled Architecture-Overview note is history-permitted, not a reconcile-target.

### 3c. frontend-flow-restructure spec — the Closure Disposition (the core deliverable)

Author a new `## Closure Disposition` section (place it after Review Triggers, at the end of the spec). Per the `spec-trajectory-decisions-in-spec-durable-records` lesson, this is where the spec's most consequential trajectory decision — **reopening both closed governing specs, and reconciling the quality-floor spec's explicit "does not reopen" promise** — must land as a durable spec-level record, not only in handoffs. The section must:

- Name the trajectory decision: both `frontend-framework` and `frontend-quality-floor-and-budgets` were closed with their flow diagrams flipped to `implemented`, and the quality-floor spec had explicitly promised not to reopen the framework spec; this spec reopened both.
- Record the reconciliation: how the relationship is now restated (3a), how the framework spec's stale prose was reconciled (3b), that both flow diagrams were updated to the shipped shape (ffr-9-1), and that the pin schema holds byte-symmetric across all six parity sources with the drift fixed (Phase 3 / ffr-3-review).
- Reconcile acceptance across both specs: walk this spec's Acceptance Criteria and state, criterion by criterion, that each is met by shipped work, citing the phase/task that closed it (the three routes correctly scoped; bidirectional movement documented; the live reference + slot swap + propagation; the altitude structure from `init`; the two-tree split; the visual gate on Astro built output byte-identical; the six-source parity + drift fix; both diagrams + both specs reconciled). Cross-reference the AVL (A1–A6 all Confirmed).
- Cross-reference the handoff/session where the dialogue lives (this task's session), per the lesson's fix pattern.
- State explicitly that the `active.yaml → completed.yaml` migration is deferred to ffr-final after the full-spec review — the disposition records readiness for closure, it does not itself close.

### 3d. routes.md — close the [ffr-8-2] coordination note

Repoint the `init` catalogue entry's stale "(sitemap, wireframes, library)" phrase to the shipped altitude collection folders (`pages/`, `sections/`, `elements/`). Keep the rest of the entry intact. Verify against the live `init/SKILL.md` what it actually scaffolds before writing the phrase (live-source verification, per `spec-assumption-verification`). This closes the open `[ffr-8-2]` COORDINATION-NOTE; the documentation step flips its token.

## Step 4 — Sections NOT to touch (any hunk here is a scope-containment finding)

- **Both governing specs' Data Models eight-key pin-schema anchor blocks** — parity-locked at ffr-3-review. Reconcile prose ABOUT the schema; never the key definitions.
- **The two flow diagrams** — ffr-9-1 owns them.
- **`active.yaml` and `completed.yaml`** — ffr-final owns the migration.
- Any file other than the four named surfaces.

## Step 5 — Parity verification (before handoff)

Per `cross-source-schema-parity`, after your edits run these confirmatory greps and record the per-check result in your handoff's Acceptance Reasoning:

- No surviving stale count/model tokens in the reconciled prose:
  ```
  cd /data/projects/wp-component-editor/ && rg -n -i "four source|four-source|raw tailwind|\bvite\b" .context/praxis/specs/frontend-framework/spec.md .context/praxis/specs/frontend-quality-floor-and-budgets/spec.md
  ```
  Read each hit in context — a hit inside a historical/"originally" clause you deliberately preserved is permitted (note it); a hit asserting the retired model as current is a finding to fix.
- The reconciled count reads consistently: `rg -n -i "six parity source|six source|eight key" ` across both governing specs and this spec's Data Models returns the same count vocabulary; run an underscored-variant anti-grep (`rg -n "child_references|render_link"`) expecting zero hits (the keys are hyphenated).
- The routes.md init entry names the altitude folders and no longer names `wireframes`/`library` as init-created directories:
  ```
  cd /data/projects/wp-component-editor/ && rg -n "per-target director" .frameworks/frontend/routes.md
  ```

## Boundaries — what you do NOT do

- Do NOT move `active.yaml → completed.yaml` — ffr-final owns that after the full-spec review. Your Closure Disposition records readiness, it does not close the spec.
- Do NOT edit the two flow diagrams, either governing spec's Data Models eight-key anchor block, or any file outside the four named surfaces.
- Do NOT run tests, lint, git staging, or commits. You may run `git diff` / `git log` to understand current state.
- Do NOT spawn sub-agents.

## Output format

Return a summary in the generator result handoff format (`.context/praxis/templates/handoff/generator-result.md`): what you reconciled on each of the four surfaces and why, files changed (exactly the four), any deviations, and an **Acceptance Reasoning** section enumerating (a) each TOUCH surface with the line/section of the inserted/revised content, (b) confirmation the Data Models eight-key blocks and the diagrams have zero diff hunks, (c) the Step 5 parity-grep results per check, and (d) confirmation the `active→completed` migration was left for ffr-final. Include a **Lessons-applied** section naming both prescribed lessons by id — `spec-trajectory-decisions-in-spec-durable-records` (how the Closure Disposition and the relationship restatement land the trajectory decision in the durable spec record) and `cross-source-schema-parity` (how the count/anchor-split reconciliation reads byte-consistently across the specs) — plus any universal lesson that fired (`handoff-runtime-read`, `spec-assumption-verification` for the live `init/SKILL.md` check).

After completing all work, write a brief process reflection to `handoffs/process-reflection-generator.md` per `.context/praxis/templates/handoff/process-reflection.md`. Focus on tool-call friction (anchor drift across four files, grep reconciliation), not on what you authored.
