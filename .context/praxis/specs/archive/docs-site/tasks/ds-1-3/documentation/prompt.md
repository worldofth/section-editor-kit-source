# Documentation — ds-1-3: Netlify deploy pipeline

You are the documentation step. Follow `.context/praxis/templates/documentation/standard.md` in full. This prompt supplies task-specific context.

Spec path: `.context/praxis/specs/docs-site`. Task id: `ds-1-3`. Task title: "Netlify deploy pipeline (netlify.toml, base dir, build command, placeholder subdomain; custom domain deferred)". Complexity: 1hr.

Do NOT run `git add`/`git commit`/`git push` or any state-changing git command — the orchestrator owns the commit. Read-only git (`git status`, `git diff`) is encouraged. Do not modify source code or run validation gates.

Follow the standard template's Steps 1–6: write the progress session `.md` first (then register it in `progress/index.yaml`), update this task's status/`failure_count`/`last_failure_reason` in `tasks/index.yaml`, update the top-level `current_phase` and `next_task`, evaluate diagrams, craft the commit message, and write the process reflection.

Task-specific handling notes:

1. **Assumption Validation Log audit (Step 3a).** `spec.md` carries an Assumption Validation Log (confirm: `rg -n 'Assumption Validation Log' .context/praxis/specs/docs-site/spec.md`). This task authors the Netlify topology but does NOT run a live deploy (the deploy is a documented dry-run unless the Netlify site is connected). A3 ("relative import of `tokens.generated.css` resolves in the Netlify build context") is therefore **not** closed by this task on config-authoring alone — the load-bearing evidence is an actual Netlify build with the whole repo checked out. Record in your "Assumption Log audit" notes that ds-1-3 advances A3 to a documented-but-unverified state (config expresses the whole-repo-checkout + base-dir topology that A3 depends on) and leave its `Current Status` as-is (or `Refined` with an explicit "pending live Netlify build" note) rather than `Confirmed`. Do not overclaim. After any narrated row edit, run `git diff -- .context/praxis/specs/docs-site/spec.md` to confirm it landed.

2. **Deferred custom domain.** Record in the session that the custom-domain binding is deferred (domain not purchased) and the deploy targets a placeholder Netlify subdomain — this is a planned scope boundary, not an omission.

3. **Diagrams (Step 4).** This task's `diagrams` array is empty — skip the diagram-evaluation step.

Commit type: `chore` (deploy/build config; no production runtime behaviour). Format: `[ds-1-3]: chore - Add Netlify deploy config for docs-site`. First line under 72 chars. Leave the `Co-Authored-By` line as the literal placeholder `{orchestrator will substitute}`.

Return your results using `.context/praxis/templates/handoff/documentation-result.md`.
