# Task Creation Result — ffr-8-2

## Task overview

ffr-8-2 is a narrow touch-up of `.frameworks/frontend/routes/sitemap/SKILL.md` that names the
sitemap `page` id as the key for the new altitude `pages/{page}/` directories, and fixes one
stale flat-folder reference in sitemap's own Pre-init Refusal recovery text. The task exists to
complete the altitude-structure reconciliation for the whole-site map: the sitemap `page` id is
the load-bearing cross-reference key the rest of the pipeline descends from, and Element 4
already names it as the key the priority-guide `sitemap-ref` and the pin `meta.yaml` `page`
field point back to — but it does not yet state that the same id keys the altitude
`pages/{page}/` directory under the target that content-hierarchy, wireframe, and design descend
into. Adding that binding makes the page id the single unifying key across the sitemap entry, the
altitude directory, and the pin `page` field. The bundled stale-ref fix repoints the Pre-init
Refusal text (which still describes `init` as creating flat `wireframes/`/`library/` folders) to
the `pages/`/`sections/`/`elements/` altitude collection folders that ffr-7-1 scaffolds.

## Template catalogue patterns referenced

The generator prompt adapts `generator/praxis-route-update.md` — the targeted-edit discipline
(sections-to-touch / sections-not-to-touch, cold-read pre-flight, surgical-diff scope-containment,
predecessor runtime-read of ffr-8-1). Because the edit surface is small (an Element 4 prose
extension plus one phrase carve-out), only a single static context file
(`generator/sections-to-touch.md`) is used for scope discipline, and the small anchor set lives
inline in the prompt body — the template's two-file scaffolding is reserved for wider surfaces,
so no companion anchors file is authored (unlike ffr-8-1). Like ffr-8-1, this task does NOT
override the frontmatter — sitemap's nature is unchanged (whole-site IA authorship), so
praxis-route-update.md's default no-frontmatter-change rule applies. The evaluator adapts
`evaluator/prompt-markdown-only.md` (validations `[]`); the documentation step adapts
`documentation/deviation.md` to record the bundled stale-ref fix and the "no AVL row closes this
phase" disposition.

## Validations rationale

`validations: []`. The deliverable is a single markdown SKILL file with no automated runtime
check — no source code, no scripts, no build, no render surface. The evaluator uses the
markdown-only variant (Structural / Pattern-Parity / Qualitative), with no Phase 0 mechanical
guard because the task touches no real code or scripts. The load-bearing evaluator checks are the
surgical-diff scope-containment (Element 4 `page`-key description + Pre-init Refusal only), the
page-id → `pages/{page}/` keying presence, the stale-flat-folder reconciliation, and the
frontmatter/schema no-change confirmations. Phase Po is skipped (praxis-framework content).

## Prompt design choices

The prompt is optimised for surgical containment: the change is genuinely small, and the main
risk is over-editing — rewriting Element 4's contract or its YAML-block schema when only the
prose describing the `page` key's role needs extending. The prompt and sections-to-touch file
both draw the line explicitly (add the altitude-directory binding; keep the existing "stable
slug, not a display title" guidance and the file-shape schema verbatim). The single context file
carries the scope discipline plus the explicit out-of-scope handling of the `routes.md`
init-entry drift (surface as a coordination note, do not fix — it lives in a different file). The
predecessor runtime-read of the live `library/SKILL.md` (ffr-8-1) is directed so the
`pages/{page}/` keying prose stays consistent with the altitude vocabulary library now uses —
the two Phase-8 routes should name the altitude structure the same way. No companion anchors file
was created because the anchor set (one retired phrase, one new binding) is small enough to state
inline without inflating the prompt.

## Concerns and risks

The chief risk is scope drift on the bundled stale-ref fix: once the generator is repointing
flat-folder tokens, it may be tempted to sweep sibling references or reach into `routes.md`. The
prompt bounds this — the cold-read pre-flight classifies each hit, only sitemap's own Pre-init
Refusal text is in scope, and the `routes.md` drift is explicitly carried forward as a
coordination note rather than fixed. The evaluator confirms `routes.md` is untouched. A second,
mild risk is that the page-id-keying language could contradict how ffr-8-1 framed the altitude
read-location; the predecessor runtime-read of the live `library/SKILL.md` and the evaluator's
consistency check mitigate that. The task depends on ffr-8-1 having passed (for the vocabulary
consistency read); if run before ffr-8-1, the generator would read the pre-reconciliation library
file — but the dependency ordering in `tasks/index.yaml` (ffr-8-2 depends on ffr-8-1) prevents
that. Overall this is a low-risk, well-bounded touch-up; the validation coverage (structural +
scope-containment) is proportionate to the small surface.
