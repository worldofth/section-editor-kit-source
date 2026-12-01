# Human Decision Result — ds-1-review (Phase 1)

Recorded from the main-thread decision gate on 2026-09-11.

## Decision 1 — Code Findings

**Verdict: REQUEST_CHANGES — fix all** (every severity, including all Low findings)

Scope: L1, L2, L3 — all three Low findings are to be remediated.
- **L1** — add the `i18n` collection to `docs-site/src/content.config.ts` to silence the recurring benign build warning.
- **L2** — correct the "Confirmed" → "Refined" narrative slip for A5 in `progress/session-002.md` (and the ds-1-2 documentation handoff if it carries the same wording).
- **L3** — sitemap `site` unset. Note: `site` cannot be set to a real production URL until the custom domain is bound (deferred to ~Phase 9). Apply what is applicable now and carry forward the requirement that domain-binding also sets `astro.config` `site`; if no meaningful code change is possible this phase, record that explicitly rather than fabricating a URL.

Routing: **review-fix runs** (code remediation).

## Decision 2 — Lessons

**Verdict: Approve all**
1. New lesson (`platform`, weight 3) — verify framework specifics against installed source / registry, not prose docs (and not model memory). **Approve.**
2. New lesson (`architecture`, weight 2) — isolated sub-package is the structural answer when a dependency's peer range excludes the root's pinned version; no align-to-root fallback. **Approve.**
3. Catalogue note — Netlify: prefer a root-level `netlify.toml` whose `base` self-configures the base dir; `publish` is base-relative (`dist`, never `<base>/dist`). **Approve.**

Routing: review-fix applies the lesson-index edits inline.

## Decision 3 — Template Catalogue

**Verdict: Approve all**
1. Rec 1 (medium) — add a "verifying framework specifics" subsection to `templates/generator/general.md`. **Approve.**
2. Rec 2 (low) — reconcile the `coding/general.md` vs `generator/general.md` naming drift; add a non-React scaffold/config/CSS/deploy usage note. **Approve.**

Routing: review-fix applies the template-catalogue edits inline.

## Overall routing

- Decision 1 REQUEST_CHANGES → review-fix step runs (code remediation for L1–L3).
- Decision 2 + Decision 3 approvals → review-fix also applies the lesson-index and template-catalogue edits inline.
- Not a BLOCK → documentation step will mark ds-1-review `passed` after review-fix completes.
