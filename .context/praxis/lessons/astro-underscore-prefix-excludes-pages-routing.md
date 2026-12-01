# Astro excludes `_`-prefixed `src/pages/` segments from routing

**What we learned**: Astro silently drops any path segment beginning with an underscore under `src/pages/` from route generation — a file or directory like `src/pages/_scratch/foo.astro` builds **zero** routes and is served at no URL, with no error. This is Astro's private-page convention (`_`-prefixed pages/folders are treated as non-route helpers). Component directories under `src/components/` are unaffected — the underscore rule is a `src/pages/` routing convention, not a general file-naming rule.

**Origin story**: It bit ffr-2-2 (frontend-flow-restructure Phase 2) while building the throwaway page→section→element composition example. A `_`-prefixed pages segment intended to hold the temporary example produced no served route, so the agent-browser road-test could not open the page — the build succeeded but the URL 404'd, which reads as a broken build rather than an excluded route. Surfaced in the Phase 2 review (ffr-2-review) as a new lesson candidate.

**When it applies**:
- Authoring or scaffolding anything under `playground/src/pages/` in the Astro playground — throwaway examples, altitude folders, generated route trees.
- Diagnosing a page that builds cleanly (`astro build` succeeds) but 404s when opened at its expected clean URL.
- Phases 5/6/7 of frontend-flow-restructure, where the route-rework and `init` rescaffold touch `src/pages/` structure directly and will recur into this trap.

**Counter-examples**:
- `src/components/` (and other non-`src/pages/` trees): a `_`-prefixed component directory or file is fine — the underscore has no routing meaning there, so use it freely to mark private/helper components.
- When you *want* a helper page-fragment that is intentionally not routed, the `_` prefix is the correct tool — this is a feature, not only a footgun.

**Validation**: First surfaced at ffr-2-2 (frontend-flow-restructure Phase 2); flagged and approved as a lesson at ffr-2-review (2026-08-18) at weight 2 (expected to recur in Phases 5/6/7). The predicted recurrence held: the `_`-prefix guardrail was hand-encoded into the `design` (Phase 6), `wireframe` (Phase 5), and — via the `composition-model.md` reference — the `init` (Phase 7) surfaces, a second/third/fourth de-facto application within the same spec. **Weight 2 → 3 (established)** via the `frontend-flow-restructure` full-spec review (ffr-review-full) human-decision, 2026-08-19.
