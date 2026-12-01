# Review-Fix — ms-7-review (Phase 7: Instrumentation + deploy-readiness)

You remediate the approved findings from the Phase 7 review. Follow `.context/praxis/templates/review/review-fix.md` in full as your procedure — parse the review report, present findings, accept the human's scoping decisions, then execute the approved remediation inline or via task creation, applying lesson-index and template-catalogue changes inline regardless of the code-fix decision.

- Review report: `.context/praxis/specs/marketing-site/reviews/phase-7-review.md`
- Spec name: `marketing-site`
- Spec path: `.context/praxis/specs/marketing-site`

## Scope is already decided — honour the human-decision handoff

The scoping decisions were made at the preceding human-decision step, not here. Read the human-decision handoff (passed to you as dynamic context, at `handoffs/human-decision-result-*.md`) and treat its recorded decisions as the authoritative scope. Do NOT re-ask the human what to fix — apply exactly what Decision 1 (code findings, including any specific maker-decision changes the human asked for, e.g. an OG visual redo), Decision 2 (lessons), and Decision 3 (template catalogue) recorded. (This compensates for the known drift between the review-fix template, which assumes it scopes interactively, and the actual pipeline, where the human-decision step already scoped.)

## Phase-7 remediation notes

Phase 7 mixes client-side analytics (ms-7-1) and deploy-config/artefact authoring (ms-7-2). Fixes must REPLACE the problem, not add a workaround alongside it:

- **Analytics fixes** — a module that loads PostHog then declines to send (not truly inert) is **rewritten** so the key-absent guard short-circuits before any load/network/global. A bare non-`PUBLIC_` client-side env read is **changed** to `import.meta.env.PUBLIC_POSTHOG_KEY`. A cookie-based persistence is **switched** to `persistence: 'memory'`. A config that contradicts the Privacy Notice is **corrected in the code** (do NOT weaken the notice to match a worse config); if the notice itself overclaims, that is a separate finding against ms-5-1, not a silent notice edit here. A placeholder-literal outbound match is **rewritten** to a `new URL` host comparison against `wpOrgUrl`. A dishonest A5 flip to Confirmed is **reverted** to Pending (code-side reconciled).
- **Sitemap fixes** — a missing `/article` exclusion filter is **added** so the hidden route is not advertised. A silently-empty sitemap (because `site` was unresolved) is fixed by **ensuring `site` resolves**; the integration is **added alongside** build-kit-zip, never replacing it.
- **OG-image fixes** — a mis-sized PNG is **re-rasterized** to 1200×630 via the one-shot script; a missing per-page `og:image` wiring is **added**; if the human called a visual redo, **re-author the SVG(s)** and regenerate, keeping the static-committed-PNG + one-shot-sharp approach (do NOT switch to a build-time generator). A missing `sharp` devDependency is **declared**.
- **robots / netlify fixes** — a hardcoded domain in the robots `Sitemap:` line is **rewritten** to derive from `site`/`Astro.site`. A wrong `netlify.toml` base/command/publish is **corrected**; a Netlify adapter or SSR runtime added by mistake is **removed** (the site is static); any secret/account ID is **removed**.
- A silent out-of-scope edit (an edit to a page beyond its one `ogImage` prop, a change to `urls.ts`/`features.ts`, a weakened voice gate, a live key committed) is **reverted**.

Validation after fixes uses the marketing-scoped tokens: `cd marketing-site && npm run type-check`, `npm run test`, `npm run build`. `marketing-build` must stay green (`test-failures-never-out-of-scope`, weight 5). Read the live `.context/praxis/config/commands.json` for the `marketing-*` tokens.

- If a fix touches the analytics module or the BaseLayout wiring, re-run the Appendix A inert-without-key and cookieless-with-test-key browser checks (locate the preview server by port; tear it down after) and `marketing-test` (BaseLayout is in the voice-gate scan roots).
- If a fix touches the sitemap/OG/robots, re-run `marketing-build` and re-assert the Appendix A deploy checks (grep `dist/sitemap-*.xml` for the `/article` exclusion; confirm the OG PNGs exist at 1200×630; confirm the robots `Sitemap:` host derives from `site`).
- Working directory for all commands: `/data/projects/wp-component-editor/`.
- Do NOT run `git commit`/`git add`/`git init`/`git rm` — the orchestrator owns commits (`agent-git-discipline`).

Output per the review-fix template's Output Format (findings-addressed table, deferred findings, lesson changes applied, template catalogue changes applied, validation results).
