# Task Creation Result — ms-6-2

## Task overview

- **ID / title**: ms-6-2 — Author kit READMEs (choice + install + manual wp.org prerequisite + demo-importer pointer) + wire Download CTA
- **Phase**: 6 (Starter-kit ZIP subsystem)
- **What it accomplishes**: Authors the full top-level kit README (over ms-6-1's placeholder) and wires the site's two "Download the starter kit" buttons to the emitted ZIP — completing the primary-conversion path (visitor → starter-kit download) and closing the phase's content layer.

## Template catalogue patterns referenced

- **Base**: `templates/base/standard-pipeline.yaml`.
- **Generator**: `templates/generator/general.md` via the named `self-contained-astro-subpackage` sub-profile, content-authoring shape (the same shape ms-4-1 and ms-5-1 used): empty `context[]` + annotated runtime-read list + a per-item content checklist as the documented deliverable + an enumerate-then-reconcile banned-word sweep.
- **Evaluator**: `templates/evaluator/prompt.md`, adapted to a README-authoring + CTA-wiring shape (independent README re-enumeration since the gate does not reach the README; two-pass §5 content audit; browser CTA verification). Isolated Sub-Package mechanical profile.
- **Documentation**: `templates/documentation/deviation.md` (README authoring + optional `download`-attr / config-export choices carry latitude).

## Validations rationale

`[marketing-test, marketing-build, browser]` — expanded from the create-tasks index default `[test, browser]` to the marketing-scoped tokens (confirmed in `config/commands.json`) and added `marketing-build`.

- `marketing-test` guards the two gated component edits (`StarterKitHero.astro`, `ConvertBand.astro` are in the gate's scan roots). It does NOT cover the README (the gate does not scan `kit/`).
- `marketing-build` regenerates the ZIP (re-injecting the now-authored README) and confirms the site builds with the wired CTA.
- `browser` confirms the Download CTA resolves — both anchors carry the ZIP `href` and the built `dist/downloads/` ZIP exists.

## Prompt design choices

- The cross-task contract with ms-6-1 is explicit: the generator runtime-reads ms-6-1's handoff to confirm the placeholder README path and the emitted ZIP filename before authoring (`handoff-runtime-read`).
- README voice conformance is a **manual** enumerate-then-reconcile sweep, because the automated gate cannot reach `kit/`. This is stated plainly in the prompt and the evaluator re-runs it — so "the gate is green" is never mistaken for "the README is conformant."
- The wp.org URL is handled as a manual swap point (static Markdown can't import `urls.ts`); the prompt requires reusing the exact `wpOrgUrl` placeholder literal for a single consistent swap target, recorded as a coordination note.
- The CTA path is treated as a first-party same-origin relative path (outside the external-URL zero-sweep), inlinable like ms-5-1's `mailto:`, with a config-export / `download`-attr as an optional recorded deviation.
- The demo-importer pointer must be described from the actual `DemoImporter.php` file, not invented — both the generator and evaluator spot-check it.

## Context files

Empty `context[]` by design (Mode-B runtime-read list). No static snapshots staged — research §5, the brand voice system, the theme sources, the `DemoImporter.php` plugin file, and ms-6-1's handoff are canonical live sources read at runtime.

## Predecessor deviations

ms-6-1 is the immediate predecessor (authored in this same phase; it runs first under work-next). Its load-bearing outputs for this task: the placeholder `marketing-site/kit/README.md`, the emitted `marketing-site/public/downloads/starterkit-kit.zip`, and the re-inject-on-build behaviour. The prompt directs a runtime read of ms-6-1's generator-result handoff rather than hardcoding those paths, so any filename/path choice ms-6-1 actually made is honoured. ms-3-3's documented `#` exemptions on the two Download buttons are the state this task resolves.

## Concerns and risks

- **README not auto-gated.** The single biggest footgun is treating `marketing-test` green as README conformance. The prompt and evaluator both counter this with an explicit manual sweep, but it remains the phase's thinnest automated coverage — the ms-6-review appendix re-checks it as the last gate.
- **Execution order.** ms-6-2 depends on ms-6-1; under work-next ms-6-1 runs first, so the placeholder README and the ZIP path will exist when ms-6-2 runs. If ms-6-1 deviated on the ZIP filename or README path, the runtime-read of its handoff catches it.
- **Lesson addition.** `enumerate-then-reconcile-for-completeness-contracts` was added to ms-6-2's `lessons` array (the create-plan Lesson Suggestions named Phase-6 lessons only for ms-6-1). This is an authoring judgement — flagged here for the phase review to ratify or drop.
