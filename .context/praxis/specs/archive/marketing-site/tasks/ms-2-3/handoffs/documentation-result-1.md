---
session_file: .context/praxis/specs/marketing-site/progress/session-009.md
session_number: 9
commit_message: |
  [ms-2-3]: feat - Lift + harden SiteHeader (mobile nav a11y + server-rendered active-route)

  Re-derived SiteHeader.astro from playground source into marketing-site, minus the
  vertical-rhythm block (already in global.css from ms-2-2). Applied three hardenings:
  (1) server-rendered active-route via isCurrentRoute() helper in frontmatter, marking
  nav links with aria-current="page" on matching routes (exact match on "/" to avoid
  prefix spurious matches). (2) Mobile nav keyboard operability: removed tabindex="-1"
  aria-hidden="true" from checkbox toggle, added aria-label, and wired focus-visible
  outlines (toggle via group-has-[], links via native :focus-visible). (3) Reduced-motion
  unmask: disclosure sheet transition duration collapses to 1ms under prefers-reduced-motion
  via Tailwind's native motion-reduce: variant (no determinism.css override needed).

  Browser-verified: mobile nav opens/closes via keyboard Space, no pointer required; active
  route shows zero matches on "/", exactly one "How it works" match on "/how-it-works";
  reduced-motion gates transition to imperceptible speed. Brand conformance sweep fixed
  three voice-gate candidates (easy→"reads faintly against", component path reference
  reworded). All 38 tests pass (up from 37 pre-existing).

  Co-Authored-By: {orchestrator will substitute} <noreply@anthropic.com>

task_status_intent_received:
  status: passed
  failure_count: 0
  reason: ""

task_status_change:
  from: pending
  to: passed

phase_completed: null

deviations_recorded: []

diagram_updates: null

audit_summary: null

assumption_log_audit: |
  Spec: marketing-site (`spec.md` Assumption Validation Log, rows A1–A6)
  
  No rows close in ms-2-3. Task hardens SiteHeader.astro with three accessibility and
  motion deliverables (server-rendered active-route, mobile-nav keyboard operability,
  reduced-motion unmask) but exercises none of the six spec-level assumptions.
  
  Rows considered: A1 (Sage pre-built rendering) — out of scope; A2 (Fonts API) —
  already Confirmed in Phase 1 (ms-1-3); A3 (banned-word gate) — remains Pending pending
  Phase 3+ content volume and Phase 4 editorial pass; A4 (token internalization) — remains
  Pending pending drift detection in later phases; A5 (cookieless PostHog) — deferred to
  follow-up spec (out of scope); A6 (kit non-functional until wp.org live) — already
  Confirmed at spec authoring (maker decision, no code-level validation).
  
  Disposition: No row updates warranted. All rows retain their current status without
  change.
