# Deliverable Structure — rename-ledger.md

This file is the shape contract for the ledger at `.context/praxis/specs/sek-brand-application/rename-ledger.md`. It overrides the audit template's default eight-section deliverable structure: the ledger is a coverage-table artefact (the `field-type-coverage.md` lineage), not a findings report. Section order below is the required order.

## Frontmatter

YAML frontmatter mirroring `.context/praxis/diagrams/architecture/field-type-coverage.md` conventions:

```yaml
---
title: "SEK Rename Ledger"
type: reference
status: authorised
created: <today>
spec: sek-brand-application
changelog:
  - date: <today>
    reason: "Initial ledger authored by sba-1-1; baseline before Phase 2 execution."
---
```

Phase 2 tasks append changelog entries when they flip row statuses; sba-2-3 appends the closure entry.

## H1 + intro paragraph

`# SEK Rename Ledger` followed by one paragraph naming what the ledger is (the authorisation contract for the Phase 2 rename), the three strata it consolidates, the snapshot date, and the sentence: rows are flipped to `done` only by the Phase 2 task named in `assigned_task`.

## `## Headline counts`

The baseline the zero-grep sweep drives to zero. A small table: sweep target (`wce` case-insensitive, `wpce` case-insensitive, `cf-section-editor`), the exact `rg` command run (with globs), file count / hit count, date. Commands must be reproducible verbatim by the evaluator, and their exclusion globs must match the generator prompt's included-paths definition (step 1) — a baseline that counts vendored/generated/WP-core occurrences is not the number Phase 2 drives to zero.

## `## Column Glossary`

A table defining all eight columns, mirroring the coverage-table's glossary discipline. The column set extends the spec's Data Models row (seven columns) with `assigned_task`, required by the plan's row-assignment mandate — note this extension in one sentence under the glossary.

| Column | Meaning |
|---|---|
| `old_form` | The distinct legacy identifier form, verbatim (backtick-wrapped). One row per form, not per occurrence. |
| `new_form` | The `sek` target from spec.md Decisions Register item 2, verbatim — or `OPEN` with a note when no decision covers the form. |
| `kind` | One of: `namespace` / `constant` / `hook` / `meta-key` / `REST` / `table` / `nonce` / `env` / `container` / `class` / `filename` / `slug` / `handle` / `prose` (spec Data Models enum). |
| `boundary` | One of: `none` / `php-js` / `code-db` / `host-container` / `free-pro` / `code-config-cli` (spec Data Models enum). Rows with any value other than `none` must move atomically with their counterpart rows. |
| `locations_sample` | Two or three representative locations (path, optionally `:line` as advisory), from live grep — not exhaustive. |
| `notes` | Hazard flags: atomic-change group membership, split-across-tasks explanations, intentional-duplication warnings (the pro version guard), anything a mechanical find-replace would get wrong. |
| `status` | `pending` (all rows at authoring) / `done` (flipped by the assigned Phase 2 task when its sweep confirms zero residual hits for the form). |
| `assigned_task` | `sba-2-1` / `sba-2-2` / `sba-2-3` for rename rows; `none` for keep-forever rows. Exactly one value per row. |

## Ledger tables — one H2 per stratum

Three sections, each holding one table with the eight glossary columns:

- `## Stratum: wce / WCE` — constants, namespaces, meta keys, REST, tables, nonces, env vars, containers, CSS/BEM, JS globals, slugs, asset handles, filenames, CLI, domains.
- `## Stratum: wpce / WPCE` — hooks, the `wpce-core` package and `WPCE\Core\` namespace, `WPCE_VERSION`, custom plugin-header fields.
- `## Stratum: cf-` — the mount class complex (`cf-section-editor`, `__root`, `--preview-active`), `cf-input`, and the keep-forever third-party `cf-` rows.

Order rows within each table by `kind` then alphabetically by `old_form`, and keep that ordering rule stated once above the first table.

## `## Atomic-change groups`

Three named subsections — free↔pro handshake, three-layer env vars, PHP↔JS pairs — each listing its member `old_form`s and one short prose paragraph on why the group must move in a single task (what breaks when it is split). The handshake subsection must name the intentional duplication of the version guard at priority 10 and priority 20 and state that Phase 2 preserves the duplication and rewrites the comment block coherently rather than find-replacing it.

## `## Keep-forever exclusions`

A table (`identifier` / `where` / `why kept`) covering: third-party `cf-` classes (verified against the third-party plugin trees `site/web/app/plugins/wordpress-seo/` and `site/web/app/plugins/contact-form-7/`, where they actually live — NOT against `src/integrations/yoast/index.ts`, which is a mount-class rename consumer) and the excluded history paths (`.context/`, `.frameworks/`, `.claude/`, vendored/generated code, WP core, third-party plugins). Lockfile occurrences are not keep-forever (Phase 2's package renames regenerate them) — note this beneath the table rather than as a row.

## `## Scope boundary: user-facing "component" vocabulary`

A short prose section recording the code-vs-brand-surface boundary: user-facing strings using "component" change in Phase 7 (voice pass) via the strings stores, and React code identifiers (`ComponentCard`, `AddComponentButton`, `src/components/`, …) keep their names permanently. Name the representative examples from the research inventory so sba-2-1 has an explicit do-not-touch list for identifier-shaped near-misses.

## `## Target-prefix collision check`

The A1 evidence (ledger half): the exact command(s) sweeping included paths for pre-existing `sek` identifiers, the hits (or "none"), the duplicate-target scan over the ledger's own `new_form` column, and a one-line verdict.

## `## Task assignment summary`

Row counts: total rows, rows per `assigned_task` value, keep-forever count, `OPEN` count (must be listed individually if non-zero).

## `## Sweep record`

The per-stratum enumeration commands used to derive the row set (the reproducibility appendix). One table: stratum / command / distinct forms found. The evaluator re-runs these.

## `## Git status confirmation`

One paragraph asserting `git status` shows only this deliverable (plus task-folder handoff artifacts), with the actual command output quoted.
