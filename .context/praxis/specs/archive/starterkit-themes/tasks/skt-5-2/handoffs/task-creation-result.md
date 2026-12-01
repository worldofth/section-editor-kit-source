# Task Creation Result — skt-5-2

## Task overview

skt-5-2 authors the Hero section (Blade template + `hero.yaml` + demo values) in the new Fieldwork theme and, in doing so, **establishes the commented-template convention concretely**. skt-4-4's convention doc explicitly names the Hero block as the place skt-5-2 makes the three-part header comment real; that comment then becomes the pattern skt-5-3 … skt-5-6 mirror across the remaining eleven sections. So this task carries outsized weight for a single block: its header comment is a reusable exemplar, not just one template's documentation.

## Template catalogue patterns referenced

Generator adapts `generator/general.md` — section-template authoring (Blade + YAML + demo content) has no dedicated catalogue entry, and general.md's read-the-pattern/mirror-it discipline fits. The prompt's structural backbone is the three-source read (convention doc for the comment shape, vocabulary doc for field shapes + demo values, Hero.astro for the pinned markup) plus the threading rules. Evaluator adapts `evaluator/prompt.md` with a bespoke convention-adherence dimension in Phase 3. Documentation uses `documentation/deviation.md`.

## Validations rationale

`[lint-config, browser]` — a correction from the index's original `[browser]`. The plan's own Phase-5 validation line for skt-5-2 … skt-5-6 reads "npm run lint:config, browser", and this task authors a section YAML config (`hero.yaml`), so `lint-config` (present in `config/commands.json` → `npm run lint:config`) should gate it. The evaluator is told to note (not hard-fail) if lint:config's scan path does not reach the new theme's `blocks/` tree — in that case the section YAML is validated structurally by hand against `cta-1.yaml`. `browser` gates the live add-section + preview + render structural check on the free site. type-check/lint/test/build are omitted (no TypeScript).

## Prompt design choices

The prompt is optimised for two exemplar-quality outputs: an accurate three-part header comment (pinned to the convention doc's Hero worked example, extended to all eight fields, with stored shapes copied verbatim from the vocabulary) and correct field threading (the `{!! $sekAttr !!}` root emission, `sek_text`/`sek_image` helper use, `primaryCta` sub-key access). No static context files are staged — the three canonical sources (convention doc, vocabulary doc, Hero.astro) are live project files read at runtime, and skt-5-1's handoff (also read at runtime) is authoritative for the actual helper names/paths since the scaffold had naming latitude. The icon-reconciliation instruction is the sharpest task-specific guidance: `eyebrowIcon: compass` is not in the curated 12-symbol sprite, so the prompt forces an explicit, recorded resolution and makes the header comment match it — the first live exercise of A6.

## Post-review revisions (Phase 5 prompt review)

Two clarifications added to the generator prompt. (1) **Section registration**: the `hero` handle is pre-declared in the fieldwork post-type config's `sections:` allowlist by skt-5-1 (which owns the full twelve-handle allowlist), so this task authors only `hero.blade.php` + `hero.yaml` and does not touch the post-type config. (2) **"Demo values wired" disambiguated for Phase 5**: real media doesn't exist until Phase 7's importer, so synthetic attachment ids are not baked as defaults — the vocabulary's demo JSON is recorded in the handoff as the values the evaluator enters at test time, simple scalar text defaults may be seeded for legibility, and the block must render whether fields are empty or populated.

## Concerns and risks

The main risk is exemplar drift: if the header comment ships with an inaccurate stored shape or a loose ordering, skt-5-3 … skt-5-6 inherit the error five times over. The evaluator's convention-adherence dimension and the "hold it to a high bar" instruction are the mitigation, but the reviewer should re-read the Hero comment carefully at the phase gate. The icon reconciliation is genuinely open (three valid resolutions) — acceptable, since the convention doc anticipates exactly this ("if a resolving helper is introduced later, the comment updates to name it"), but it means the Hero block's icon threading is not fully pre-determined. Real media absence bounds the browser check to structural parity; that is honest for Phase 5 but means the Hero's backdrop-image path is not visually verified until the Phase 7 importer exists.
