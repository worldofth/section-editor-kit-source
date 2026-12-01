# Evaluator Result: cev2-3-1

# Mechanical Results
status:
  typecheck: passed
  lint: failed
  test: passed
  build: passed
  browser: not-applicable
  overall: failed

# Errors
errors:
  - check: lint
    command: "npm run lint"
    exit_code: 1
    output: |

      > wp-component-editor@0.0.0 lint
      > eslint .


      /data/projects/wp-component-editor/src/components/ComponentSelectorModal.tsx
        71:7  error  Error: Cannot access refs during render

      React refs are values that are not needed for rendering. Refs should only be accessed outside of render, such as in event handlers or effects. Accessing a ref value (the `current` property) during render can cause your component not to update as expected (https://react.dev/reference/react/useRef).

      /data/projects/wp-component-editor/src/components/ComponentSelectorModal.tsx:71:7
        69 |   // a cascading re-render cycle caused by effect-based setState.
        70 |   const prevOpenRef = useRef(open)
      > 71 |   if (!prevOpenRef.current && open && mode === 'multi-select') {
           |       ^^^^^^^^^^^^^^^^^^^^ Cannot access ref value during render
        72 |     setSelectedHandles(new Set(initialSelection ?? []))
        73 |   }
        74 |   prevOpenRef.current = open                                                                                                                               react-hooks/refs
        71:7  error  Error: Cannot access refs during render

      React refs are values that are not needed for rendering. Refs should only be accessed outside of render, such as in event handlers or effects. Accessing a ref value (the `current` property) during render can cause your component not to update as expected (https://react.dev/reference/react/useRef).

      /data/projects/wp-component-editor/src/components/ComponentSelectorModal.tsx:71:7
        69 |   // a cascading re-render cycle caused by effect-based setState.
        70 |   const prevOpenRef = useRef(open)
      > 71 |   if (!prevOpenRef.current && open && mode === 'multi-select') {
           |       ^^^^^^^^^^^^^^^^^^^^ Cannot access ref value during render
        72 |     setSelectedHandles(new Set(initialSelection ?? []))
        73 |   }
        74 |   prevOpenRef.current = open                                                                                                                               react-hooks/refs
        71:7  error  Error: Cannot access refs during render

      React refs are values that are not needed for rendering. Refs should only be accessed outside of render, such as in event handlers or effects. Accessing a ref value (the `current` property) during render can cause your component not to update as expected (https://react.dev/reference/react/useRef).

      /data/projects/wp-component-editor/src/components/ComponentSelectorModal.tsx:71:7
        69 |   // a cascading re-render cycle caused by effect-based setState.
        70 |   const prevOpenRef = useRef(open)
      > 71 |   if (!prevOpenRef.current && open && mode === 'multi-select') {
           |       ^^^^^^^^^^^^^^^^^^^^ Cannot access ref value during render
        72 |     setSelectedHandles(new Set(initialSelection ?? []))
        73 |   }
        74 |   prevOpenRef.current = open                                                                                                                               react-hooks/refs
        71:7  error  Error: Cannot access refs during render

      React refs are values that are not needed for rendering. Refs should only be accessed outside of render, such as in event handlers or effects. Accessing a ref value (the `current` property) during render can cause your component not to update as expected (https://react.dev/reference/react/useRef).

      /data/projects/wp-component-editor/src/components/ComponentSelectorModal.tsx:71:7
        69 |   // a cascading re-render cycle caused by effect-based setState.
        70 |   const prevOpenRef = useRef(open)
      > 71 |   if (!prevOpenRef.current && open && mode === 'multi-select') {
           |       ^^^^^^^^^^^^^^^^^^^^^^^^^^^^ Cannot access ref value during render
        72 |     setSelectedHandles(new Set(initialSelection ?? []))
        73 |   }
        74 |   prevOpenRef.current = open                                                                                                                       react-hooks/refs
        71:7  error  Error: Cannot access refs during render

      React refs are values that are not needed for rendering. Refs should only be accessed outside of render, such as in event handlers or effects. Accessing a ref value (the `current` property) during render can cause your component not to update as expected (https://react.dev/reference/react/useRef).

      /data/projects/wp-component-editor/src/components/ComponentSelectorModal.tsx:71:7
        69 |   // a cascading re-render cycle caused by effect-based setState.
        70 |   const prevOpenRef = useRef(open)
      > 71 |   if (!prevOpenRef.current && open && mode === 'multi-select') {
           |       ^^^^^^^^^^^^^^^^^^^^^^^^^^^^ Cannot access ref value during render
        72 |     setSelectedHandles(new Set(initialSelection ?? []))
        73 |   }
        74 |   prevOpenRef.current = open                                                                                                                       react-hooks/refs
        71:7  error  Error: Cannot access refs during render

      React refs are values that are not needed for rendering. Refs should only be accessed outside of render, such as in event handlers or effects. Accessing a ref value (the `current` property) during render can cause your component not to update as expected (https://react.dev/reference/react/useRef).

      /data/projects/wp-component-editor/src/components/ComponentSelectorModal.tsx:71:7
        69 |   // a cascading re-render cycle caused by effect-based setState.
        70 |   const prevOpenRef = useRef(open)
      > 71 |   if (!prevOpenRef.current && open && mode === 'multi-select') {
           |       ^^^^^^^^^^^^^^^^^^^^^^^^^^^^ Cannot access ref value during render
        72 |     setSelectedHandles(new Set(initialSelection ?? []))
        73 |   }
        74 |   prevOpenRef.current = open                                                                                                                       react-hooks/refs
        71:8  error  Error: Cannot access refs during render

      React refs are values that are not needed for rendering. Refs should only be accessed outside of render, such as in event handlers or effects. Accessing a ref value (the `current` property) during render can cause your component not to update as expected (https://react.dev/reference/react/useRef).

      /data/projects/wp-component-editor/src/components/ComponentSelectorModal.tsx:71:8
        69 |   // a cascading re-render cycle caused by effect-based setState.
        70 |   const prevOpenRef = useRef(open)
      > 71 |   if (!prevOpenRef.current && open && mode === 'multi-select') {
           |        ^^^^^^^^^^^^^^^^^^^ Cannot access ref value during render
        72 |     setSelectedHandles(new Set(initialSelection ?? []))
        73 |   }
        74 |   prevOpenRef.current = open

      To initialize a ref only once, check that the ref is null with the pattern `if (ref.current == null) { ref.current = ... }`  react-hooks/refs
        74:3  error  Error: Cannot access refs during render

      React refs are values that are not needed for rendering. Refs should only be accessed outside of render, such as in event handlers or effects. Accessing a ref value (the `current` property) during render can cause your component not to update as expected (https://react.dev/reference/react/useRef).

      /data/projects/wp-component-editor/src/components/ComponentSelectorModal.tsx:74:3
        72 |     setSelectedHandles(new Set(initialSelection ?? []))
        73 |   }
      > 74 |   prevOpenRef.current = open
           |   ^^^^^^^^^^^^^^^^^^^ Cannot update ref during render
        75 |
        76 |   // Persist view mode preference
        77 |   useEffect(() => {                                                                                                                                                                                                                                                          react-hooks/refs

      /data/projects/wp-component-editor/src/hooks/usePreview.ts
        200:7  error  Error: Calling setState synchronously within an effect can trigger cascading renders

      Effects are intended to synchronize state between React and external systems such as manually updating the DOM, state management libraries, or other platform APIs. In general, the body of an effect should do one or both of the following:
      * Update external systems with the latest state from React.
      * Subscribe for updates from some external system, calling setState in a callback function when external state changes.

      Calling setState synchronously within an effect body causes cascading renders that can hurt performance, and is not recommended. (https://react.dev/learn/you-might-not-need-an-effect).

      /data/projects/wp-component-editor/src/hooks/usePreview.ts:200:7
        198 |     // the current render completes.
        199 |     if (statusRef.current !== 'rendering') {
      > 200 |       setStatusSync('debouncing')
            |       ^^^^^^^^^^^^^ Avoid calling setState() directly within an effect
        201 |     }
        202 |     debounceTimerRef.current = setTimeout(() => {
        203 |       sendUpdateRef.current()  react-hooks/set-state-in-effect

      ✖ 9 problems (9 errors, 0 warnings)

# Verdict
verdict: iterate
iteration: 2
