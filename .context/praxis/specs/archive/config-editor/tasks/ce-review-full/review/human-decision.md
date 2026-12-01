# Human Decision: Config Editor Full-Spec Review

This step pauses the pipeline for human review. The orchestrator presents the review report findings across three sequential decision points.

## Decision 1: Code Findings

The full-spec review report contains code findings organized by severity, plus cross-phase analysis (end-to-end data flow, consistency, completeness, spec fidelity). Review them below, then respond with one of:

- **APPROVE** — Spec is coherent and complete. Minor issues can be addressed in future work.
- **REQUEST_CHANGES** — Inconsistencies or gaps need to be resolved before closing the spec.
- **BLOCK** — Fundamental problems that undermine the spec's goals.

## Decision 2: Lessons

The review report may contain lesson recommendations based on cross-phase analysis. For each, respond with:
- **Approve** — apply as written
- **Modify** — apply with modifications
- **Skip** — do not apply

## Decision 3: Template Catalogue

The review report may contain template catalogue recommendations based on template evolution analysis across all phases. For each, respond with:
- **Approve** — apply as written
- **Modify** — apply with modifications
- **Skip** — do not apply

## After All Three Decisions

All three decisions feed into a single review-fix step.
