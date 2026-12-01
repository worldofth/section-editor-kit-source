# Code Review: frontend-flow-restructure - Phase 9: Diagrams, Cross-Spec Reconciliation & Closure

## Summary

Phase 9 is the documentation/reconciliation phase that closes out the restructure's record. Two tasks:

- **ffr-9-1** rewrote the two Mermaid architecture flow diagrams (`architecture/frontend-framework-flow.md`, `architecture/frontend-quality-floor-flow.md`) from the retired `sitemap → wireframe(content) → wireframe(layout) → design` / Vite / raw-Tailwind-HTML / flat-four-file-pin model to the shipped three-stage `content-hierarchy ⇄ wireframe ⇄ design` pipeline, Astro build-then-serve render surface, design-only floor/motion/budget/adversarial apparatus, altitude folder dimension, and the graph two-tree pin (`child-references` + `render-link`) feeding an altitude-keyed library.
- **ffr-9-2** reconciled the two governing specs (`frontend-framework/spec.md`, `frontend-quality-floor-and-budgets/spec.md`), authored a substantive new `## Closure Disposition` in `frontend-flow-restructure/spec.md`, repointed the `routes.md` `init` catalogue entry to the altitude collection folders, and flipped the consolidated `[ffr-8-2] + [ffr-3-1]` coordination note to `(closed: ffr-9-2)`.

