# Task Creation Result — srf-2-3

## Task overview

srf-2-3 authors the string-key naming-convention doc that governs the role-based key renaming in Phases 4–5. In context, the reshape renames ~136 string methods into role-based array keys, and that renaming is a judgement call at scale — so it must be governed by a written convention settled before the reshape begins. srf-4-1/-4-2/-4-3 and srf-5-1 each cite this doc when naming every new key, and the phase reviews check keys against it. It is a markdown-only deliverable with `validations: []`.

## Template catalogue patterns referenced

Generator: `generator/general.md` — a markdown convention doc (not praxis skill infrastructure). Mode-B runtime-read list: `commented-template-convention.md` (the format/voice to mirror) and `Strings.php` (the real strings the examples must draw from).

Evaluator: `evaluator/prompt-markdown-only.md` — the correct variant because the deliverable is a single markdown doc with no runtime check (`validations: []`). Phases S (structural), P (pattern-parity against the mirrored convention doc), and Q (qualitative: six rules present + examples authentic) run. Phase Po is skipped with a documented rationale (spec-local, project-bound convention content). Phases A and C do not apply (no `acceptance-criteria`/`two-pass-acceptance-audit`/`spec-assumption-verification` in the empty `lessons` array).

Documentation: `documentation/standard.md` — the naming rules are pinned by the spec's Requirements and Data Models; the generator documents decided policy and draws real examples, it does not design new policy, so the low-latitude standard variant fits (not `deviation.md`).

## Validations rationale

`[]` — the deliverable is a single markdown convention document with no source code, so no `type-check`/`lint`/`test`/`build`/`browser` gate applies. This is the canonical empty-validations case the markdown-only evaluator variant exists for. The verification burden shifts to the evaluator's Structural / Pattern-Parity / Qualitative phases, which are first-class here.

## Prompt design choices

The generator prompt is optimised for two things: format fidelity and example authenticity. Format fidelity — it directs the generator to mirror `commented-template-convention.md`'s exact skeleton (title, "This document defines the **X convention**:" opener, framing paragraph, Scope note, `---`, worked examples, terseness discipline) and voice, rather than inventing a document shape. Example authenticity is the load-bearing property: the prompt forbids invented method names and requires every before→after example to draw a real method name and its real literal from the current `Strings.php`, and it pre-names four verified-present methods (`saveConfigButton`, `insufficientPermissionsToPerformAction`, the `sprintf` `demoContentActionFailed`, the `_n()` `demoContentImported`) as suggested examples — with an instruction to read the bodies for the exact literals rather than trust the prompt's paraphrase. The prompt enumerates all six required rules (role-not-wording, per-domain namespace, flat camelCase, constant-vs-closure storage, the forbidden-pattern reminder, the rename-ledger requirement) so the doc is self-contained. It bounds scope hard: author the one doc, do not rename anything, do not edit `Strings.php`, do not create a rename ledger (Phases 4–5).

Context files: none staged; the two runtime-read files are canonical and read live.

## Concerns and risks

Low. The main risk is the generator drawing an example whose literal it paraphrases inaccurately (e.g. quoting `'Save Configuration'` when the real literal is `'Save Config'`) — the prompt mitigates by naming the real literals and instructing a body-read, and the evaluator's Phase Q spot-checks each example's method name and literal against the live `Strings.php` with a mismatch flagged High. A secondary authoring judgement was the documentation variant: `standard.md` over `deviation.md`, on the grounds that the convention's rules are fully pinned by the spec (the generator is a documentarian of decided policy, not a designer) — recorded in the manifest so the phase review can contest it if it disagrees. No predecessor deviations bear on this task.
