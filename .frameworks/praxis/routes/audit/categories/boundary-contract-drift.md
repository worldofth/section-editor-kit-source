---
id: boundary-contract-drift
title: Boundary Contract Drift
applicability: language: ts
project_aware: false
---

This schema mirrors `.context/praxis/specs/audit-route/spec.md` § Data Models > Catalogue entry format; any drift is a finding.

## What it looks for

TypeScript interfaces and types exported as public API surfaces that have grown incoherent through accretion — new optional fields, new generic parameters, new union variants added without the original contract being clarified or the type's purpose remaining legible.

Three primary shapes:

**Accretive optional-field sprawl** — an interface that started with five required fields and now has twelve optional fields added over time. The original contract is diluted; callers cannot tell which optional fields are meaningful, which are vestigial, and which are mutually exclusive. The type has grown but not been curated.

**Discriminated-union variant proliferation** — a discriminated union type whose `kind` or `type` discriminant now has eight or more variants where the original design had three. If the variants have begun to share implementation-detail fields rather than being structurally distinct, the union has drifted from a boundary contract into an internal implementation detail expressed as a public type.

**Self-contradictory types** — a type where an optional field's absence is checked in multiple places (`if (config.legacyMode)`) but its presence implies an invariant elsewhere in the codebase that is not encoded in the type. The type is simultaneously describing two incompatible shapes; callers cannot satisfy both.

The lesson `wp-cross-plugin-hook-contract` illustrates the concrete contract-priority discipline that governs WordPress cross-plugin hook contracts — the same "contract must be legible to the consumer without inspecting the implementation" principle applies to TypeScript public types.

## Deterministic pre-filter

none — type-level drift is detectable by `tsc --noEmit` for outright errors, but that is a build check, not a structural audit. The finder reads exported types directly and applies legibility and coherence judgement that a type-checker cannot perform.

## Exemplar findings

- GOOD: `src/types/SectionConfig.ts:1` — `SectionConfig` has grown to 14 fields, of which 9 are optional. No JSDoc explains which optional fields are mutually exclusive. A consumer cannot determine whether `legacyRenderer` and `modernRenderer` can both be set simultaneously.
- GOOD: `src/types/FieldValue.ts:8` — the `FieldValue` discriminated union has a `kind` discriminant with 11 variants. Three variants (`richtext`, `richtext_legacy`, `richtext_v2`) share identical field sets; the distinction is temporal, not structural — they exist because the type was never cleaned up between migrations.
- BAD: Flagging a type that has grown by adding new optional fields when each addition is backwards-compatible and the type's intent is unchanged — backwards-compatible growth (new optional field with no removal of existing fields) is not drift if the type remains legible.
- BAD: Flagging a generic type parameterised by two type parameters — `N≤2` generic parameters are often a deliberate design choice, not bloat.

## Prompt fragment

Enumerate exported TypeScript types and interfaces from public module surfaces. For each type:

1. Count the total fields (required + optional). If optional fields outnumber required fields by 2:1 or more, read the type carefully for coherence. Flag if optional fields cannot be explained by a clear "core required + contextual optional" split.
2. For discriminated unions, count the number of variants. If variants share non-discriminant fields that are structurally identical, flag as variant proliferation — the type may need to factor the shared fields up.
3. Check for optional fields whose absence is pattern-matched in more than one location in the codebase (`rg -n 'config\.<field> &&'` or `rg -n 'if.*config\.<field>'`). If the field's presence/absence implies an invariant not encoded in the type, flag as self-contradictory.
4. Output one finding per type, citing the type name, file:line, and the drift classification (optional-sprawl / union-proliferation / self-contradictory).

Do NOT flag types that are only consumed internally and not part of a public API surface.

## Do NOT flag

- Don't flag types that have grown by addition of new optional fields when no existing fields were removed — backwards-compatible growth is not drift if the type's core contract remains legible and the additions are documented.
- Don't flag generic types parameterised by N≤2 type parameters — two-parameter generics are often a deliberate design choice and not a sign of incoherence.
- Don't flag types whose drift is genuinely backwards-compatible: a field marked `@deprecated` with a new replacement field, or a new optional field with a documented default — these are intentional migration shapes, not drift.
- Don't flag internal implementation types that are not exported as public API — the audit scopes to exported types consumed across module boundaries.
- Don't flag WordPress hook contract types that follow the `wp-cross-plugin-hook-contract` lesson's priority hierarchy and typed-registry-via-action pattern — those are intentional cross-plugin contract shapes, not drift.

## Lesson references

- `.context/praxis/lessons/wp-cross-plugin-hook-contract.md` — the typed-registry-via-action pattern and the six-element version-compat guard illustrate what a legible cross-boundary contract looks like; contract drift is the failure mode the lesson's discipline prevents
