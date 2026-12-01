# Decision 1 (psl-2-7, F1)

Escalated by `generator-result-1.md` (first line `decision: needed`), section "Decision needed (F1), for the maker".

Maker's answer, verbatim (2026-11-25):

> ah great so it's wordpress being bad, lets go with the recommendation then

Resolved option: **(a) Accept it as a Pass V artefact.** No code change. Record the `InvalidPrefixPassed` "sekeditor/theme" item (Pass V and V_repo only; stock passes A and A_repo clean) in A3's limit 2 and add a harness note, so later readers of `build/pcp-report.json` expect it. Cause: Plugin Check 2.1.0's `Prefix_Scanner` splits candidate prefixes on `_` only, never `/`, so `sekeditor/theme_directory` and `sekeditor/theme_uri` yield the candidate `sekeditor/theme`. The D5 `sekeditor/*` hook convention stands. The work stays inside psl-2-7 (no rule (e) follow-up).
