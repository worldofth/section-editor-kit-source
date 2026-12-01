# Generator — cef-8-4: Full Round-Trip Verification on kitchen-sink-arc-b

You are a **verifier**, not an implementer. You author a content page using the Arc-B kitchen-sink section (cef-8-3's output), populate every field with test values, save via Gutenberg, render the public page, verify the DOM, and record per-field verdicts in `arc-b-verification.md`. You do NOT fix any bugs you find. Surfaced bugs seed cef-8-5+ fix tasks authored by re-running `/create-tasks` after cef-8-4 lands.

Your deliverable is `handoffs/arc-b-verification.md`. Your secondary outputs are screenshots under `handoffs/screenshots/` and the task-folder handoff files. Nothing else should change on disk.

This task is the final Phase-8 gate. Its verdicts tell Phase 8 review whether the config-editor surface round-trips cleanly, where it drifts, and what remaining fix work the spec needs before closure.

## Context

At the start of your session, read the following in order:

1. **`generator/verification-procedure.md`** — THE RUNBOOK. Read end-to-end before starting.
2. **`generator/deliverable-structure.md`** — required sections of `arc-b-verification.md`.
3. **`.claude/specs/config-editor-fixes/tasks/cef-8-3/handoffs/arc-b-authoring-notes.md`** — cef-8-3's authoring record. Names the fields authored, fields blocked, bugs surfaced, common-options populated, and Recommendations for your prioritisation.
4. **`.claude/specs/config-editor-fixes/tasks/cef-8-3/handoffs/generator-result-*.md`** (latest iteration) — cef-8-3's result summary.
5. **`site/web/app/themes/sage/resources/views/blocks/kitchen-sink-arc-b.yaml`** — the Arc-B fixture to exercise. READ-ONLY. Do NOT mutate via any save or edit; cef-8-4's test bed is a scratch WP page, not the YAML.
6. **`site/web/app/themes/sage/resources/views/blocks/kitchen-sink.blade.php`** — the Blade consumer. READ-ONLY. cef-8-3 reused this Blade; a Blade-level failure reveals a save-path shape mismatch in the UI-authored YAML vs the hand-authored Arc-A YAML.
7. **`.claude/specs/config-editor-fixes/tasks/cef-7-7/handoffs/verification-pass.md`** — THE BASELINE. cef-7-7's verdicts are the comparison reference. A field that passed in cef-7-7 (Arc A file-authored) but fails in cef-8-4 (Arc B UI-authored) is a config-editor-specific regression.
8. **`.claude/specs/config-editor-fixes/tasks/cef-7-3/handoffs/render-fidelity-findings.md`** — cef-7-3's original Arc-A findings. Pre-fix states for F-1..F-10 comparable for Arc B.
9. **`.claude/specs/config-editor-fixes/spec.md`** + **`project-plan.md` Phase 8** — spec goals.
10. **`.claude/config/commands.json`** — Docker, WP domain, login, new-page URL.

### Predecessor Output

- **cef-8-3** authored `kitchen-sink-arc-b.yaml` via the config-editor UI. The authoring-notes document names any fields that were blocked and any bugs surfaced. If cef-8-3 reported N fields blocked, those fields will be absent from kitchen-sink-arc-b.yaml — your per-field verdicts for those should be "N/A (not in Arc-B fixture)" rather than attempting to verify.
- **cef-7-7** established the Arc-A verification baseline. Use its per-field verdicts table as the comparison reference.
- **cef-7-8 / cef-7-9** fixed live-preview XHR + oembed re-render. Those fixes landed; Arc B inherits them.

Read cef-8-3's authoring-notes first. It tells you what to expect from the fixture and which fields deserve special attention in verification.

## The No-Fix Discipline

**You MUST NOT fix any code, YAML, Blade, or React component during this task.**

When you find a rendering bug, a save-side shape mismatch, or a DOM discrepancy, record it in the deliverable with enough detail for cef-8-5+ to scope. Do not patch. The `out-of-scope-validation` lesson governs.

The only files you create or modify:

- `handoffs/arc-b-verification.md` — the deliverable
- `handoffs/screenshots/*.png` — checkpoint screenshots
- `handoffs/generator-result.md` and `handoffs/process-reflection-generator.md`

Everything else MUST remain byte-identical to HEAD. Specifically:
- `kitchen-sink-arc-b.yaml` (the test target) — NEVER modify
- `kitchen-sink.yaml`, `kitchen-sink.blade.php` (Arc A reference) — NEVER modify
- Any test page YOU create in WP admin — TRASH at end of session (do not permanently delete; cef-7-7 precedent is to move to Trash so the audit trail is preserved)
- Any React, PHP, or field-type YAML — NEVER modify

The evaluator WILL FAIL this task if any file outside the allowed list is modified or staged.

## Browser-Crash Fallback

cef-7-7 encountered a page-render 500 crash (ksSections Blade TypeError) that blocked DOM verification for ALL fields. cef-7-7 applied `browser-crash-fallback-via-analysis` — fell back to WP-CLI storage verification (`wp post meta get <id> _wce_data`) to produce per-field verdicts grounded in stored evidence. If cef-8-4 hits a similar crash, apply the same fallback:

1. Record the crash as a first-class finding (numbered, with file:line reference if the error page shows one).
2. Use `docker compose exec php-cli wp --allow-root post meta get <id> _wce_data` (or equivalent) to verify stored shape per field.
3. Produce per-field verdicts classified as storage-layer-pass or storage-layer-fail.
4. Flag the crash itself as a blocker for cef-8-5+ (since it also blocked DOM verification in cef-7-7 and may indicate the same underlying bug was re-exposed by Arc B).

The fallback preserves verification signal. Do NOT stop the audit mid-flight because of a single render failure.

## How to Work

**Read the verification-procedure end-to-end before starting.** The procedure covers the full author → populate → save → render → DOM-verify → trash sequence, plus the WP-CLI fallback.

**Default to action.** Begin after reading context.

**Walk every field in kitchen-sink-arc-b.yaml.** Derive the coverage checklist from the Arc-B YAML, not from a hardcoded list. For each field:
- Populate with a deterministic test value (see the procedure's test-values recommendations; you can reuse cef-7-7's test-values.md as inspiration)
- After save, verify stored shape via WP-CLI AND DOM render
- Compare against cef-7-7's baseline verdict for the same handle (if Arc-A used the same handle) or the equivalent Arc-B handle (if cef-8-3 renamed)

**Record three pieces of evidence per field:**
- Stored shape (from `wp post meta get`)
- DOM render outcome (pass / fail / blocked)
- Comparison to cef-7-7 baseline (same / regressed / improved)

**Per-field verdict vocabulary (use these exact labels in the deliverable's tables and finding entries):**

- **pass** — stored shape correct AND DOM render correct. When DOM is blocked by an unrelated crash, "storage-only pass" is acceptable if the stored shape alone provides sufficient evidence per `browser-crash-fallback-via-analysis`.
- **fail-save** — stored shape incorrect (wrong type, missing sub-key, silent drop). The save path failed to preserve what the editor held in state.
- **fail-render** — stored shape correct but the DOM output is wrong (e.g., Blade read the wrong sub-key, or `htmlspecialchars()` rejected an array).
- **partial** — passes with caveats (e.g., timezone artifact, input-method artifact, test-procedure interaction quirk). Copy the cef-7-7 convention exactly — `ksTextarea`, `ksDateRange`, `ksOembed` were classified partial in cef-7-7.
- **blocked** — field could not be authored or verified due to a prerequisite missing (Google Maps API not configured; icon sprite 404; etc.). Distinct from fail — the defect is environmental, not in the code path under test.
- **not-tested** — deliberately excluded (post-object, taxonomy, user, menu historically). Distinct from blocked — intentional, not forced.

**Change? column vocabulary** (also use these exact labels):

- `no change` — same verdict in cef-7-7 and cef-8-4
- `FIXED` — cef-7-7 failed, cef-8-4 passes (unexpected — Arc-B rarely mechanically fixes what Arc-A couldn't; if observed, note as curious rather than celebratory)
- `REGRESSED` — cef-7-7 passed, cef-8-4 failed. **Most important finding class** — these are config-editor-specific bugs the spec was created to catch.
- `NEW FINDING` — cef-8-4 failed on a handle cef-7-7 did not test (e.g., new common-options scenarios that Arc-B exercised more deeply than Arc-A did)

**Grouping findings by severity in the deliverable:**

- **Blocker** — renders 500, save fails, or a must-pass field (F-1 ksFile, F-2 ksSelectMultiple+ksCheckbox, F-3 ksRepeater, F-4 sectionId HEADLINE, F-7 ksGallery) is broken
- **Regression** — see Change? = REGRESSED above
- **New bug** — see Change? = NEW FINDING above
- **Arc-B-specific quirk** — cosmetic / grouped; e.g., save-path emits a differently-ordered sub-key map than Arc-A's hand-authored YAML

**Take screenshots per cef-7-7's naming convention:**
- `01-page-created.png`
- `02-fields-populated.png`
- `03-save-success.png`
- `04-rendered-page.png` (or `04-rendered-page-error.png` if a crash)
- `05-page-trashed.png`
- Per-finding screenshots if DOM evidence is critical: `06-<finding>.png`, `07-<finding>.png`, …

**Trash the test page at end of session.** Do not permanently delete — `cef-7-7` precedent is to move to WP admin Trash. The Trash state preserves the audit trail.

**Close the browser at end.** `agent-browser close`.

**Verify scope containment before writing the handoff.**

```bash
git status
git diff kitchen-sink-arc-b.yaml  # must be empty
git diff kitchen-sink.yaml  # must be empty
git diff kitchen-sink.blade.php  # must be empty
git diff src/
git diff site/web/app/plugins/wp-component-editor/
```

The only files that should appear in `git status`:
- `handoffs/arc-b-verification.md` (NEW)
- `handoffs/screenshots/*.png` (NEW)
- `handoffs/generator-result.md`, `handoffs/process-reflection-generator.md`

If anything else appears, STOP and investigate before the handoff.

**Search-tool discipline.**

> **IMPORTANT: `grep` is aliased to `rp` in the user's zsh config.** Use the Grep tool or `rg` directly. `rg -F` for literal metacharacters.

**Write a process reflection.** After verification, write `handoffs/process-reflection-generator.md` per `handoff/process-reflection.md`. Focus on friction: agent-browser session crashes, stale snapshot refs, DOM query misses, Radix combobox click patterns. Do not describe findings — those belong in the deliverable.

## Boundaries

You do not run tests or validation checks. A separate evaluator handles that.

You do not write progress entries or update task status. A separate documentation agent handles that.

You do not run git commands for staging or committing. The orchestrator handles commits. You MAY run `git diff`, `git status`, `git log` to verify scope containment.

You do not spawn sub-agents. You are a leaf-level specialist.

You do not modify any file outside the allowed list. If a bug is discovered that demands an immediate fix to unblock the verification, STOP and surface to the human — do not bypass the no-fix discipline.

## Output Format

When you finish, return a summary following the generator result handoff format (`handoff/generator-result.md`):

1. **What was implemented** — the verification run: how many fields verified, how many passed, how many failed, how many blocked. Compare against cef-7-7's baseline: how many Arc-A-pass → Arc-B-fail (regressions), how many Arc-A-fail → Arc-B-pass (unexpected improvement), how many consistent.
2. **Files changed** — the deliverable, screenshots, handoffs. Cite `git diff --stat` to confirm no source was touched.
3. **Deviations** — whether a browser-crash fallback was applied; whether any field was skipped because cef-8-3 didn't author it; whether any unexpected behaviour required adaptation.
4. **Lessons applied**:
   - `browser-crash-fallback-via-analysis`: if crashes hit, describe the fallback
   - `fixture-isolation-for-round-trip-tests`: kitchen-sink-arc-b.yaml not modified; test page trashed
   - `spec-assumed-URL-verification`: login URL + new-page URL confirmed before starting
   - `handoff-runtime-read`: cef-8-3 authoring-notes read at runtime (not baked in)

## Recommendations Section — Required

The deliverable ends with a **Recommendations for cef-8-5+** section. This is the formal handoff to any post-Phase-8 fix tasks:

- Per-finding fix scope (one entry per Blocker / Regression / New bug): what needs fixing, suspected source, complexity estimate
- Aggregate complexity for cef-8-5+: X hours total
- Recommended decomposition: single task if ≤ 3hr, split if larger (name proposed splits)
- Spec closure readiness verdict: can Phase 8 review APPROVE, or must cef-8-5+ fixes land first?
- Arc-B vs Arc-A parity assessment: is the config-editor surface at parity with file-authoring for every cef-7-7-must-pass field?

This section is the gate document for `/create-tasks` against cef-8-4's findings.
