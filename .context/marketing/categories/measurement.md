# Measurement

## Character

Measurement is the sixth and last of the marketing framework's six ordered categories and maps SOSTAC's C(ontrol) stage. It sits after the three-way Tactics split — reading tagged activity, content, and campaign data from Channel Plans, Content System, and Campaigns — and closes the cycle rather than handing forward to a seventh category: its two frameworks set up the measurement infrastructure and the reporting rhythm that the living-document review routes (monthly and quarterly) run against throughout the cycle. What Measurement hands forward is temporal rather than categorical: the quarterly review's explicit double-down / adjust / stop decisions become the next cycle's pre-seeded situation input, closing the loop back to Situation & Objectives (Category 1) rather than to a next category within the same cycle.

Measurement's first framework, `measurement-setup`, reads `kpis.yaml` — the KPI workshop's output from Category 1 — to structure what gets reported; it references the stable ids and RACE-stage tags Category 1 already fixed and never redefines one. Reporting itself is organised against the same four-stage RACE vocabulary Strategy (Category 2) establishes: reach, act, convert, engage.

This category is also where SOSTAC's homeless Action stage resolves in practice, alongside its introduction in Situation & Objectives: the rolling 90-day operational focus a dedicated Action stage would otherwise carry lives in quarterly themes and monthly calendar entries, not in a workshop of its own, and Measurement's cadence config (`cycle.yaml`'s `cadences` block, with grace days per cadence) is the machinery that tracks whether those themes and entries are landing on schedule — overdue detection at review time, not a daemon watching the calendar continuously.

## Default ordering

Measurement-infrastructure setup runs first, since it has to exist before any review has data to read against it; the reporting-rhythm framework follows, defining how the monthly and quarterly review routes actually consume that infrastructure once workshop sessions and living documents have accumulated enough history to report on. This is a default, not a prescription — the user's preference overrides it.
