---
title: "Work-Next Orchestrator: Full Control Flow"
type: flowchart
status: prescriptive
created: 2026-04-02
updated: 2026-08-03
spec: .claude/specs/archive/praxis-v3.1
tasks: [pv3-6-1, pv31-2-3]
changelog:
  - date: 2026-08-03
    reason: "cg-1-2: Add CHECK_TYPE decision + MAIN_THREAD_EXEC + LOOP_DECISION nodes hanging off LAUNCH_AGENT in the step_loop subgraph — a `type: human`/`type: co-authoring` step now runs main-thread (present/wait/act, looping on `decisions.continue` for co-authoring) instead of dispatching a subagent, rejoining the flow at VERIFY_HANDOFF. The `type` field absent (every step in every pipeline today) routes unchanged into the existing LAUNCH_AGENT autonomous path."
  - date: 2026-05-13
    reason: "mwpr-4-1: Excise parallel mode — remove parallel_exec subgraph, WAS_PARALLEL decision branch, parallel CSS class, and parallel-rationale prose. Sequential mode is the only mode."
  - date: 2026-04-03
    reason: "pv31-2-3: Remove INIT_HANDOFFS + READ_PROMPT nodes, update MARK_FAILED to intent-passing, fix CHECK_PHASE_DONE to include review task in phase boundary, add next_task fast-path in task selection"
  - date: 2026-04-03
    reason: Switch from isolation worktree to script-managed parallel-worktrees — worktree lifetime must persist across multiple agent dispatches
  - date: 2026-04-02
    reason: Rebuilt for v3 — no stale worktree detection, isolation worktree for parallel tasks, generator/evaluator steps, no /review suggestion, simplified cleanup
---

# Work-Next Orchestrator: Full Control Flow

This diagram maps the complete control flow of the `/praxis work-next` orchestrator, from session startup through task selection, pipeline dispatch, to continuation logic. Error recovery paths are shown at each failure point.

## Control Flow

