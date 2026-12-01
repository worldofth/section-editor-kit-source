# Task Creation Result: dvr-final

## Task overview

- ID: `dvr-final`
- Title: Spec completion — remove from active, add to completed
- Phase: 999 (Closure)
- What it accomplishes: the ledger close-out of the whole `docs-voice-remediation` spec after the full-spec review (`dvr-review-full`) APPROVED it. It removes the spec's entry from `active.yaml`, appends a name/path/summary completion entry to `completed.yaml` (folder left in place), and renames the stale `docs-voice-rewrite` cross-spec reference in `in-plugin-docs/spec.md` to `docs-voice-remediation` so the downstream dependency resolves (spec Acceptance Criterion 6). It is the last task in the spec; on pass, `next_task` becomes `null`.

## Template catalogue patterns referenced

Adapting the standard-pipeline shape (`templates/base/standard-pipeline.yaml`) with the three standard steps. The generator adapts `generator/general.md` as a YAML-index-edit brief (empty `context[]` + live runtime-read list per general.md's "static context declined for canonical project files" discipline — `active.yaml`/`completed.yaml` are canonical versioned indices read live). The evaluator adapts `evaluator/prompt-markdown-only.md` because the deliverable is YAML with no build/test/type-check gate (validations empty). The documentation step uses `documentation/standard.md` (not deviation) because the task is a well-specified mechanical edit with no design latitude.

## Validations rationale

`[]` (empty). The two deliverables are edits to hand-maintained YAML index files with no lint/test/build token in `commands.json` covering them. The evaluator's structural verification (both files parse, the removal did not damage siblings, the appended entry is well-formed, the summary is em-dash-free) and reference-resolution check are the validation record. No `type-check`/`lint`/`test`/`build`/`browser` applies — confirmed against `.context/praxis/config/commands.json` (no token targets `.context/praxis/specs/*.yaml`).

## Prompt design choices

The generator prompt is optimised for a clean, contained three-file edit that cannot leak an em dash into the spec's own closure record — the one domain-specific hazard, since this is the em-dash-remediation spec. It mandates authoring the completed.yaml summary em-dash-free and self-checking with `rg -c -- '—'` before finishing, and it fixes the archival convention explicitly (folder stays at `.context/praxis/specs/docs-voice-remediation`, NOT moved to `archive/`) because the completed.yaml header comment's mention of long-term storage could otherwise invite a premature folder move — the recent-completion convention (verified against docs-site, marketing-framework, frontend-*) keeps folders in place.

The third deliverable (Edit 3) is a cross-spec reference RENAME, corrected during the create-next-tasks phase-999 review (finding H1). The original framing was verify-only, on the mistaken assumption that in-plugin-docs already named `docs-voice-remediation`. It does not: `in-plugin-docs/spec.md` references the stale working title `docs-voice-rewrite` (six occurrences) and names `docs-voice-remediation` zero times; the only `docs-voice-remediation` hit near in-plugin-docs is `active.yaml`'s own team-maintained summary line. A verify-only grep for the new name would therefore have false-passed Criterion 6 off that summary line while the actual cross-spec dependency pointed at a name that never lands in `completed.yaml`. The generator now renames all six occurrences and confirms zero stale names remain — this is the edit that genuinely discharges Criterion 6. The rename is single-owned here: `dvr-review-full`'s review-fix is explicitly barred from performing it, so the cross-spec edit has exactly one owner.

No static context files: the two indices and the in-plugin-docs/spec.md source are read live, which is strictly safer than a snapshot that could go stale against a concurrently-edited active.yaml.

## Concerns and risks

- The active.yaml removal must not damage the two sibling entries (`rest-security-hardening`, `in-plugin-docs`); the prompt requires a byte-exact block `old_string` and a post-edit `^  - name:` grep confirming exactly the two survivors. This is the one edit with structural-breakage risk.
- Archival-convention ambiguity: completed.yaml's header mentions folders "may be moved to long-term storage", which could be misread as a mandate to move this spec to `archive/`. The prompt and manifest both state explicitly that the folder stays in place and the path is `.context/praxis/specs/docs-voice-remediation`, matching the recent-completion entries.
- Em-dash leak into the closure summary would be a self-undermining defect for this specific spec; the generator self-checks and the evaluator re-checks with an independent `rg -c -- '—'` over the added lines.
- The Edit 3 rename touches a THIRD file, and one that belongs to another spec (`in-plugin-docs/spec.md`). That spec is still in draft (unexecuted), so correcting its stale working-title reference is safe and is the only way Criterion 6 becomes true. The evaluator's containment check (Phase Q #2) expects exactly three changed files and is reconciled with the Phase C rename verification, so a correct three-file run is not spuriously failed (the M1 fix from the create-next-tasks review); the generator is constrained to change only the spec-name token, not other in-plugin-docs prose.
- Dependency chain: `dvr-final` depends only on `dvr-review-full`; it must not run before the full-spec review passes (it performs the close-out the review gates). On pass, the documentation step sets `next_task` to `null` — the spec is fully closed.
