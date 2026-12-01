# Prove a deletion on both sides of the cut-off

**What we learned**: A retention or purge job is proven live only by a known item older than the cut-off that the run deletes, plus a known newer item that the run keeps, on each listing the job reads. One side alone proves either that the job deletes everything or that it deletes nothing. Seed one item per listing early enough to be past the cut-off at run time, or record which side of which listing was not exercised and what that side rests on instead.

**Origin story**: go-live gl-8-2, codified at phase-8-review (Section 2 Suggested Action 2). The maker set `days=1` at task creation so the real purge would show both sides on the verified listing, and it did: the dry run listed 3 verified and 1 spam, 1 older than a day; the real run at 09:44 UTC deleted gl-6-5's 2026-11-18 submission and only that one, and the maker confirmed "test 2" (0.37 h old) and "test 3" (0.33 h old) still listed (`runbook-result-2.md:29`, `verify-result-2.md:29`). The spam listing showed only the keep side: its one item was the task's own agent-browser submission, 0.48 h old, younger than the cut-off, so nothing spam was deleted (`verify-result-2.md:31`). A8 and the privacy notice's "the 180-day deletion also applies" to spam-flagged submissions therefore rest on the purge script's unit test, not a live delete, and A8's Outcome cell says so.

**When it applies**:
- Any live run of a retention job, purge script, TTL, log rotation or cleanup cron that the spec or a published notice makes a promise about.
- Jobs that read more than one listing (verified and spam, active and archived, per-site stores): each listing needs its own two sides.
- Task creation: choose the cut-off and the seeding time together, so an item on each listing is old enough at run time; a run before any item is old enough is a wait (`blocked`), not a pass.
- Recording: when a side cannot be exercised, name the listing and the side in the AVL row or the record, and name what that side rests on (a unit test, a vendor document).

**Counter-examples**:
- A deletion that cannot be reversed and has no safe test item (production data with no seeded record): prove the selection with a dry run that lists counts on both sides, and leave the delete to the scheduled run.
- Unit tests of the selection logic: they prove both sides by construction; this lesson is about the live run against real listings.

**Validation**: One instance with both outcomes in one run (go-live gl-8-2: verified listing proven on both sides; spam listing keep side only, recorded honestly in A8); recorded at phase-8-review Section 2. Weight 2, category testing.