```mermaid
flowchart TD
    START(["Session Start: /praxis work-next"])

    %% ── Session Start: Direct to Task Selection ──
    subgraph session_start ["Session Start"]
        direction TB
        READ_TASKS["Read tasks/index.yaml"]
    end

    START --> READ_TASKS

    %% ── Task Priority Evaluation + Phase Scan ──
    subgraph task_selection ["Retry Check + Phase Scan"]
        direction TB
        CHECK_NEXT_TASK{"next_task field<br/>non-null?"}
        USE_NEXT_TASK["Use next_task ID directly<br/>(skip priority logic)"]
        FIND_RETRY{"Any task failed<br/>with failure_count < 3?"}
        PICK_RETRY["Pick retry candidate<br/>(lowest phase)"]
        CHECK_BLOCKED{"Any task failed<br/>with failure_count >= 3?"}
        SHOW_BLOCKED["Present blocked task<br/>to human"]
        FIND_PENDING{"Any pending task<br/>with deps satisfied?"}
        PICK_PENDING["Pick next pending<br/>(first by position, lowest phase)"]
        CHECK_ALL_DONE{"All tasks passed<br/>or superseded?"}
        REPORT_DONE["Report completion"]
        DEPS_UNMET["Explain unmet<br/>dependencies"]
        IS_RETRY{"Task is a retry<br/>candidate?"}
        SCAN_PHASE["Scan all pending tasks<br/>in same phase with<br/>satisfied deps"]

        CHECK_NEXT_TASK -->|Yes| USE_NEXT_TASK
        CHECK_NEXT_TASK -->|No| FIND_RETRY
        FIND_RETRY -->|Yes| PICK_RETRY
        FIND_RETRY -->|No| CHECK_BLOCKED
        CHECK_BLOCKED -->|Yes| SHOW_BLOCKED
        CHECK_BLOCKED -->|No| FIND_PENDING
        FIND_PENDING -->|Yes| PICK_PENDING
        FIND_PENDING -->|No| CHECK_ALL_DONE
        CHECK_ALL_DONE -->|Yes| REPORT_DONE
        CHECK_ALL_DONE -->|No| DEPS_UNMET
        USE_NEXT_TASK --> IS_RETRY
        PICK_RETRY --> IS_RETRY
        PICK_PENDING --> IS_RETRY
        IS_RETRY -->|No| SCAN_PHASE
    end

    READ_TASKS --> CHECK_NEXT_TASK
    SHOW_BLOCKED --> STOP_BLOCKED(["STOP: Human action required"])
    REPORT_DONE --> STOP_DONE(["STOP: All complete"])
    DEPS_UNMET --> STOP_DEPS(["STOP: Dependencies unmet"])

    %% ── Pipeline Execution ──
    subgraph seq_pipeline ["Pipeline Execution"]
        direction TB
        LOAD_TASK_IDX["Load task folder index<br/>Read pipeline array"]
        SEQ_NARRATE["Narrate task start"]

        LOAD_TASK_IDX --> SEQ_NARRATE

        subgraph step_loop ["Per-Step Processing"]
            direction TB
            CHECK_OPTIONAL{"Step optional<br/>and skippable?"}
            SKIP_STEP["Skip step<br/>Narrate reason"]
            COLLECT_STATIC["Collect static context paths"]
            RESOLVE_DYNAMIC["Resolve dynamic context<br/>(lessons, progress, handoffs)"]
            RESOLVE_MODEL["Resolve model<br/>(step > task default > inherit)"]
            CHECK_TYPE{"Step type set<br/>(human or co-authoring)?"}
            LAUNCH_AGENT["Launch subagent via Task tool<br/>(subagent reads its own prompt file)"]
            MAIN_THREAD_EXEC["Run step main-thread<br/>No Task-tool dispatch<br/>Present, wait, act"]
            LOOP_DECISION{"Satisfied or<br/>one-shot done?"}
            VERIFY_HANDOFF["Verify handoff written<br/>Record in handoff index"]
            CHECK_OOO{"Evaluator signals<br/>next_step: generator?"}
            INC_FAILURE["Increment task<br/>failure counter"]
            CHECK_3F{"failure_count<br/>= 3?"}
            MARK_FAILED["Pass task_status_intent<br/>to doc step<br/>(doc step writes failure status)"]
            JUMP_BACK["Jump back to<br/>generator step"]
            NEXT_STEP{"More steps<br/>in pipeline?"}

            CHECK_OPTIONAL -->|Yes| SKIP_STEP
            CHECK_OPTIONAL -->|No| COLLECT_STATIC
            SKIP_STEP --> NEXT_STEP
            COLLECT_STATIC --> RESOLVE_DYNAMIC --> RESOLVE_MODEL
            RESOLVE_MODEL --> CHECK_TYPE
            CHECK_TYPE -->|"No (type absent)"| LAUNCH_AGENT
            CHECK_TYPE -->|"Yes"| MAIN_THREAD_EXEC
            MAIN_THREAD_EXEC --> LOOP_DECISION
            LOOP_DECISION -->|"No, another turn<br/>(co-authoring only)"| MAIN_THREAD_EXEC
            LOOP_DECISION -->|"Yes"| VERIFY_HANDOFF
            LAUNCH_AGENT --> VERIFY_HANDOFF
            VERIFY_HANDOFF --> CHECK_OOO
            CHECK_OOO -->|"next_step: generator"| INC_FAILURE
            INC_FAILURE --> CHECK_3F
            CHECK_3F -->|Yes| MARK_FAILED
            CHECK_3F -->|No| JUMP_BACK
            JUMP_BACK --> COLLECT_STATIC
            CHECK_OOO -->|No| NEXT_STEP
        end

        SEQ_NARRATE --> CHECK_OPTIONAL
    end

    IS_RETRY -->|Yes| LOAD_TASK_IDX
    SCAN_PHASE --> LOAD_TASK_IDX

    %% ── Task Completion ──
    subgraph seq_complete ["Task Completion"]
        direction TB
        DOC_UPDATES["Documentation step updates<br/>task status + progress"]
        SEQ_COMMIT["git add -A && git commit"]
        DISPLAY_RESULT["Display task result<br/>Progress: done/total"]

        DOC_UPDATES --> SEQ_COMMIT --> DISPLAY_RESULT
    end

    NEXT_STEP -->|"All steps done"| DOC_UPDATES
    MARK_FAILED --> DOC_UPDATES

    %% ── Continuation Logic ──
    subgraph continuation ["Continuation Logic"]
        direction TB
        CHECK_BLOCK_CONT{"Any task blocked<br/>(failure_count >= 3)?"}
        STOP_BLOCK_CONT["STOP: Show blocked task"]
        CHECK_ALL_COMPLETE{"All tasks<br/>complete?"}
        STOP_ALL_COMPLETE["STOP: All complete"]
        CHECK_PHASE_DONE{"All tasks in current phase<br/>passed or superseded?<br/>(includes review task)"}
        SELF_ASSESS["Orchestrator self-assessment<br/>(>= 3 cycles: advise fresh session)"]
        CONTINUE["Continue to next task<br/>(review task picked up via<br/>standard priority logic)"]

        CHECK_BLOCK_CONT -->|Yes| STOP_BLOCK_CONT
        CHECK_BLOCK_CONT -->|No| CHECK_ALL_COMPLETE
        CHECK_ALL_COMPLETE -->|Yes| STOP_ALL_COMPLETE
        CHECK_ALL_COMPLETE -->|No| CHECK_PHASE_DONE
        CHECK_PHASE_DONE -->|"Not yet — continue<br/>within phase"| SELF_ASSESS
        CHECK_PHASE_DONE -->|"Yes — advance<br/>to next phase"| SELF_ASSESS
        SELF_ASSESS --> CONTINUE
    end

    DISPLAY_RESULT --> CHECK_BLOCK_CONT
    CONTINUE --> FIND_RETRY

    %% ── Styling ──
    classDef startEnd fill:#dbeafe,stroke:#2563eb,stroke-width:2px,color:#1e40af
    classDef decision fill:#fff7ed,stroke:#ea580c,stroke-width:2px,color:#9a3412
    classDef action fill:#f0fdf4,stroke:#16a34a,stroke-width:1px,color:#14532d
    classDef stop fill:#fef2f2,stroke:#dc2626,stroke-width:2px,color:#991b1b
    classDef context fill:#fefce8,stroke:#ca8a04,stroke-width:1px,color:#713f12

    class START,STOP_BLOCKED,STOP_DONE,STOP_DEPS startEnd
    class CHECK_NEXT_TASK,FIND_RETRY,CHECK_BLOCKED,FIND_PENDING,CHECK_ALL_DONE,IS_RETRY,CHECK_OPTIONAL,CHECK_OOO,CHECK_3F,NEXT_STEP,CHECK_BLOCK_CONT,CHECK_ALL_COMPLETE,CHECK_PHASE_DONE,CHECK_TYPE,LOOP_DECISION decision
    class READ_TASKS,USE_NEXT_TASK,PICK_RETRY,SHOW_BLOCKED,PICK_PENDING,REPORT_DONE,DEPS_UNMET,SCAN_PHASE,LOAD_TASK_IDX,SEQ_NARRATE,SKIP_STEP,COLLECT_STATIC,RESOLVE_DYNAMIC,RESOLVE_MODEL,LAUNCH_AGENT,MAIN_THREAD_EXEC,VERIFY_HANDOFF,INC_FAILURE,MARK_FAILED,JUMP_BACK,DOC_UPDATES,SEQ_COMMIT,DISPLAY_RESULT action
    class SELF_ASSESS,STOP_BLOCK_CONT,STOP_ALL_COMPLETE,CONTINUE context
```

### Key Design Decisions

- **Generator/evaluator feedback loop** -- The evaluator can signal `next_step: generator` to trigger re-execution. The orchestrator handles this as an out-of-order signal, jumping back to the generator step with the evaluator's feedback as additional context. The three-failures guardrail limits this to 3 evaluator calls total.

- **No `/review` suggestion** -- When all tasks are complete, the orchestrator reports completion without suggesting a specific next action. The human decides what to do next.
