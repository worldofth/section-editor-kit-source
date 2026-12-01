# Task Creation Result — skt-4-1

## Task overview

- **ID**: skt-4-1
- **Title**: Formalize the twelve-section vocabulary + demo content (block 12 reworked, no global-section)
- **Phase**: 4 (Canonical vocabulary + shared assets)
- **What it accomplishes**: Produces the single shared source of truth — a canonical Fieldwork vocabulary doc pinning, per section, the fields, stored `_sek_data` shapes, and demo content — that both the Sage (Phase 5) and classic PHP (Phase 6) themes render. Parity of these shared surfaces is the drift defense named in the spec's Architecture Overview.
- **Deliverable**: `.context/praxis/specs/starterkit-themes/vocabulary/fieldwork-vocabulary.md` (one new markdown file).

## Template catalogue patterns referenced

- **Generator**: adapts `generator/general.md` for structured-reference authoring. Departed from a code-generation framing (no source touched); the prompt is organised around the three inputs (content-hierarchy.md, the twelve `.astro` designs, kitchen-sink.blade.php) and the block-12 rework.
- **Evaluator**: adapts `evaluator/prompt-markdown-only.md` — Phases S/P/Q always-on, Phase Po skipped (spec-internal doc), no Phase C/A. The Pattern-Parity phase is repurposed as the load-bearing data-shape-fidelity check against kitchen-sink.blade.php.
- **Documentation**: `documentation/deviation.md` — the block-12 rework is a design departure from the source content-hierarchy.md, advancing A8.

## Validations rationale

`validations: []`. The deliverable is markdown; no `type-check`/`lint`/`test`/`build` gate applies (confirmed against `.context/praxis/config/commands.json` — no doc-lint command covers a free-form reference doc). The verification burden shifts to the evaluator's structural + data-shape-parity + qualitative phases.

## Prompt design choices

- The generator prompt names kitchen-sink.blade.php as the tie-breaking authority for stored-data shapes ("when content-hierarchy.md and kitchen-sink.blade.php disagree, kitchen-sink wins") because it is the round-trip-verified source; the spec's Data Models section is a cross-check, not the primary source.
- The block-12 `global-section` removal is written as the task's explicit load-bearing decision with a concrete honest-count requirement (35, not 36 field types) and a grep-auditable exclusion note, so a silent copy of content-hierarchy.md's block-12 entry is caught.
- No static context files: the three inputs are all live files the generator reads at runtime; a context file would merely restate paths the prompt already names.

## Concerns and risks

- **A8 (low confidence)**: block 12's viability with only `sections` + `shortcode` + `link` is a paper decision here; its empirical test is Phase 5. The documentation step records A8 as partially advanced, not Confirmed — the honest disposition.
- **Data-shape drift**: the single largest risk is a wrong nesting level in a compound/nested shape (children, tabs, sections) propagating into both themes. The evaluator's Phase P spot-checks every compound shape against kitchen-sink.blade.php to catch this at authoring time.
