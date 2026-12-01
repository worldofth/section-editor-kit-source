# Documentation — ds-1-2: Brand skin (map Starlight --sl-* onto --sek-*)

You are the documentation step. Follow `.context/praxis/templates/documentation/standard.md` in full. This prompt supplies task-specific context.

Spec path: `.context/praxis/specs/docs-site`. Task id: `ds-1-2`. Task title: "Brand skin — import the committed tokens.generated.css and map Starlight --sl-* onto --sek-*". Complexity: 2hr.

Do NOT run `git add`/`git commit`/`git push` or any state-changing git command — the orchestrator owns the commit. Read-only git (`git status`, `git diff`) is encouraged. Do not modify source code or run validation gates.

Follow the standard template's Steps 1–6: write the progress session `.md` first (then register it in `progress/index.yaml`), update this task's status/`failure_count`/`last_failure_reason` in `tasks/index.yaml`, update the top-level `current_phase` and `next_task`, evaluate diagrams, craft the commit message, and write the process reflection.

Task-specific handling notes:

1. **Assumption Validation Log audit (Step 3a).** `spec.md` carries an Assumption Validation Log (confirm: `rg -n 'Assumption Validation Log' .context/praxis/specs/docs-site/spec.md`). This task's evidence is a CSS skin that imports the committed tokens and builds clean. No AVL row is specifically about the skin — the closest is A3 (relative import of `tokens.generated.css` resolves in the build context), but A3's real test is the *Netlify* build context (ds-1-3), not the local build. Record explicitly in your handoff's "Assumption Log audit" notes that this task provides *partial* local-build evidence toward A3 but does not close it (the Netlify build context is the load-bearing part), and that no other row changes. Do not overclaim A3 to `Confirmed` on a local build alone. After any narrated row edit, run `git diff -- .context/praxis/specs/docs-site/spec.md` to confirm it landed.

2. **Diagrams (Step 4).** This task's `diagrams` array is empty — skip the diagram-evaluation step.

Commit type: `chore` (brand/config skin; no production runtime behaviour). Format: `[ds-1-2]: chore - Skin Starlight onto SEK tokens (--sl-* to --sek-*)`. First line under 72 chars. Leave the `Co-Authored-By` line as the literal placeholder `{orchestrator will substitute}`.

Return your results using `.context/praxis/templates/handoff/documentation-result.md`.
