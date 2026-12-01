agent_step: generator
tool_friction:
  - pattern: "Extended code reading before locating root cause of F-2"
    detail: "F-2 root cause required reading 9+ files (AdminPages.php, EditorStateContext.tsx, App.tsx, main.tsx, ComponentList.tsx, AddComponentButton.tsx, InsertionPoint.tsx, ChildrenField.tsx, sectionsDataLayer.ts, sectionLists.ts, HistoryContext.tsx, FieldRenderer.tsx, ComponentBody.tsx) before concluding the bug was a crash inside findSectionConfigByPath — not a navigation callback. The audit's 'suspected source' mentioned a PHP/JS bridge that does not exist; reading PHP first was a false start before pivoting to the React data layer."
    count: 1
clean_runs:
  - "rg 'sections: \\[\\]' configs/field-types/ confirmed the defect pattern exists only in repeater.yaml — single command, clean result."
  - "Edit on repeater.yaml succeeded first try after confirming the file was already read."
  - "npm run lint:config:field-types passed all 39 field-type YAMLs after the YAML change."
  - "npm run build succeeded first try, confirming the TypeScript comment update compiled cleanly."
  - "git diff --name-only confirmed exactly the two expected files were modified."
suggestions:
  - "For F-2-style 'navigation on button click' bugs, the generator prompt could note that buttons with type='button' cannot submit a form — so 'navigation away' symptoms in a React+form context are more likely a React crash (component tree unmount from an uncaught exception in a state updater) than an actual window.location change. This would allow the generator to skip reading PHP routing/admin files and go directly to the data layer."
  - "The audit's 'Suspected source location' for F-2 cited 'PHP AdminPages.php or the JS config-editor bridge' — this was a red herring. A note in the generator prompt that audit-suspected PHP navigation should be verified against the button type first would save file-reading overhead."
