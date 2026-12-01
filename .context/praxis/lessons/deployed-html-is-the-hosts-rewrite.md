# Deployed HTML is the host's rewrite

**What we learned**: A check on deployed HTML must be proven on the deployed page, not on local build output, because the host rewrites the HTML it serves. On Netlify, form tags are re-quoted and their attributes re-ordered, `data-netlify` is stripped, a `form-name` hidden input is injected, and a HUD script carrying `data-netlify-site-id` is added to production pages. A needle proven on `dist/` can fail on the live, working page, and a page-wide count can hit the host's own markup instead of the element under test.

**Origin story**: go-live gl-6-5, departure D1, codified at phase-6-review (Section 2 Suggested Action 3). The `site-deploys.md` Block G Pass checks for the marketing form were written from needles proven on the local `dist/` build (task-creation fact table row 70). Run against the live page, they exited 1 although the form worked: Netlify had re-quoted and re-ordered the form tag's attributes, stripped `data-netlify` and injected the `form-name` input. The page-wide `data-netlify` count also matched the HUD script's `data-netlify-site-id`, not the form. The block was corrected in the same session, and phase-6-review O9 re-traced the corrected checks against the live page.

**When it applies**:
- Any runbook block, test or crawl that greps or parses HTML served by a host that post-processes it (Netlify Forms, snippet injection, asset optimisation, CDN rewrites).
- Writing the needle: match attributes inside the element's own tag in either quote style and in any order, and do not match on attributes the host strips.
- Counting: scope the count to the element (the `<form …>` tag, a named `id`), never the whole page, so host-injected markup cannot satisfy or break it.
- Before a chapter records a check's expected output: run the check once against the live page and record what it printed.

**Counter-examples**:
- Checks on files the host serves byte-for-byte (`robots.txt`, a JSON feed, a static asset): local build output is a fair proxy, though a live fetch still costs little.
- Pre-deploy gates that judge the build itself (a lint, a bundle-size budget): they are meant to run on `dist/`; just do not reuse their needles for the deployed page.

**Validation**: One occurrence (go-live gl-6-5 D1; phase-6-review Section 2 and O9). Weight 2, category testing.
