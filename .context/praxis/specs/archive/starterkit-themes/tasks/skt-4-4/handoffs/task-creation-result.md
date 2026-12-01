# Task Creation Result — skt-4-4

## Task overview

- **ID**: skt-4-4
- **Title**: Document the commented-template convention (config link + data-shape list + inline threading)
- **Phase**: 4 (Canonical vocabulary + shared assets)
- **What it accomplishes**: Defines the terse, accurate header-comment convention every starter-kit section template carries, so Phase 5 (Sage/Blade) and Phase 6 (classic PHP) comment to the same convention and the kit teaches the same lesson through both engines. Underpins spec assumption A6.
- **Deliverable**: `.context/praxis/specs/starterkit-themes/conventions/commented-template-convention.md` (one new markdown file).

## Template catalogue patterns referenced

- **Generator**: adapts `generator/general.md` for convention authoring — organised around the spec's three-part comment framing (config link / field + data-shape list / inline threading), a dual-engine worked example, and the terseness discipline.
- **Evaluator**: adapts `evaluator/prompt-markdown-only.md` — Phases S/P/Q; Phase P repurposed to verify Blade↔classic-PHP example parity; Phase Po skipped (spec-internal). Qualitative dimensions tuned to prescriptiveness, data-shape accuracy, and terseness.
- **Documentation**: `documentation/standard.md` — well-specified by the spec, bounded latitude.

## Validations rationale

`validations: []`. Markdown deliverable; no mechanical gate applies. Verification shifts to the evaluator's structural/parity/qualitative phases.

## Prompt design choices

- The convention is required in BOTH engine idioms (Blade + classic PHP) with identical field/data-shape content, because dual-engine parity is the convention's whole purpose — the evaluator's Phase P enforces it.
- The terseness discipline is called out explicitly with a good-vs-verbose contrast, because A6 relies on the convention's own discipline (there is no automated comment checker) — a convention that permits verbose drift would defeat itself.
- The uncommented `cta-1.blade.php` is used as a live contrast case so the delta is concrete for a reader porting existing blocks; the prompt forbids modifying it (contrast only).
- No static context files: spec.md, cta-1.blade.php, and kitchen-sink.blade.php are named by path; skt-4-1's vocabulary doc is read opportunistically if present.

## Concerns and risks

- **Consistency with skt-4-1**: the convention's data-shape vocabulary must match skt-4-1's vocabulary doc; both draw from kitchen-sink.blade.php, so the evaluator spot-checks shapes against that source of truth. Low risk given the shared source.
- **A6 is not validated here** — only documented; its empirical test is the Phase 5/6 templates. The documentation step records A6 as unchanged, which is the honest disposition.
