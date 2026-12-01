# Documentation — skt-3-3: Branch PreviewController::renderTemplate full-page path to WP-native load_template

You are the documentation step. The generator branched the full-page seam with genuine design latitude (the WP-native load mechanism and `_sek_data` threading in classic mode), and this phase is load-bearing preview surgery that may surface latent bugs — so use the deviation flow. Follow `.context/praxis/templates/documentation/deviation.md` in full. This prompt supplies task-specific context.

Spec path: `.context/praxis/specs/starterkit-themes`. Task id: `skt-3-3`. Task title: "Branch PreviewController::renderTemplate full-page path to WP-native load_template". Complexity: 4hr.

Do NOT run any state-changing git command — the orchestrator owns the commit. Read-only git is encouraged. Do not modify source or re-run gates.

Follow the deviation template's Steps 1–7. Task-specific handling:

1. **Record any deviation (Step 4 / Step 3b).** Read the generator handoff's Deviations section. If the generator followed the recommended `locate_template`/`load_template`-under-`ob_start` design, there is no design deviation. If it departed on the WP-native mechanism or the `_sek_data` threading (an open design point at task-creation time), record it `pre_approved: true`, `budget_counted: false` and add `skt-3-3` to `tasks_with_deviations` without incrementing the count. If the generator fixed a LATENT preview bug in scope (per the in-scope-override boundary — expected for this load-bearing phase), record it `pre_approved: true`, `budget_counted: false` (a bounded discovery-first fix, not a runtime scope surprise). A genuine unplanned scope expansion is `pre_approved: false`, `budget_counted: true` — increment the count. Judge from the handoff and evaluator results, do not assume.

2. **Lessons Applied (Step 1 equivalent in deviation template).** The task's `lessons` array is `[cross-source-schema-parity, premium-suite-default-test]`. Enumerate BOTH by id: the classic/Sage full-page parity points (and mirroring skt-3-2's idiom) for the first; both-suites-under-default-`make test` for the second. Set `lessons_applied: [cross-source-schema-parity, premium-suite-default-test]` in the progress-index entry.

3. **Coordination notes (Step 3d).** If the generator emitted a "Contract for Phase 6" note about the classic `page.php` obligations (emit `wp_footer()` before a literal `</body>` so the injectors anchor; render sections via the plugin render primitive reading the override), carry it forward as a greppable `COORDINATION-NOTE (open):` line naming skt-6-1 as the target, so the Phase 6 scaffold honours it. Close any skt-3-2 → skt-3-3 note this task consumed.

4. **Assumption Validation Log audit (Step 3a).** This task completes the *unit-tested* half of **A1** ("render-mode selected by a theme-registered filter without regressing the Sage path") — both preview seams now branch on `sek/render_mode` with Sage-path-unchanged tests green on both suites. Advance A1 accordingly, but do NOT flip it to `Confirmed`: A1's and A2's true validation is Phase 6 (the live classic-theme conformance crucible), as the spec's "How We'll Learn" states. Record A1 as strongly advanced / pending-Phase-6, and note the open question the spec flagged (classic full-page divergence across page/single/custom post types) if the generator surfaced evidence on it. After any narrated row edit, run `git diff -- .context/praxis/specs/starterkit-themes/spec.md` to confirm the edit landed.

5. **Diagrams (Step 4/5).** This task's `diagrams` array is `[preview/initial-load-sequence.md, preview/live-update-cycle.md]`. Read both. Full-page preview now branches Sage/classic at `renderTemplate` (WP-native `load_template` in classic mode) — assess whether the sequence diagrams depict the render path and need a `minor` branch note or an `outdated` flag. Direct `/mermaid-diagram update` only if mechanical and unambiguous; otherwise flag. When in doubt, flag for review.

Commit type: `feat` (full-page preview gains a classic-theme render path — a new capability), UNLESS the generator's primary deliverable turned out to be a latent-bug repair, in which case `fix` is correct (see the deviation template's commit-type selector). Judge from the handoff. First line under 72 chars. Leave `Co-Authored-By` as the literal `{orchestrator will substitute}` placeholder.

Return your results using `.context/praxis/templates/handoff/documentation-result.md`.
