# Task Creation Result — ms-2-2

## Task overview

- **ID**: ms-2-2
- **Title**: Lift the shared simple sections + site-wide vertical rhythm
- **Phase**: 2 (component lift + hardening)
- **What it accomplishes**: Re-derives the eight shared "simple" sections (`Footer`, `CtaBand`, `ConvertBand`, `ProseBand`, `ProseCardDark`, `CardGrid`, `MechanismGrid`, `ArticlesTeaser`) into `marketing-site/src/components/sections/`, porting each component's own `prefers-reduced-motion` block, and folds the site-wide vertical-rhythm system into `global.css` so it reaches every page via BaseLayout.

## Template catalogue patterns referenced

- **Base**: `templates/base/standard-pipeline.yaml`.
- **Generator**: `templates/generator/general.md`, Mode-B self-contained-astro shape (empty `context[]`, runtime-read list, live trees authoritative), with a Predecessor Output section that runtime-reads ms-2-1's handoff for the actual element paths + `Icon` reference form.
- **Evaluator**: `templates/evaluator/prompt.md`, Isolated Sub-Package profile; no browser phase; qualitative review tuned to section parity, per-component reduced-motion, and the rhythm-relocation invariant.
- **Documentation**: `templates/documentation/standard.md`.

## Validations rationale

`[marketing-type-check, marketing-build]` (both confirmed in `config/commands.json`). type-check gates section props; build confirms tokens/utilities/rhythm compile. `marketing-test` excluded (sections are outside the brand gate's `src/pages`/`src/content` scan); `browser` excluded (non-interactive sections). Corrects the create-tasks index default `[type-check, build]` to the marketing-scoped tokens.

## Prompt design choices

- Empty `context[]` + runtime-read list — canonical live sources, no stale snapshots.
- **Pinned rhythm ownership**: the plan left "move the rhythm block to a shared global OR keep in header, decided at authoring" open. Pinned to *fold into `global.css`* because BaseLayout already imports it site-wide, giving the cleanest single-owner outcome and removing the 2-2/2-3 ownership race (which of the two sibling tasks — both depend only on ms-2-1 — owns the block). ms-2-3's prompt is authored to lift SiteHeader WITHOUT the block. Sequential execution (2-2 before 2-3 by position) guarantees the fold lands first.
- Corrected a plan assumption for the generator: the components carry **no** `determinism.css` import to drop (the survey confirmed `determinism` appears only in a SiteHeader code comment). The prompt says so explicitly so the generator does not hunt for an import that isn't there.

## Concerns and risks

- **Rhythm-fold coexistence**: folding the `:root` rhythm tokens + `.section`/`.background-strip` rules into `global.css` must not disturb the existing token import / font wiring / `@theme` map. The evaluator sweeps for the tokens' presence in `global.css` and their absence/non-duplication in the sections.
- **Predecessor dependency on ms-2-1**: sections import ms-2-1's elements; the prompt mandates a runtime-read of ms-2-1's handoff for the real element API rather than trusting this prompt's description.
- Low deviation expectation (plan: "Phase 2 — plain Astro components, no specific lesson match").
