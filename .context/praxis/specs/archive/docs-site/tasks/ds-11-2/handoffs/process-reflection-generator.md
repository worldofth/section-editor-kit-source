agent_step: generator
predecessor_reads:
  - task_id: "ds-10-review"
    handoff: "handoffs/review-fix-result-1.md"
    notes: "Load-bearing for the M1 UsageIndexer __kind-agnostic-walk fix citation — read in full to ground the 'real targets, not an empty placeholder' claim in the actual root-cause/fix text rather than the task prompt's summary of it."
  - task_id: "ds-10-review"
    handoff: "handoffs/review-result-1.md"
    notes: "Read alongside review-fix-result-1.md for the reviewer's framing of M1 (not load-bearing beyond confirming the fix's scope/severity)."
tool_friction:
  - pattern: "Registered the throwaway section config against the wrong (inactive) theme"
    detail: "The task prompt cites site/web/app/themes/sage/resources/views/blocks/mass-migration-test.blade.php as the reusable Blade template. I registered mass-migration-test.yaml + a main.yaml sections-list edit against that same sage theme, reloaded the editor's add-section picker, and it showed starterkit's actual section list (hero/feature-highlights/.../callout) instead — the new section never appeared. Ran `wp theme list` and found starterkit active, sage inactive. Reverted the sage-theme edits (confirmed git status clean) and re-seeded against starterkit, copying the sage Blade file's markup into a new file under starterkit (which had no mass-migration-test.blade.php of its own)."
    count: 1
  - pattern: "agent-browser get box returned a smaller-than-expected height on first read"
    detail: "get box '#sek-mass-migration-admin' returned height:296px, which looked too short by eye against a full-page screenshot showing the header + table spanning what looked like ~400px of vertical space. Cross-checked via getBoundingClientRect() through agent-browser eval (identical numbers) and by visually inspecting a full-page screenshot at the matching viewport size — the box was correct; the H1 heading and intro paragraph above #sek-mass-migration-admin are NOT part of that element, which only wraps from the 'Last indexed' badge down. No actual bug, just a self-check before trusting the crop coordinates."
    count: 1
clean_runs:
  - "Editor section-add + fill + Publish flow (snapshot -i → fill → click sequence) worked first try for both the wrong-theme and correct-theme attempts, no ref mis-clicks."
  - "wp-eval based _sek_data and usage-index reads/writes (per commands.json docker-db-query.fallback-1-wp-eval) worked cleanly for both the non-empty-preview proof and the post-apply proof, no TLS trap encountered since wp eval was used directly rather than wp db query."
  - "The viewport-screenshot + get-box + PIL-crop technique (per RECIPE.md's documented two-step recrop procedure) worked identically for all 3 shots with no adjustment needed between them."
  - "Manifest two-way reconcile via a standalone Python/yaml script (rather than manual grep/read) caught zero issues on the first run, confirming the new records were wired correctly before writing the handoff."
suggestions:
  - "For the 'wrong theme' friction: RECIPE.md's stack table already names starterkit as the premium theme, but the task prompt's Blade-file citation (site/web/.../sage/resources/views/blocks/mass-migration-test.blade.php) reads as an implicit 'this is where to add the config' pointer even though sage is inactive. A one-line addendum to RECIPE.md or the task-authoring template noting 'confirm the active theme via `wp theme list` before registering any throwaway section config — theme directory names in the repo do not indicate activation state' would prevent re-deriving this on a future premium-showcase seeding task."
