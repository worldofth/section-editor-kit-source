# Forward-reference reconcile needs edit scope

**What we learned**: When a multi-task authoring phase lets early chapters forward-reference later ones ("(written by a later task)", "(later)", "this chapter does not describe it"), the forward references go stale the moment the later chapters land. The task that closes the set must have edit scope over the earlier files, or the phase must route one reconcile, built from a fresh `rg` enumeration over every chapter, to its review. Otherwise each later task can only see the stale text it happens to read, cannot fix it inside its edit boundary, and routes a partial list, so stale "written later" text ships.

**Origin story**: go-live Phase 5 (the `operations/` handbook), codified at phase-5-review (Section 2 Suggested Action 4, finding L1). gl-5-1 and gl-5-2 wrote chapters that pointed forward to the SVN, site-deploys, data-retention and launch chapters as "(written by a later task)". gl-5-2a and gl-5-3 each found stale parentheticals in predecessor chapters once their own chapters existed, but their edit boundaries allowed only their new chapters (and the README row), so each routed the sites to the phase review as a coordination note (`.context/praxis/specs/go-live/progress/session-028.md:115`, one site; `session-029.md:165`, nine sites). The review's own sweep found 11 stale sites across four chapters: gl-5-3's list, copied from its generator's inventory, missed 3 (`accounts.md:52`, `:403`, `:466`) and named 2 that were not stale. Every chapter existed by then, so the fix was a review-fix wording pass that no single task had been allowed to make.

**When it applies**:
- A phase splits one document set (handbook chapters, docs pages, a spec's sections) across several sequential tasks, and early files mention files a later task writes.
- Task creation for the last task of such a set: give it edit scope over the earlier files for forward-reference wording only, or add an explicit reconcile item to the phase review's prompt.
- The reconcile itself: enumerate the forward-reference phrases across every file in the set (`rg -n 'later task|\(later\)|written by a later|does not describe'`), not the list a predecessor handoff routed, and reword each hit to cite the file and block that now exists (see `enumerate-then-reconcile-for-completeness-contracts`, class-of-steps rule).
- Generators that write a forward reference: record each site in the handoff so the closing reconcile has a floor to check against (`templates/generator/markdown-content-authoring.md` § Runbook-chapter self-checks, item d).

**Counter-examples**:
- A forward reference to work outside the phase (a later spec phase, a planned script): it stays true until that work lands, so it stays, and is better carried by a banner plus a coordination note to the owning task.
- A set written by a single task: the task closes its own forward references before handoff; no cross-task scope question arises.

**Validation**: One phase, two independent task-level occurrences (gl-5-2a and gl-5-3 each hit the boundary and routed), plus the review-level reconcile that found 11 sites against the routed lists (phase-5-review L1). Weight 2, category process. Related codification: `templates/generator/markdown-content-authoring.md` § Runbook-chapter self-checks item (d) (phase-5-review Section 3 Rec 2).
