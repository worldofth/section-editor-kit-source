# Task Creation Result — ffr-4-1

## Task overview

- **ID / title**: ffr-4-1 — "Author the new content-hierarchy route SKILL (text-only, page-only) and register it in routes.md"
- **Phase**: 4 (content-hierarchy Route)
- **Dependencies**: ffr-2-review (passed)
- **What it accomplishes**: Extracts the content half of the current `wireframe` route — its taste-free Priority-Guide content stage — into a standalone `content-hierarchy` route that is text-only and page-only, and registers it in the catalogue. This is the first stage of the restructured three-stage pipeline (content-hierarchy → wireframe → design) and the sole text-only stage. It is additive: it creates the new SKILL and edits routes.md; it does not gut the wireframe route (Phase 5 owns that).

## Template catalogue patterns referenced

- **Generator**: `generator/skill-implementation.md`, adapted. Kept: the from-scratch SKILL-authoring shape, frontmatter discipline (name/description required, runtime-model vs task-model distinction), self-containment + two-level `spec-assumption-verification`, the negative-assertion-grep collision pre-publish reminder, and the predecessor-artefact existence check (`ls routes.md`). Adapted to this spec's house convention (mirrors ffr-2-1 / ffr-3-1): empty `context[]` + a folded-in annotated runtime-read list with a live-files-win override, because the sibling routes/templates/references are live-drifting and a frozen snapshot would go stale by dispatch time. Added a Predecessor Output section grounding on composition-model.md (the altitude write path) and the wireframe route (the extraction source).
- **Evaluator**: `evaluator/prompt-markdown-only.md`. Phases S/P/Q always; **Phase Po RUNS** (ordinary ships-across-projects form scoped to the diff) — the frontend framework is portable content that must stay project-agnostic, and content-hierarchy drives NO infra so the fr-6-1 infra-driving carve-out does not apply; the plain stratum-1/2/4 ban holds with expected zero hits. Phases C/A/E/R skipped.
- **Documentation**: `documentation/deviation.md`. The route authoring settles design latitude the plan deferred (write path, phase structure, artefact naming) → deviation variant; includes the explicit "no row closes this phase" AVL disposition since no assumption row is scoped to Phase 4.

## Validations rationale

`validations: []` — confirmed against `.context/praxis/config/commands.json`. The deliverable is a markdown SKILL plus a catalogue edit; there is no type-check/lint/test/build/browser gate. Structural + qualitative review plus a portability grep is the gate, which is exactly what the markdown-only evaluator variant provides.

## Prompt design choices

- The generator prompt is optimised for holding the **text-only + page-only scope line** — the load-bearing contract — and for the two design decisions the task settles: the altitude write path (`pages/{page}/content-hierarchy.md`, human-confirmed at task creation) and how the route handles the pre-Phase-7 reality where init does not yet scaffold `pages/` (the route creates its own `pages/{page}/` dir under an existing target tree; Pre-init Refusal still fires when the target tree itself is absent).
- No static context files: the sources are live-drifting framework files; an empty `context[]` + runtime-read list is complete by design and mirrors the spec's established house convention (ffr-2-1, ffr-3-1).
- The routes.md registration is specified across both surfaces (Planning entry placement between sitemap and wireframe; Status count five → six) with an explicit instruction NOT to reword the wireframe entry (Phase 5 owns it), plus a count-from-the-list reminder and an Anchor-Block/`ls` pre-edit check.
- The generator prompt states the **three-phase** Session Flow explicitly (Page Load/Re-entry → Content-Hierarchy Stage → Artefact Close, with no fourth/layout phase) rather than leaving the count to inference, matching the evaluator's and review's explicit three-phase expectation.
- The artefact-name-vs-H1 reconciliation is pinned deterministically: the file is `content-hierarchy.md` while its H1 mirrors the canonical `priority-guide.md`'s `# Priority Guide — {page}` verbatim (do not re-title the artefact — that would re-open the fr-1-3 artefact-weight question), with one clarifying sentence naming the route-is-the-stage / priority-guide-is-the-artefact relationship.
- The prompt names **three** forward `COORDINATION-NOTE (open)` obligations so the documentation step emits them as greppable lines: (1) Phase-7 init altitude scaffold, (2) Phase-5 wireframe-entry reword, and (3) Phase-5 `priority-guide.md` footer cleanup (its footer references the Phase-5-retired `page-scaffold.md`; premature to fix now since `page-scaffold.md` is live until Phase 5).

## Post-authoring review fixes (ffr-4-review task-authoring review)

The phase-authoring review (Ready-for-execution, four Low findings) prompted four "fix all" tightenings, applied to the prompts and reflected above: L1 — the generator now states the three-phase count explicitly; L2 — the H1/filename reconciliation is now deterministic; L3 — a third coordination note now owns the stale `priority-guide.md` footer reference (generator + documentation prompts); L4 — the evaluator now carries an explicit `git diff`-scoped Phase Po grep over the routes.md added lines rather than a prose-only judgement.

## Predecessor deviations

None material. ffr-2-1 (composition-model.md) landed with only drafting-choice deviations and no schema lock — it fixes content-hierarchy's altitude write path exactly as the plan anticipated. ffr-3-1 locked the pin schema, which content-hierarchy does not consume (it authors pre-rendering durable text, no pins). No predecessor renamed a file or path content-hierarchy depends on; the wireframe route, sitemap route, priority-guide.md template, and routes.md are all at the shapes the prompt describes (verified live during authoring).

## Concerns and risks

- **Interim catalogue overlap.** Until Phase 5 rewrites the wireframe route and its catalogue entry, both wireframe and content-hierarchy describe a content stage. This is deliberate and tracked via a coordination note; it is not a defect, but a reviewer should expect it.
- **Forward dependency on Phase 7.** The write path targets the altitude `pages/` folder that init does not scaffold until ffr-7-1. Mitigated by the route creating its own `pages/{page}/` dir and the coordination note to Phase 7. If Phase 7's init scaffold later chooses a different altitude layout, the route's write path must be reconciled — the coordination note is the carry-forward mechanism.
- **Model choice.** Generator is sonnet (matches `default_model`); the task is a well-scoped route extraction with strong sitemap/wireframe precedent and a prompt that pins the two design decisions, so sonnet with this prompt is appropriate. If the phase review judges the design latitude too heavy for sonnet, opus is the escalation.
