## Session 26 - 2026-09-15T00:00:00Z

### Task: ds-9.5-2 - Getting-started scope hygiene
**Status**: passed
**Complexity**: 2hr

### What was done

The generator removed reference-repository dev-harness leakage from the two getting-started pages (`install.mdx` and `your-first-section.mdx`), leaving both pages describing adopter-standard WordPress instead of the internal Bedrock + Docker + `Makefile` development environment.

In `install.mdx`, the Prerequisites bullet was reframed from "WordPress on Bedrock with PHP 8.2+" to plainly "WordPress on PHP 8.2+". The plugin-build bullet dropped the "rebuild from source, see the repository README.md" clause while keeping the true adopter-relevant fact — editor assets ship pre-compiled in `dist/`, there is nothing to build. The entire "Local development with Docker" section (heading, `make up` / `make isAccessible` / `make permalinks SITE=free` code block, and the SITE= caution) was removed and replaced with a single plain cross-link sentence: "Continue to [Your first section](/getting-started/your-first-section/)."

In `your-first-section.mdx`, the `make up` / `make isAccessible` / `make permalinks SITE=free` code block and its `:::caution` about needing `SITE=free` were replaced with a generic prerequisite bullet stating the site must be reachable with pretty permalinks enabled via WordPress Settings → Permalinks (any non-plain structure), which is what the editor and its REST calls actually require. The two Bedrock-layout example paths (`site/web/app/themes/starterkit-classic/...`) were fixed to the adopter-standard `wp-content/themes/starterkit-classic/...` layout, in both the section-config code comment (line 42 of install.mdx) and the post-type-config code comment (line 114 of your-first-section.mdx).

All other content — the two-paths framing, the starter-kit and plugin-only walkthroughs, the `.sek.yml` example, the config/template/registration walkthrough, the `$sekAttr`/`sek_text()` render contract prose, the `_sek_data` explanation, and all cross-links — was left untouched.

Evaluator confirmed the changes via residue sweep (four zero-match sweeps for Docker, make/SITE=, Bedrock, and README references), path-rewrite reconciliation (both Bedrock paths fixed verbatim), and qualitative read of the reframed prerequisite prose. Docs build completed green (`npm run build` exit 0, 33 pages built).

### Files Changed

- `/data/projects/wp-component-editor/docs-site/src/content/docs/getting-started/install.mdx` — dropped Bedrock framing from Prerequisites, dropped README-rebuild clause from the plugin-build bullet, removed the entire "Local development with Docker" section and replaced its closing sentence with a plain cross-link to Your first section.
- `/data/projects/wp-component-editor/docs-site/src/content/docs/getting-started/your-first-section.mdx` — replaced the `make`/`SITE=` prerequisite block + caution with a generic "pretty permalinks enabled via Settings → Permalinks" prerequisite bullet; fixed two Bedrock-layout example-path code comments to the adopter-standard `wp-content/themes/...` layout.

### Validations

- Type-check: not-applicable (MDX content only)
- Lint: not-applicable (MDX content only)
- Tests: not-applicable (MDX content only)
- Build: PASS (docs-site `npm run build` exit 0, 33 pages built)

### Assumption Validation Log audit

Checked the spec's AVL section against this task's scope. The log contains rows A1–A5, all of which are currently `Confirmed` or `Refined` from earlier phases. This task removes dev-harness framing and path rewrites but adds no new validation evidence — none of the assumptions change status. A4 (Getting-started reproduces against `starterkit-classic` with no hidden prerequisites) was already confirmed by ds-5-1's live walkthrough; this task cleans up the devops-specific distractions from the page prose without changing the prerequisite surface. No A-row closes this phase.

### Deviations

None. The generator implemented exactly per the prompt: both Bedrock-layout example-path fixes applied verbatim, the Docker section fully removed with the prescribed plain cross-link fallback sentence, the Bedrock/README clauses dropped without inventing new adopter content, and the `your-first-section.mdx` permalinks prerequisite reframed generically exactly as specified. The boundary (two named getting-started pages; `reference/sek-yml.mdx` read for context only, not edited) was maintained.

### Coordination Notes

None. This task's edits are confined to the two named getting-started pages; no sibling task's deliverable was touched, and no cross-task prerequisite was discovered during implementation.

### Lessons Applied

**spec-assumption-verification** (weight 3) — The generator applied the truthfulness pin directly by reading both pages live (Step 1 of the prompt) to verify that Docker/make/Bedrock framing was indeed reference-repo-specific leakage, then replaced it with the adopter-standard WordPress path (activate plugin, activate/opt-in theme under `wp-content/themes/`, enable pretty permalinks via Settings → Permalinks) rather than inventing new adopter steps. No unverified assumption about an adopter's environment was baked in beyond plain WordPress.

**test-failures-never-out-of-scope** (weight 5) — The generator ran the full `docs-site` build after edits rather than assuming MDX correctness; build came back green (33 pages, no errors) before the generator handoff was written. The evaluator repeated the build validation, confirming both that the change produced no new errors and that the pre-existing warnings (content entry 404, sitemap integration config) remain and are unrelated to this task's edits.

### Next action

- Orchestrator: commit with message `[ds-9.5-2]: docs - Remove dev-harness framing from getting-started pages and fix example paths`
- Workflow: Proceed to ds-9.5-3 (Blade/PHP synced code tabs, depends on ds-9.5-2)
