# Evaluator Result: skt-4-4

# Mechanical Results
status:
  typecheck: not-applicable
  lint: not-applicable
  test: not-applicable
  build: not-applicable
  browser: not-applicable
  overall: failed

`validations` array confirmed empty (`[]`) at `.context/praxis/specs/starterkit-themes/tasks/index.yaml:303`; `lessons` array confirmed empty (`[]`) at line 309. Ran Phase S, Phase P, Phase Q per this task's markdown-only evaluator prompt. No Phase C/A (no lessons prescribed). Phase Po skipped — see below.

## Phase S — Structural Verification

`git status --porcelain=v1` output:

```
 M .context/praxis/specs/starterkit-themes/tasks/skt-4-4/handoffs/index.yaml
?? .context/praxis/specs/starterkit-themes/conventions/
?? .context/praxis/specs/starterkit-themes/tasks/skt-4-4/handoffs/generator-result-1.md
?? .context/praxis/specs/starterkit-themes/tasks/skt-4-4/handoffs/process-reflection-generator.md
```

Exactly one deliverable — `.context/praxis/specs/starterkit-themes/conventions/commented-template-convention.md` (inside the new `conventions/` directory) — plus task-folder bookkeeping (handoffs index, generator handoff, generator process reflection). No `.php`/`.blade.php`/theme/config file appears. Confirmed `site/web/app/themes/sage/resources/views/blocks/cta-1.blade.php` is untouched (not listed in `git status`, and its live contents were read and match the doc's "not edited by this task" claim). **Phase S: clean.**

## Phase P — Pattern-Parity (dual-engine example parity)

Both the Blade (`{{-- ... --}}`) and classic-PHP (`<?php /* ... */ ?>`) header-comment blocks in the "Worked example — Hero block, both engine idioms" section list the same 8 fields (`eyebrowIcon`, `eyebrow`, `headline`, `intro`, `backdropImage`, `primaryCta`, `sectionPadding`, `sectionId`) in the same order, with identical types and identical stored `_sek_data` shapes (e.g. `primaryCta` is `{label,type,url,page,pageTitle,anchor,target}` in both; `sectionPadding` is `[{breakpoint,start,end}]` in both). The blocks differ only in comment delimiter syntax and the markup's echo idiom (`{!! sek_text(...) !!}` vs `<?= sek_text(...) ?>`), exactly as the doc's own "Parity" callout (lines 124–129) states. **Phase P: clean, no field/shape drift between the two engine examples.**

## Phase Q — Qualitative Review

- **Prescriptiveness.** All three parts (config link / field+data-shape list / inline threading) are defined in order with the fixed reading-order rationale stated explicitly ("config link, then field/shape list, then threading... because that is the reading order a developer needs"). Sufficiently precise for a Phase 5/6 author to follow without guessing.
- **Terseness discipline.** Explicit "terse and accurate, not verbose" statement with a concrete good-vs-too-verbose contrast (lines 143–165), tied back to assumption A6. Clean.
- **cta-1 contrast is concrete.** The doc names what real `cta-1.blade.php` lacks and shows an illustrative 8-field header comment for it, correctly flagged as not applied to the file.
- **Data-shape accuracy — finding.** Spot-checking the doc's Hero worked example against `fieldwork-vocabulary.md` section 1 (lines 63–99) found a byte-for-byte match on all 8 fields, types, and shapes — clean. However, spot-checking the doc's `cta-1.blade.php` contrast block against the **live** `site/web/app/themes/sage/resources/views/blocks/cta-1.yaml` surfaced a real inaccuracy: the doc's illustrative comment (line 187) lists `description` as type `text`, but the live config declares it `type: textarea` (`cta-1.yaml:16-17`). `textarea` is a distinct, registered SEK field type (`site/web/app/plugins/section-editor-kit/configs/field-types/textarea.yaml` exists as its own type definition, and other block configs — `kitchen-sink.yaml`, `header-5.yaml`, `feature-layout-3.yaml` — use `type: textarea` as a field type distinct from `type: text`). Per the convention's own field-list contract, the middle column is exactly "the SEK field type" — mislabeling it in the one contrast example that IS checkable against real, already-existing source undercuts the doc's own "accuracy matters more than completeness of prose" claim.
- **Secondary observation — unverified helper reference (non-blocking).** The convention's inline-threading prose (part 3, lines 63–64) and the Hero worked example both cite a theme `icon()` helper for `eyebrowIcon` ("resolved through the theme's `icon()` helper, not printed as text"; "via icon()"). No `icon()` function exists anywhere under `site/web/app/themes/sage/` or elsewhere in the repo (`rg -n "function icon" site/` returns no hits), and the one existing icon-field precedent in `kitchen-sink.blade.php` (line 144-147, `ksIcon`) prints the raw string with no helper at all. The generator's handoff explicitly states it confirmed `sek_text`/`sek_image` signatures against source before use, but does not make the same claim for `icon()` — because no such helper exists to confirm. This is presented as established codebase convention when it is not; recording as an observation rather than a blocking finding since it sits in illustrative-only prose about a field the vocabulary doc itself already flags as "not literally drawn" / inferred, but it should be corrected in the next iteration alongside the `textarea` fix (e.g., soften to "an icon symbol name resolved through a helper the theme provides — not yet built" or point to how `ksIcon` is actually handled today).

## Phase Po — Skipped

Spec-internal convention doc authored AT this project (`.context/praxis/specs/starterkit-themes/conventions/commented-template-convention.md`) FOR this spec's Phase 5/6 template work — not a portable cross-project artefact. Per the task prompt's explicit instruction, task exempt from `three-layered-portability-discipline`.

# Qualitative Feedback

feedback:
  - issue: "cta-1 contrast block mislabels the `description` field's SEK type as `text`; the live `cta-1.yaml` declares it `type: textarea`."
    why: "The field+data-shape list's middle column is contractually 'the SEK field type' per the convention's own three-part definition. `textarea` is a real, separately-registered SEK field type (its own `configs/field-types/textarea.yaml`, used across `kitchen-sink.yaml`, `header-5.yaml`, `feature-layout-3.yaml`, and `cta-1.yaml` itself), not a synonym for `text`. This is the one worked example in the doc that is directly checkable against already-existing, real source — getting it wrong undercuts the doc's own 'accuracy matters more than completeness of prose' argument and teaches a Phase 5/6 author the wrong type label for the pattern they're most likely to copy verbatim (textarea/description fields recur across the showcase)."
    suggestion: "Change line 187 from `description             text       string                          -> supporting paragraph` to `description             textarea   string                          -> supporting paragraph`, matching `cta-1.yaml:16-17`."
    files: [".context/praxis/specs/starterkit-themes/conventions/commented-template-convention.md"]
  - issue: "Convention prose and the Hero worked example cite a theme `icon()` helper for the `eyebrowIcon` field that does not exist anywhere in the codebase."
    why: "`rg -n \"function icon\" site/` returns no hits, and the codebase's only existing icon-field render (`kitchen-sink.blade.php`'s `ksIcon`) just prints the raw string with no helper at all. Citing an unverified helper as an established pattern in both the general inline-threading definition (lines 63-64) and the worked example risks a Phase 5/6 author assuming the helper already exists and hunting for it, or copying a naming choice that was never validated the way `sek_text`/`sek_image` were (per the generator's own handoff, which confirms those two signatures against source but not `icon()`)."
    suggestion: "Either point to how `ksIcon` is actually rendered today (raw string, no helper) or explicitly flag `icon()` as a proposed/not-yet-built helper name for Phase 5 to confirm or replace, rather than presenting it as settled fact."
    files: [".context/praxis/specs/starterkit-themes/conventions/commented-template-convention.md"]

# Verdict
verdict: iterate
iteration: 1
