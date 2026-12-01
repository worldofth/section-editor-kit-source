## Session 17 - 2026-02-24T16:00:00Z

### Task: cf-6-3 - Add map showcase config and browser-verify
**Status**: passed
**Complexity**: 30min

### What was done

Added the map field showcase entry to `src/dev/configs/showcase.yaml`, completing the Phase 6 browser verification pattern established by the address field in cf-5-3. The entry configures a "Pin Location" map field with a London default center (51.5074, -0.1278), zoom level 12, reverse geocoding enabled, and a 350px height. This follows the same compound field showcase pattern used for the address field entry above it.

Two small infrastructure improvements were also made. The file `.claude/config/commands.json` gained a `dev` section with `harness-url` and `harness-start` fields so that the browser-testing agent no longer needs to guess ports or paths. The file `.claude/agents/browser-testing-agent.md` received a "Project Dev URLs" section directing agents to consult `commands.json` before navigating.

### Decisions Made

- Kept the showcase entry minimal and consistent with the address field entry that preceded it, using the same section comment style with unicode box-drawing characters.
- Added `dev.harness-url` to `commands.json` rather than hardcoding the URL in agent docs, making it a single source of truth for all browser testing tasks going forward.

### Validations

- Build: PASS
- Browser: PASS (map renders at bottom of Field Showcase with correct label, description, 350px height, London center, and Map/Satellite controls)

### Learnings

- Infrastructure pattern: centralizing dev URLs in `commands.json` prevents repeated token waste from browser agents navigating to wrong ports. This is worth doing early in any project with browser testing.

### Next action

- Phase 6 (Map Pin Picker Field) is now complete with all three tasks cf-6-1, cf-6-2, and cf-6-3 passed. The next phase can proceed.

---
