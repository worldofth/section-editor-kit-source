agent_step: generator
predecessor_reads:
  - task_id: "ffr-3-1"
    handoff: "spec.md Data Models (frontend-quality-floor-and-budgets line 111 + frontend-framework line 242)"
    notes: "Read the live 'six-source'/'eight-key' anchor blocks as the byte-consistent reconciliation target rather than trusting the prompt's paraphrased counts; these are the authoritative count sources ffr-3-1 locked."
  - task_id: "ffr-9-1"
    handoff: "progress/index.yaml session-026 entry"
    notes: "Confirmed the diagrams were reopened/updated by ffr-9-1 (session-026) so my Closure Disposition could cite them as done and I could confirm no diagram file belongs in my changeset."
  - task_id: "ffr-8-2"
    handoff: ".frameworks/frontend/routes/init/SKILL.md (live source)"
    notes: "Verified the shipped init-scaffolded altitude folders before rewriting the routes.md init phrase (spec-assumption-verification), closing the [ffr-8-2] coordination note."
tool_friction:
  - pattern: "Anchor line-number drift across four files"
    detail: "The prompt's cited line numbers (e.g. quality-floor 'Problem Statement ~line 20', framework 'lines 183/208') were approximate — the real hits sat in different sections (line 20 was actually 'What We Know', not Problem Statement). Resolved by running one broad diagnostic rg per file up front to map every stale token to its true section before any Edit, rather than editing at the cited line. Zero Edit failures resulted."
    count: 1
  - pattern: "Grep-reconciliation: distinguishing history-permitted hits from findings"
    detail: "Step 5 Check 1 returned 12 surviving raw-tailwind/vite hits after edits; each had to be read in context and classified (Epistemic Humility / AVL / Implementation-Phases / Architecture-note / Closure-quote / my-own-reconciliation-clause = permitted; named-subsection-current-assertion = finding). No re-edits were needed — all 12 were correctly permitted — but the classification pass was the load-bearing verification step, not the grep itself."
    count: 1
  - pattern: "Anti-grep false-positive from a prose reference to the pattern"
    detail: "The Check 2b underscored anti-grep (child_references|render_link) returned one hit — the AVL A4 row's own prose *describing* the anti-grep, with `child_references` inside backticks. Had to read the hit to confirm it was a documentation reference, not a real underscored key. Exit-code-0 on an anti-grep is not automatically a finding when the sole match is a description of the anti-grep itself."
    count: 1
clean_runs:
  - "All Edit calls landed first-try — each old_string was taken verbatim from a Read/grep of the live file, so no 'file not read' or 'string not unique' retries occurred across ~18 edits over four files."
  - "The single Write of the Closure Disposition (largest new content) and both handoff Writes succeeded first-try."
  - "git status --porcelain confirmed exactly the four intended surfaces with no stray files."
suggestions:
  - "For multi-file reconciliation prompts, state up front that cited line numbers are approximate and the first action should be one diagnostic rg per file to map tokens to sections — this is what prevented anchor-drift Edit failures and is worth codifying as the default opening move (composes with handoff-runtime-read)."
  - "When a prompt prescribes an anti-grep that expects zero hits, note that a prose reference to the anti-grep pattern itself (backtick-quoted token inside an AVL/audit description) is an expected non-finding, so a reviewer does not re-flag it — the Step 5 instruction could pre-empt this the way it already pre-empts the 'historical/originally clause' case for Check 1."