Both tasks passed on the first generator/evaluator iteration; both carried `validations: []`. The deliverables are Markdown only — no source-code diff, no automated test suite. I independently re-ran the diagram mermaid-cli parse, the diagram residue grep, the cross-spec reconciliation greps, the underscored-variant anti-grep, the Data-Models-untouched git-diff check, the coordination-note sweep, and the `active`/`completed` migration check. All load-bearing checks pass. One Low documentation-clarity finding (uneven reconciliation of the framework spec's history surfaces) is surfaced for the full-spec review; it does not block the phase.

## Changes Overview

| File | Changes | Assessment |
|------|---------|------------|
| `.context/praxis/diagrams/architecture/frontend-framework-flow.md` | +95/-57 (shared) | PASS — flow block + notes rewritten to shipped shape; parses clean; append-only changelog |
| `.context/praxis/diagrams/architecture/frontend-quality-floor-flow.md` | +59 (shared) | PASS — fan-out/gate retargeted to Astro built output; design-only apparatus reaffirmed; parses clean |
| `.context/praxis/specs/frontend-flow-restructure/spec.md` | +36 | PASS — new `## Closure Disposition` (substantive, criterion-by-criterion) |
| `.context/praxis/specs/frontend-framework/spec.md` | +25/-9 | PASS w/ L1 — count + render-medium reconciled in PS/Reqs/Testing; Epistemic-Humility + Architecture-Overview body left as history (L1) |
| `.context/praxis/specs/frontend-quality-floor-and-budgets/spec.md` | +9/-9 | PASS — no-reopen premise restated as superseded history; 7 count reconciliations; Data Models untouched |
| `.frameworks/frontend/routes.md` | +1/-1 | PASS — `init` entry repointed to `pages/`/`sections/`/`elements/` |
| `progress/session-024.md` | +1/-1 | PASS — consolidated coordination note flipped `(closed: ffr-9-2)` |
| progress/session-026, session-027, indexes, handoffs | additive | PASS — audit-trail only |

## Validation Results

Phase 9 is Markdown-only; no `config/commands.json` type-check/lint/test/build gate applies (both tasks `validations: []`). The diagram mermaid-cli parse is the correctness gate and is recorded below.

| Check | Status | Notes |
|-------|--------|-------|
| Type-check | N/A | No `.ts`/`.tsx`/`.php`/script source touched this phase |
| Lint | N/A | Markdown/YAML documentation only |
| Tests | N/A | No test files in the phase diff |
| Build | N/A | No build output produced |
| Mermaid parse (diagram gate) | PASS | Both diagrams `exit=0` on independent re-run (Appendix A.1) |

## What's Good

- **The Closure Disposition is a model of the `spec-trajectory-decisions-in-spec-durable-records` lesson.** It names the prior state (both specs closed with diagrams flipped `implemented`; the quality-floor no-reopen promise), the new state (both reopened, promise reversed), the reconciliation across four surfaces, a criterion-by-criterion acceptance walk citing the closing phase/task for each of the eight criteria, the AVL A1–A6 cross-reference, and explicit provenance to handoffs + sessions — then correctly records *readiness for closure only*, deferring the `active→completed` migration to `ffr-final`. This is exactly the durable-record pattern the lesson prescribes, applied with unusual care.
- **The quality-floor no-reopen premise is handled with real epistemic honesty** (spec.md:9 and the Architecture "Reopened by" note at :84): the original promise is preserved as "true at authoring time … since superseded," not deleted — precisely the lesson's "name prior state + new state + cross-ref the dialogue" shape.
- **Both diagrams tell one consistent story.** The quality-floor flow's Phase 3 `GATE` is explicitly the same `design`-stage gate the framework flow shows, and both draw the identical graph two-tree pin (`render-link` binding the durable `.context/` half to the rendered `.astro`), the altitude-keyed library across `pages/sections/elements`, and the eight-key `meta.yaml`. The quality-floor flow's "design-only, not run in wireframe" labels on the `FAN`/`MO`/`PRE` nodes correctly keep the floor/motion/budget/adversarial apparatus off the wireframe stage.
- **The generator caught a stale token the task prompt did not flag.** ffr-9-1's `handoff-runtime-read` application (reading the live pin templates) surfaced that the quality-floor diagram's prior "four-source parity" phrasing needed to become "six-source" — an unprescribed but load-bearing correction.
- **The parity boundary held under a four-file surgical edit.** ffr-9-2 reconciled ~18 prose count/medium references across four files with zero Data-Models-anchor hunks (independently git-diff-verified) and a clean underscored-variant anti-grep.

---

## Section 1: Code Findings

### Critical (C)

None.

### High (H)

None.

### Medium (M)

None.

### Low (L)

**L1 — Framework spec's Epistemic-Humility and Architecture-Overview bodies still read as present-tense assertions of the retired model, superseded only by same-section "Reopened by" notes.**

`frontend-framework/spec.md` still carries three live-reading present-tense assertions of the retired render model that ffr-9-2 deliberately left unreconciled:
- Line 35 (What We Know, HIGH confidence): "The prototype medium is **raw Tailwind HTML** (not React/JSX)…"
- Line 45 (What We Know): "The playground is a separate, isolated Vite surface with its **own unscoped stylesheet**…"
- Line 186 (Architecture Overview body): "The load-bearing architectural choice is **raw Tailwind HTML in an isolated playground**…"

These are the residue the review's Appendix B.2 grep surfaces (the other framework-spec hits at lines 27/155/213/345 are reconciliation clauses, and 115/136/326 are AVL / Implementation-Phases / AVL-reference lines — all history-permitted). The three above sit in subsections that are *not* explicitly marked historical, and each is superseded only by a "Reopened by `frontend-flow-restructure`" note appended later in the same section (Problem Statement :25–29, Architecture :211–219). By contrast, the Problem Statement body *itself* received an inline reconciliation clause (":26 the render medium is Astro static output since `frontend-flow-restructure` reconciled it from raw Tailwind HTML"), so the treatment is uneven: PS body hedged inline, Architecture-Overview body and Epistemic-Humility bullets not.

**Failure scenario:** a future reader lands on framework-spec line 35 or 186, reads "The prototype medium is raw Tailwind HTML (HIGH confidence)" / "The load-bearing architectural choice is raw Tailwind HTML in an isolated playground" as current truth, and does not scroll to the section-trailing "Reopened by" note that supersedes it.

**Why this is Low, not higher, and defensible:** the scope was a deliberate, documented decision. The ffr-9-2 Closure Disposition (frontend-flow-restructure/spec.md:141) explicitly records "Its Assumption Validation Log, Epistemic-Humility record, Implementation-Phases table, and the Architecture 'Reopened by' region were left as authoring-time history," and the generator's process reflection records a per-hit classification pass (12 hits read in context; Epistemic-Humility / AVL / Implementation-Phases / Architecture-note / reconciliation-clause = permitted). The Epistemic-Humility "What We Know" section is legitimately a point-in-time authoring snapshot whose evolution is tracked by the AVL directly beneath it — rewriting its bullets to the new model would be revisionist and would corrupt that record. The Architecture-Overview body (line 186) is the weakest case of the three: Architecture-Overview prose typically describes current architecture, and it relies on a supersession note 25 lines downstream rather than an inline hedge like the Problem Statement got.

**Suggested disposition:** route to the full-spec review rather than block Phase 9. The minimal fix is a single inline clause on line 186 mirroring the Problem Statement's already-applied reconciliation ("…raw Tailwind HTML in an isolated playground — since replaced by Astro build-then-serve, see the Reopened-by note below"), and optionally the same on lines 35/45. This is a polish item; the `spec-trajectory` lesson's core contract (durable trajectory record naming prior + new state) is already fully met by the Closure Disposition and the Reopened-by notes.

### Process Observations

#### Common Friction Points

- **Approximate cited line numbers across multi-file edits.** Both generators reported the task-prompt line numbers were approximate (ffr-9-2: "quality-floor 'Problem Statement ~line 20' was actually 'What We Know'"; ffr-9-1: mirrored via reading each file fully before editing). Both resolved it identically — one diagnostic `rg` per file up front to map every token to its true section before any Edit — and both reported zero Edit failures as a result. This is `handoff-runtime-read` operating as designed; it is friction only in that the prompt's paraphrased anchors could not be trusted, which the generators already know to expect.
- **mermaid-cli environment/output quirks (ffr-9-1).** Two non-diagram issues: a one-time Puppeteer `chrome-headless-shell` version mismatch (resolved with a single `puppeteer browsers install`), and mermaid-cli appending a `-1` suffix to the `-o` filename and writing relative to CWD even for a single-chart file. Neither is a diagram-authoring defect; both cost a discovery step. (My own re-run hit the same `-1`/CWD behaviour and confirmed clean parse regardless.)

#### Effective Patterns

- **Read-live-then-classify for residue greps.** ffr-9-2's load-bearing verification was not the grep but the per-hit contextual classification (history-permitted vs current-assertion). The generator read all 12 surviving hits and correctly permitted all 12 — the discipline that a zero-exit anti-grep or a non-zero residue grep is not automatically a finding until each hit is read in context.
- **Anti-grep-references-itself awareness.** Both the generator and evaluator correctly recognised that the underscored anti-grep's sole hit is the AVL A4 row's own prose *describing* the pattern (backtick-quoted `child_references`), not a live underscored key — no false finding raised.

#### Prompt Improvement Recommendations

- The ffr-9-2 generator suggests codifying "cited line numbers are approximate; first move is one diagnostic `rg` per file to map tokens to sections" as the default opening move for multi-file reconciliation prompts (composes with `handoff-runtime-read`). Reasonable, but it is already implied by `handoff-runtime-read` (weight 5, broadly prescribed) — see Section 3 for where a lighter codification could land.
- The ffr-9-1 generator suggests a diagram-authoring task prompt should note mermaid-cli's `-N` suffix / CWD-relative output behaviour so a future run does not spend a discovery `find`. Low-value but cheap; see Section 3.

---

## Section 2: Lesson Recommendations

### Prescribed vs Applied Analysis

**ffr-9-1** — prescribed lessons: none (`lessons: []`). Self-reported: `handoff-runtime-read` (session-026). Code evidence: **confirmed and effective** — the generator read the live pin templates and `composition-model.md` to get the exact eight-key set and the "six parity sources" language, which is why the quality-floor diagram's pin note reads "eight keys … six-source parity" and not the diagram's prior stale "four-source parity." An unprescribed lesson applied preventively and load-bearingly. No discrepancy.

**ffr-9-2** — prescribed lessons: `spec-trajectory-decisions-in-spec-durable-records` (weight 3) and `cross-source-schema-parity` (weight 5). Self-reported applied in session-027 (plus `handoff-runtime-read`, `spec-assumption-verification`).

- `spec-trajectory-decisions-in-spec-durable-records` — **genuinely applied, code-confirmed.** The reopen-both-closed-specs decision lands in the durable spec record via the new `## Closure Disposition` (spec.md:128–162) and the quality-floor Problem-Statement restatement (:9, :84), each naming prior state + new state + cross-reference to the handoff/session dialogue. This is the lesson's exact fix pattern (the sek-brand-application H1 origin shape), and it is applied to a *harder* case than the origin (two specs reopened + a promise reversed, vs one aesthetic rejection). Not merely claimed — the diff shows the section authored and the promise restated.
- `cross-source-schema-parity` — **genuinely applied, code-confirmed.** Every "four-source" → "six-source"/"six parity sources" reconciliation reads byte-consistently across both governing specs (I re-verified: quality-floor lines 20/42/63/72/117/121/126 all reconciled; framework Testing/Requirements reconciled); the underscored-variant anti-grep is clean (sole hit is A4's descriptive prose); and the Data Models eight-key anchor blocks are byte-unchanged (git-diff-verified, no hunk on the key definitions). This is subdiscipline (4) — the rename/count sweep across prose lines, not just data rows — applied correctly.

### Suggested Actions

- **No new lessons recommended.** Both prescribed lessons were applied cleanly; no pattern surfaced in this phase that is not already captured.
- **No weight adjustments.** `spec-trajectory-decisions-in-spec-durable-records` (weight 3) earns a second clean demonstrated application here (its `Validation` field currently lists only sek-brand-application H1). This does not by itself justify a weight bump (weight 3 = "established"), but the ffr-9-2 application is worth recording in the lesson's `Validation` section as a second, harder instance (two-spec reopen + promise reversal) the next time the lessons corpus is compacted. Flagging for the corpus-maintenance pass, not prescribing an edit here.
- **No deprecations or merges.** Both lessons remain live and correctly scoped.

---

## Section 3: Template Catalogue Recommendations

### Task Design Assessment

**ffr-9-1** (task-creation-result present):
- **Prompt effectiveness:** high. The generator produced exactly the intended two-file rewrite; the residue grep + new-shape presence check + mandatory mermaid parse self-check were the right gates and all held. The status-field call was pinned as a documented default (keep `implemented`) with pre-approved latitude, and the generator took the default with an explicit rationale — no ambiguity surfaced.
- **Prompt issues:** none material. The one friction (mermaid-cli `-N`/CWD output behaviour) is environmental, not a prompt defect.
- **Template catalogue usage:** the manifest is honest that this is a **COMBINE + documented DEPART** — `praxis-reference-or-template-authoring.md` explicitly disclaims Mermaid deliverables, so the prompt kept its surgical TOUCH/NOT-TOUCH discipline and *grafted on* `general.md`'s mermaid-parse self-check. The cross-source parity machinery was correctly stripped (a diagram is not a parity source). This is a well-reasoned graft, but it is a graft — see Pattern Observations.
- **Validations accuracy:** `validations: []` is correct (no `config/commands.json` command applies); composing the mermaid parse as a Phase-0 evaluator gate under the single-trivially-green-gate exception is the right call.

**ffr-9-2** (task-creation-result present):
- **Prompt effectiveness:** high. The Closure Disposition contents were enumerated in the prompt (trajectory decision, reconciliation, criterion-by-criterion walk, AVL + session cross-refs, `active→completed` deferral) and the generator produced all of them; the "summary-only disposition = High finding" tripwire was correctly never triggered.
- **Prompt issues:** none material. The generator's own deviation (reconciling render-medium terms alongside the count, not just the literal 3a/3a-bis count) was a correct extension of the prompt's core principle ("no prose asserts the retired model as current"), confirmed by the evaluator. The prompt's pre-disposition of the history surfaces (AVL, Architecture "Reopened by" region) as history-permitted is what produced L1's uneven treatment — see below.
- **Template catalogue usage:** adapted `skill-implementation.md` sharpened with `praxis-reference-or-template-authoring.md`'s surgical TOUCH/NOT-TOUCH discipline because four files each carry a hard parity-locked NOT-touch region. Correct selection; the surgical grafting is exactly what kept the Data Models anchors intact.
- **Validations accuracy:** `validations: []` correct; the evaluator's Phase S (Closure Disposition present + spec still active) / Phase P (parity re-grep + Data-Models-untouched diff) / trajectory-audit / coordination-note-sweep decomposition matched what the review needed to independently confirm.

### Manifest Summary

| Task | Base Pipeline | Customisations | Template Deviations |
|------|--------------|----------------|---------------------|
| ffr-9-1 | `templates/base/standard-pipeline.yaml` | 6 | COMBINE + documented DEPART: `praxis-reference-or-template-authoring.md` (disclaims Mermaid) + grafted `general.md` mermaid-parse gate; parity machinery stripped; evaluator `prompt-markdown-only.md` w/ Phase-0 mermaid gate; documentation `deviation.md` |
| ffr-9-2 | `templates/base/standard-pipeline.yaml` | 8 | ADAPT `skill-implementation.md` + surgical TOUCH/NOT-TOUCH from `praxis-reference-or-template-authoring.md` (four files, four parity-locked NOT-touch regions); evaluator `prompt-markdown-only.md`; documentation `deviation.md` |

### Pattern Observations

- **Customisation candidates:** Both Phase-9 tasks combined/grafted templates because no single catalogue template fit. ffr-9-1's is the sharper signal — it is a **diagram-authoring task with no diagram-authoring generator template**, forcing a documented DEPART from a template that *explicitly disclaims* Mermaid deliverables plus a graft of `general.md`'s parse self-check. This is a recurring shape across the codebase's diagram work (the task-index shows `diagrams:` non-empty on ffr-9-1, and prior specs carry `generate-diagram` work). Two-or-more diagram-refresh tasks having to re-derive the same graft is the customisation-candidate threshold.
- **Context removal candidates:** none. Both tasks staged empty `context[]` with an annotated live-read list (live-files-win), which was the correct call — every runtime read (composition-model.md, pin templates, the four spec surfaces) was load-bearing, and a frozen snapshot would have drifted.
- **Optional step candidates:** none. No pipeline step was skipped (Phase Po was correctly skipped in both as project-bound content, which is the template's documented behaviour, not a gap).
- **Handoff format candidates:** none. Every downstream step (evaluator, documentation, this review) parsed the upstream handoffs cleanly.

### Specific Recommendations

**Recommendation 1** (priority: medium)
- **Template:** `.context/praxis/templates/generator/` — add a `diagram-authoring.md` generator template, OR `.context/praxis/templates/generator/general.md` § "Mermaid parse self-check for diagram-authoring / -refresh tasks" — promote that section into a named, selectable fragment.
- **Change:** capture the ffr-9-1 graft as a first-class option: cold-read pre-flight + Sections-to-TOUCH/NOT-TOUCH (frontmatter identity keys + append-only changelog protected) + a residue-vs-new-shape grep pair + the mandatory mermaid-cli parse self-check as a hard pre-handoff gate, with an explicit note that cross-source schema-parity machinery does not apply (a diagram is not a parity source).
- **Evidence:** ffr-9-1's manifest and task-creation-result both document this as a COMBINE + documented DEPART because `praxis-reference-or-template-authoring.md` disclaims Mermaid and no diagram template exists; the generator then had to graft `general.md`'s parse gate by hand. Any future diagram-refresh task (this codebase produces them via `generate-diagram`) repeats the derivation.
- **Rationale:** a named template or fragment removes the per-task re-derivation and makes the parse-gate discipline (the thing that keeps a lexer-breaking string from shipping unrendered) the default rather than a remembered graft.

**Recommendation 2** (priority: low)
- **Template:** `.context/praxis/templates/generator/general.md` § "Mermaid parse self-check for diagram-authoring / -refresh tasks" (the same section, if it is being touched for Recommendation 1).
- **Change:** add a one-line environmental note — mermaid-cli appends a `-N` suffix to the `-o` filename when scanning a Markdown file for embedded charts (even for a single chart) and writes relative to CWD unless the target directory is guaranteed writable; a fresh sandbox may need a one-time `puppeteer browsers install chrome-headless-shell@<pinned>`.
- **Evidence:** ffr-9-1's generator process-reflection recorded both frictions; I reproduced the `-N`/CWD behaviour on my independent re-run.
- **Rationale:** saves one discovery `find` and one mis-read "parse failed" per fresh-environment diagram run; purely a cost-of-friction reduction.

---

## Phase 9-Specific Analyses

### Appendix A — Diagram Correctness Re-Audit

Independently verified; the ffr-9-1 evaluator's recorded pass was **not** trusted.

**A.1 — Parse (PASS / PASS).** Re-ran mermaid-cli on each diagram:
```
npx --yes @mermaid-js/mermaid-cli -i .context/praxis/diagrams/architecture/frontend-framework-flow.md -o /tmp/ffr9rev-framework.svg  → exit=0
npx --yes @mermaid-js/mermaid-cli -i .context/praxis/diagrams/architecture/frontend-quality-floor-flow.md -o /tmp/ffr9rev-floor.svg    → exit=0
```
Both parse clean; SVGs generated. **PASS.**

**A.2 — Residue (PASS).** `rg -n -i "vite|raw.tailwind|tailwind.html|library/\{|four-file|index\.html"` across both diagrams returned four hits, all read in context:
- `frontend-quality-floor-flow.md:19` — changelog entry ("not raw-Tailwind-HTML slabs"). History. Permitted.
- `frontend-framework-flow.md:28` — changelog ("retired the isolated Vite / raw-Tailwind-HTML playground framing"). History. Permitted.
- `frontend-framework-flow.md:30` — changelog ("replaced the flat four-file pin"). History. Permitted.
- `frontend-framework-flow.md:136` — reading-notes reconciliation clause ("not a flat four-file bundle"). Reconciliation clause naming the retired shape to contrast the new one. Permitted.

Zero LIVE node labels, edge labels, or reading-note sentences retain the retired model. **PASS.**

**A.3 — New shape present (PASS).** Read both rewritten flows in full:
- Three-stage `content-hierarchy → wireframe → design` pipeline with non-enforced bidirectional movement: framework flow draws `CH <--> WF`, `WF <--> DES` inside the `FLOW` subgraph plus the dotted skip-stage `DES -. drop directly back to content-hierarchy .-> CH`, and the notes state it explicitly. **Present.**
- Wireframe as a rendered stage with the floor/motion/budget/adversarial apparatus NOT attributed to it: framework flow's `WF` node = "rendered stage — cheap, divergent, neutral-token grayscale layout variants"; quality-floor flow labels `FAN`/`MO`/`PRE` "design-only, not run in wireframe" and the notes call the apparatus "design-stage machinery only … the `wireframe` route … runs none of it." **Present.**
- Astro built-output render surface: framework flow `PG` subgraph = "Astro playground — build then serve"; quality-floor `GATE` = "against the Astro built output," `FLAT` = "flatten the built dist variant." **Present.**
- Graph two-tree pin (`child-references` + `render-link`, three durable files + rendered `.astro`) and altitude-keyed library: both `PIN` nodes draw the durable `.context/` half (rationale.md + content.md + meta.yaml, eight keys incl. child-references) + rendered `.astro` half bound by `render-link`; both `LIB` nodes = "altitude-keyed … across pages / sections / elements." **Present.**
- Consistent story across the two diagrams: the quality-floor `GATE` (design Phase 3) is the same `design` stage the framework flow shows; pin/library/eight-key shapes match byte-for-concept. **Consistent.**

**PASS.**

**A.4 — Frontmatter integrity (PASS).** Prior changelog entries unchanged (append-only): framework flow retains the 2026-08-04 / 2026-08-06 (×2) entries verbatim and appends one 2026-08-19 entry; quality-floor flow retains 2026-08-07 / 2026-08-09 (×2) and appends one 2026-08-19 entry. `updated` bumped to 2026-08-19 on both. `status: implemented` kept on both per the task's documented default (the restructure's code shipped across Phases 1–8; the reopen is an edit-for-accuracy, recorded in session-026 Deviations as "no status departure exercised"). **PASS.**

### Appendix B — Cross-Spec Reconciliation & Closure Closure

Independently verified.

**B.1 — Relationship restated (PASS).** The quality-floor spec's Problem-Statement note no longer flatly asserts "does not reopen that spec" as current truth: `spec.md:9` records "that no-reopen premise was true at authoring time. It has since been superseded: `frontend-flow-restructure` reopened **both** governing specs together … and the original 'does not reopen' promise is reconciled here in Phase 9," cross-referencing the Architecture "Reopened by" note (:84) and the restructure spec's Closure Disposition. Original premise preserved as superseded history. **PASS.** (`rg -n -i "reopen|does not reopen|without reopening" frontend-quality-floor-and-budgets/spec.md`.)

**B.2 — Framework-spec prose reconciled (PASS, with L1).** `rg -n -i "four source|four-source|raw tailwind|\bvite\b"` across both governing specs — all hits read in context. Quality-floor: only `:92` (reconciliation clause "rather than the raw-Tailwind-HTML-in-Vite surface this spec was authored against") — permitted. Framework: `:27`/`:155`/`:213`/`:345` reconciliation clauses; `:115`/`:326` AVL rows (A6) and AVL reference; `:136` Implementation-Phases table — all history-permitted. `:35`/`:45` (Epistemic-Humility "What We Know") and `:186` (Architecture-Overview body) read as present-tense assertions superseded only by section-trailing "Reopened by" notes — deliberately dispositioned as history per the Closure Disposition, raised as **L1**. No stale count/medium prose survives in the reconcile-target subsections (Problem Statement, Requirements, Testing Strategy). **PASS with L1.**

**B.3 — Count parity (PASS).** "four-source" → "six-source"/"six parity sources" reads byte-consistently: quality-floor lines 20/42/63/72/117/121/126 all reconciled (git-diff-confirmed six-source in each hunk); framework Testing Strategy ("all four sources" → "all six sources") and the design-fan-out reconciled. Underscored-variant anti-grep `rg -n "child_references|render_link" .context/praxis/specs/` — sole live-spec hit is `frontend-flow-restructure/spec.md:53` (AVL A4's own prose *describing* the anti-grep, backtick-quoted); all other hits are in review/handoff artefacts describing the check. Zero live underscored keys. Data Models eight-key anchor blocks byte-unchanged: `git show cd3c277c` on both governing specs shows no hunk inside the key definitions (framework `:111` block and quality-floor `:111` block untouched; the nearest quality-floor hunk is `@@ -114 +114 @@`, in Testing Strategy, after the Data Models block). **PASS.**

**B.4 — Closure Disposition present and substantive (PASS).** `rg -n "^## Closure Disposition" frontend-flow-restructure/spec.md` → hit at line 128. The section records: the reopen-both-closed-specs trajectory decision with the `spec-trajectory` lesson cited (:132–134); the reconciliation across four surfaces (:138–143); a criterion-by-criterion acceptance walk citing the closing phase/task for each of the eight criteria (:149–156, cross-checked against `tasks/index.yaml` — all eight cite real passed tasks); the AVL A1–A6 all-Confirmed cross-reference (:158); and provenance to ffr-9-2 handoffs + session-027 + ffr-9-1 session-026 (:162). It is not summary-only — the reopen/reconciliation arc is the spine of the section. **PASS.**

**B.5 — Spec still active (PASS).** `frontend-flow-restructure` is in `active.yaml` (:6–7) and NOT in `completed.yaml`. The Closure Disposition explicitly defers the `active→completed` migration to `ffr-final` after the full-spec review (:130, :162). No premature migration. **PASS.**

**B.6 — routes.md init entry (PASS).** `git show cd3c277c -- .frameworks/frontend/routes.md`: the `init` entry changed from "creating the per-target directories (sitemap, wireframes, library)" to "creating the per-target altitude collection folders (`pages/`, `sections/`, `elements/`, all created empty)." No longer names `wireframes`/`library` as init-created directories; names the altitude collection folders, verified against the live `init/SKILL.md` scaffold contract (session-027, `spec-assumption-verification`). **PASS.**

### Appendix C — Open Coordination-Note Sweep Disposition

`rg -n 'COORDINATION-NOTE \(open\)'` over the spec's `progress/` and `tasks/` returns many literal `(open)` hits — but per **this spec's established, human-approved convention** (recorded at session-024/025 and confirmed by the Phase 8 review), origin notes are kept **verbatim `(open)`** in their origin session file, and closure is recorded as a re-stated line in a closing/consolidating session, not by flipping the origin token. Under that convention:

- **The Phase-9-relevant note is dispositioned to closure.** The consolidated note in `progress/session-024.md:41` — `[ffr-8-review, consolidates ffr-8-2 + ffr-3-1]` — is flipped to `COORDINATION-NOTE (closed: ffr-9-2)`, and its closure clause records "reconciled both governing specs' stale four-source prose and repointed routes.md:15 to the altitude vocabulary." I independently confirmed both underlying fixes landed (Appendix B.2/B.3/B.6). This is the note the review prompt's Appendix B.6 asked to see closed. **Closed-in-phase (option a).**
- The two origin notes it folds (`session-023.md:68` for `[ffr-8-2]`, `session-011.md:100` for `[ffr-3-1]`) remain verbatim `(open)` **by convention** — this is expected, not a gap.
- All other still-literal `(open)` hits (session-013/017/001/003/005/011/015) are **prior-phase** origin notes already dispositioned to closure in the Phase 7 and Phase 8 reviews (init DRIFT-GUARD mirrors closed by ffr-7-1; library read-location closed by ffr-8-1; page-scaffold references closed by ffr-6-1/ffr-7-1). None is a Phase-9 responsibility, and none is newly un-dispositioned.

**Process observation (not a finding):** because this spec keeps origin notes verbatim, the generic `rg 'COORDINATION-NOTE (open)'` sweep will continue to return these origin hits at the full-spec review, requiring each to be cross-checked against its `(closed: …)` consolidating line rather than read at face value. This is an established, human-approved convention and the disposition chain is intact — I flag it only so the `ffr-review-full` sweep expects it and does not re-raise the verbatim origin notes as un-dispositioned.

---

## Recommendation: APPROVE

Phase 9 is sound. Both diagrams parse clean and carry the shipped three-stage / altitude / Astro / two-tree-pin shape with the design-only apparatus correctly kept off the wireframe stage; the two diagrams tell one consistent story. The cross-spec reconciliation is complete and correct: the quality-floor no-reopen promise is restated as superseded history, both specs' count/medium prose is reconciled to the six-source/Astro shape without touching the parity-locked Data Models anchors, the `routes.md` init entry is repointed, and the consolidated `[ffr-8-2]+[ffr-3-1]` coordination note is closed. The Closure Disposition is a substantive, criterion-by-criterion durable trajectory record — the `spec-trajectory-decisions-in-spec-durable-records` and `cross-source-schema-parity` lessons are genuinely applied, not merely claimed. The spec correctly remains active, deferring migration to `ffr-final`.

The single finding (L1) is a Low documentation-clarity item — the framework spec's Epistemic-Humility and Architecture-Overview bodies still read as present-tense assertions of the retired model, superseded only by same-section "Reopened by" notes — and it is a deliberate, documented scoping decision (Epistemic Humility is a legitimate point-in-time snapshot). It does not block the phase; it is routed to the holistic full-spec review, where a one-clause inline hedge on framework-spec line 186 (mirroring the Problem Statement's already-applied reconciliation clause) would close it. No Critical, High, or Medium findings. **APPROVE.**
