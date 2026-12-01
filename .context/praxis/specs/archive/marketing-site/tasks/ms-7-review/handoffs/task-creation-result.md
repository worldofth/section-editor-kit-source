# Task Creation Result — ms-7-review

## Task overview

ms-7-review is the single-phase review closing Phase 7 (instrumentation + deploy-readiness) of the `marketing-site` spec. It reviews ms-7-1 (config-gated cookieless PostHog hooks) and ms-7-2 (sitemap + OG images + robots endpoint + netlify.toml) against the phase's acceptance criteria: analytics present and inert without a key, deploy artefacts present, and no live account wiring. It is also the phase boundary that, on pass, advances the spec to Phase 8 — and it sits immediately before the "Before Phase 8 (extraction is irreversible)" review trigger, so getting Phase 7 genuinely green (build stays green, site stays self-contained) matters for the irreversible extraction that follows.

## Template catalogue patterns referenced

Standard review-pipeline composition, mirroring ms-1-review through ms-6-review. `review/prompt.md` adapts `templates/review/phase-review.md` as a spine-preserving overlay: it defers the three-section spine (Section 1 Code Findings, Section 2 Lesson Recommendations, Section 3 Template Catalogue Recommendations) and the full output-format scaffold to the base template via the "adapts {template}" reference, and layers Phase-7 focus areas plus a single appendix (Instrumentation & Deploy-Readiness Audit) placed after Section 3 and before the Recommendation — the canonical appendix pattern Phase 4's review established and Phases 5/6 reused. `review/human-decision.md` adapts the three-gate human-decision template; `review/review-fix.md` adapts the review-fix template with the human-decision-scope-honouring clause that compensates for the known template/pipeline drift; `documentation/prompt.md` uses `documentation/review.md`.

A single appendix (not two) because Phase 7's acceptance surface is one cluster — inert analytics plus deploy artefacts present. The appendix carries the MET/UNMET verdict the human-decision gate reads.

## Validations rationale

Empty (`[]`), per the review-task convention: a review produces a report and routes a human decision; it runs no code gates of its own. The review prompt directs the reviewer to independently re-run the verifications the two tasks' evaluators ran (the inert-without-key and cookieless-with-test-key browser checks, the `dist/sitemap-*.xml` grep for the `/article` exclusion, the OG-PNG dimension checks, the robots-host-derivation check) rather than trusting their handoff tables — but these are review activities, not task `validations`.

## Prompt design choices

The review prompt is optimised to keep the three-section spine dominant while giving the reviewer a sharp Phase-7 checklist. The focus areas name the specific failure modes that matter for this phase and that a handoff table can hide: a module that loads PostHog then declines to send (not truly inert), a bare non-`PUBLIC_` client env read (silently permanently inert), a cookie set despite the cookieless notice, a placeholder-literal outbound match (breaks on domain swap), a sitemap that advertises `/article` or silently emits nothing, a build-time OG generator smuggled in against the plan, and a hardcoded domain breaking the single-swap-point principle. Each is routed either to a Section 1 finding or to the appendix, never as a peer of the three sections. The A5 honesty check is explicit: A5 stays Pending (code-side reconciled), and a flip to Confirmed is itself a finding. The two sanctioned deviations (OG SVG+sharp one-shot; robots endpoint) and the A5 disposition are routed to the human-decision gate as sign-off points rather than code findings, with the OG cards flagged as the one visual-quality latitude point where the human may call a redo.

Context staging is declined (empty `context[]`): the reviewer loads the two tasks' handoffs, manifests, progress sessions, the spec, the plan, and the base templates per the base template's Context Loading Procedure.

## Concerns and risks

The main risk is that the OG-image visual quality is subjective and no automated gate covers it — the appendix checks dimensions and meta-wiring, not aesthetics, so the human-decision gate is the only place a below-bar card gets caught; the prompt flags this explicitly so the human knows to actually look. A second consideration is that the browser re-verifications (inert-without-key, cookieless-with-test-key) depend on a reachable preview and a throwaway test key; if the reviewer cannot run the browser leg, it should record a grounded fallback (reading the module to confirm the guard short-circuits before load, and confirming the cookieless options in the init config statically) rather than a bare "assuming pass", consistent with how Phase 6 handled an unavailable docker. No predecessor gaps: both reviewed tasks precede this one in the phase, and the base review/human-decision/review-fix/documentation-review templates all exist.
