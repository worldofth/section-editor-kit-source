# Evaluator Result: e2e-2-1

## Mechanical Results

```yaml
status:
  typecheck: failed
  lint: passed
  test: failed
  build: failed
  browser: failed
  overall: passed  # all failed checks are baseline: true; browser failed on generator issue (see below)
```

## Errors

```yaml
errors:
  - check: typecheck
    command: "npm run type-check"
    exit_code: 2
    baseline: true
    output: |
      > wp-component-editor@0.0.0 type-check
      > tsc -b --noEmit

      src/CompoundFields.integration.test.tsx(13,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/CrossFeature.integration.test.tsx(13,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/admin/global-sections-list/DeleteWithUsageDialogue.test.tsx(9,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/admin/global-sections-list/DeleteWithUsageDialogue.test.tsx(9,26): error TS2305: Module '"@testing-library/react"' has no exported member 'fireEvent'.
      src/admin/global-sections-list/DeleteWithUsageDialogue.test.tsx(59,38): error TS7006: Parameter 'l' implicitly has an 'any' type.
      src/admin/global-sections-list/DeleteWithUsageDialogue.test.tsx(60,35): error TS7006: Parameter 'l' implicitly has an 'any' type.
      src/admin/global-sections-list/DeleteWithUsageDialogue.test.tsx(79,20): error TS7006: Parameter 'link' implicitly has an 'any' type.
      src/admin/global-sections-list/DeleteWithUsageDialogue.test.tsx(88,20): error TS7006: Parameter 'link' implicitly has an 'any' type.
      src/admin/global-sections-list/RowActions.test.tsx(9,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/admin/global-sections-list/RowActions.test.tsx(9,26): error TS2305: Module '"@testing-library/react"' has no exported member 'fireEvent'.
      src/admin/global-sections-list/RowActions.test.tsx(9,37): error TS2305: Module '"@testing-library/react"' has no exported member 'waitFor'.
      src/admin/global-sections-list/UsageListPopup.test.tsx(9,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/admin/global-sections-list/UsageListPopup.test.tsx(9,26): error TS2305: Module '"@testing-library/react"' has no exported member 'waitFor'.
      src/admin/section-usage-list/SectionUsageList.test.tsx(12,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/admin/section-usage-list/SectionUsageList.test.tsx(12,26): error TS2305: Module '"@testing-library/react"' has no exported member 'waitFor'.
      src/admin/sections-list/SectionsListUsageButton.test.tsx(14,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/admin/sections-list/SectionsListUsageButton.test.tsx(14,26): error TS2305: Module '"@testing-library/react"' has no exported member 'fireEvent'.
      src/components/AddComponentButton.test.tsx(1,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/CategoryFilter.test.tsx(1,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/ClipboardCard.test.tsx(1,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/ClipboardTab.test.tsx(1,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/ClipboardTab.test.tsx(1,26): error TS2305: Module '"@testing-library/react"' has no exported member 'waitFor'.
      src/components/ComponentBody.test.tsx(1,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/ComponentCard.test.tsx(1,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/ComponentGridItem.test.tsx(1,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/ComponentHeader.test.tsx(1,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/ComponentList.test.tsx(1,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/ComponentListItem.test.tsx(1,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/ComponentSearch.test.tsx(1,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/ComponentSelectorModal.test.tsx(1,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/ComponentSelectorModal.test.tsx(1,26): error TS2305: Module '"@testing-library/react"' has no exported member 'waitFor'.
      src/components/ConfigEditorRecursiveNesting.integration.test.tsx(1,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/ConfigEditorRecursiveNesting.integration.test.tsx(1,26): error TS2305: Module '"@testing-library/react"' has no exported member 'waitFor'.
      src/components/EditorToolbar.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/GlobalSectionsTab.test.tsx(1,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/GlobalSectionsTab.test.tsx(1,26): error TS2305: Module '"@testing-library/react"' has no exported member 'waitFor'.
      src/components/GreyedOutTab.test.tsx(1,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/HistoryPanel.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/HistoryPanel.test.tsx(161,8): error TS7006: Parameter 'btn' implicitly has an 'any' type.
      src/components/InsertionPoint.test.tsx(1,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/NewFieldTypes.integration.test.tsx(1,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/NewFieldTypes.integration.test.tsx(1,26): error TS2305: Module '"@testing-library/react"' has no exported member 'waitFor'.
      src/components/PreviewPanel.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/PreviewPanel.test.tsx(2,26): error TS2305: Module '"@testing-library/react"' has no exported member 'waitFor'.
      src/components/Reconciliation.integration.test.tsx(1,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/Reconciliation.integration.test.tsx(159,43): error TS7006: Parameter 's' implicitly has an 'any' type.
      src/components/RecursiveNesting.integration.test.tsx(1,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/RecursiveNesting.integration.test.tsx(1,26): error TS2305: Module '"@testing-library/react"' has no exported member 'waitFor'.
      src/components/SourceView.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/TopLevelFields.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/fields/AddressField.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/fields/BlockPaddingField.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/fields/BlockPaddingField.test.tsx(2,26): error TS2305: Module '"@testing-library/react"' has no exported member 'fireEvent'.
      src/components/fields/ButtonGroupField.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/fields/ButtonGroupField.test.tsx(2,26): error TS2305: Module '"@testing-library/react"' has no exported member 'fireEvent'.
      src/components/fields/ButtonGroupField.test.tsx(295,22): error TS7006: Parameter 'item' implicitly has an 'any' type.
      src/components/fields/ButtonGroupField.test.tsx(336,35): error TS7006: Parameter 'b' implicitly has an 'any' type.
      src/components/fields/ButtonGroupField.test.tsx(337,37): error TS7006: Parameter 'b' implicitly has an 'any' type.
      src/components/fields/ButtonGroupField.test.tsx(338,36): error TS7006: Parameter 'b' implicitly has an 'any' type.
      src/components/fields/CalendarField.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/fields/CalendarField.test.tsx(2,26): error TS2305: Module '"@testing-library/react"' has no exported member 'fireEvent'.
      src/components/fields/CheckboxField.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/fields/CheckboxField.test.tsx(2,26): error TS2305: Module '"@testing-library/react"' has no exported member 'fireEvent'.
      src/components/fields/ChildrenField.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/fields/ChildrenField.test.tsx(2,26): error TS2305: Module '"@testing-library/react"' has no exported member 'waitFor'.
      src/components/fields/ColorField.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/fields/ColorField.test.tsx(2,26): error TS2305: Module '"@testing-library/react"' has no exported member 'fireEvent'.
      src/components/fields/ColorField.test.tsx(155,10): error TS7006: Parameter 'btn' implicitly has an 'any' type.
      src/components/fields/ColorField.test.tsx(176,10): error TS7006: Parameter 'btn' implicitly has an 'any' type.
      src/components/fields/ColorField.test.tsx(195,10): error TS7006: Parameter 'btn' implicitly has an 'any' type.
      src/components/fields/ColorField.test.tsx(214,10): error TS7006: Parameter 'btn' implicitly has an 'any' type.
      src/components/fields/ColorField.test.tsx(317,10): error TS7006: Parameter 'btn' implicitly has an 'any' type.
      src/components/fields/ColorField.test.tsx(396,10): error TS7006: Parameter 'btn' implicitly has an 'any' type.
      src/components/fields/ColorField.test.tsx(426,10): error TS7006: Parameter 'btn' implicitly has an 'any' type.
      src/components/fields/ColorField.test.tsx(468,10): error TS7006: Parameter 'btn' implicitly has an 'any' type.
      src/components/fields/DateRangeField.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/fields/DateRangeField.test.tsx(2,26): error TS2305: Module '"@testing-library/react"' has no exported member 'fireEvent'.
      src/components/fields/DatetimeField.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/fields/DatetimeField.test.tsx(2,26): error TS2305: Module '"@testing-library/react"' has no exported member 'fireEvent'.
      src/components/fields/EmailField.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/fields/EmailField.test.tsx(2,26): error TS2305: Module '"@testing-library/react"' has no exported member 'fireEvent'.
      src/components/fields/FieldRenderer.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/fields/FieldRenderer.test.tsx(2,26): error TS2305: Module '"@testing-library/react"' has no exported member 'fireEvent'.
      src/components/fields/FieldRenderer.test.tsx(2,37): error TS2305: Module '"@testing-library/react"' has no exported member 'waitFor'.
      src/components/fields/FieldRenderer.test.tsx(810,12): error TS7006: Parameter 'btn' implicitly has an 'any' type.
      src/components/fields/FieldSkeleton.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/fields/FileField.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/fields/FileField.test.tsx(2,26): error TS2305: Module '"@testing-library/react"' has no exported member 'waitFor'.
      src/components/fields/GalleryField.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/fields/GalleryField.test.tsx(2,26): error TS2305: Module '"@testing-library/react"' has no exported member 'waitFor'.
      src/components/fields/GlobalSectionField.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/fields/GlobalSectionField.test.tsx(2,26): error TS2305: Module '"@testing-library/react"' has no exported member 'fireEvent'.
      src/components/fields/GlobalSectionField.test.tsx(2,37): error TS2305: Module '"@testing-library/react"' has no exported member 'waitFor'.
      src/components/fields/IconField.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/fields/IconField.test.tsx(2,26): error TS2305: Module '"@testing-library/react"' has no exported member 'fireEvent'.
      src/components/fields/IconField.test.tsx(98,8): error TS7006: Parameter 'btn' implicitly has an 'any' type.
      src/components/fields/IconField.test.tsx(141,8): error TS7006: Parameter 'btn' implicitly has an 'any' type.
      src/components/fields/IconField.test.tsx(162,8): error TS7006: Parameter 'btn' implicitly has an 'any' type.
      src/components/fields/IconField.test.tsx(278,8): error TS7006: Parameter 'btn' implicitly has an 'any' type.
      src/components/fields/IconField.test.tsx(298,8): error TS7006: Parameter 'btn' implicitly has an 'any' type.
      src/components/fields/ImageField.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/fields/ImageField.test.tsx(2,26): error TS2305: Module '"@testing-library/react"' has no exported member 'waitFor'.
      src/components/fields/InputAdornment.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/fields/LinkField.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/fields/LinkField.test.tsx(2,26): error TS2305: Module '"@testing-library/react"' has no exported member 'fireEvent'.
      src/components/fields/LocationField.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/fields/LocationField.test.tsx(2,31): error TS2305: Module '"@testing-library/react"' has no exported member 'waitFor'.
      src/components/fields/MapField.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/fields/MenuField.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/fields/MenuField.test.tsx(2,26): error TS2305: Module '"@testing-library/react"' has no exported member 'waitFor'.
      src/components/fields/NumberField.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/fields/NumberField.test.tsx(2,26): error TS2305: Module '"@testing-library/react"' has no exported member 'fireEvent'.
      src/components/fields/OEmbedField.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/fields/OEmbedField.test.tsx(2,26): error TS2305: Module '"@testing-library/react"' has no exported member 'waitFor'.
      src/components/fields/OEmbedField.test.tsx(2,40): error TS2305: Module '"@testing-library/react"' has no exported member 'fireEvent'.
      src/components/fields/PasswordField.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/fields/PasswordField.test.tsx(2,26): error TS2305: Module '"@testing-library/react"' has no exported member 'fireEvent'.
      src/components/fields/PostObjectField.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/fields/RadioField.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/fields/RadioField.test.tsx(2,26): error TS2305: Module '"@testing-library/react"' has no exported member 'fireEvent'.
      src/components/fields/RangeField.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/fields/RangeField.test.tsx(2,26): error TS2305: Module '"@testing-library/react"' has no exported member 'fireEvent'.
      src/components/fields/RepeaterField.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/fields/RepeaterField.test.tsx(2,26): error TS2305: Module '"@testing-library/react"' has no exported member 'fireEvent'.
      src/components/fields/RepeaterField.test.tsx(273,28): error TS7006: Parameter 'btn' implicitly has an 'any' type.
      src/components/fields/RepeaterField.test.tsx(521,26): error TS7006: Parameter 'handle' implicitly has an 'any' type.
      src/components/fields/SectionPickerField.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/fields/SectionPickerField.test.tsx(2,26): error TS2305: Module '"@testing-library/react"' has no exported member 'fireEvent'.
      src/components/fields/SectionsField.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/fields/SectionsField.test.tsx(2,26): error TS2305: Module '"@testing-library/react"' has no exported member 'waitFor'.
      src/components/fields/SelectField.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/fields/SelectField.test.tsx(2,26): error TS2305: Module '"@testing-library/react"' has no exported member 'fireEvent'.
      src/components/fields/SelectField.test.tsx(435,39): error TS7006: Parameter 'btn' implicitly has an 'any' type.
      src/components/fields/SwitchField.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/fields/SwitchField.test.tsx(2,26): error TS2305: Module '"@testing-library/react"' has no exported member 'fireEvent'.
      src/components/fields/TaxonomyField.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/fields/TextField.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/fields/TextField.test.tsx(2,26): error TS2305: Module '"@testing-library/react"' has no exported member 'fireEvent'.
      src/components/fields/TextareaField.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/fields/TextareaField.test.tsx(2,26): error TS2305: Module '"@testing-library/react"' has no exported member 'fireEvent'.
      src/components/fields/TimeField.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/fields/TimeField.test.tsx(2,26): error TS2305: Module '"@testing-library/react"' has no exported member 'fireEvent'.
      src/components/fields/TransferList.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/fields/TransferList.test.tsx(2,26): error TS2305: Module '"@testing-library/react"' has no exported member 'fireEvent'.
      src/components/fields/TransferList.test.tsx(36,22): error TS18046: 'el' is of type 'unknown'.
      src/components/fields/TransferList.test.tsx(52,22): error TS18046: 'el' is of type 'unknown'.
      src/components/fields/TransferList.test.tsx(292,22): error TS18046: 'el' is of type 'unknown'.
      src/components/fields/TransferList.test.tsx(313,22): error TS18046: 'el' is of type 'unknown'.
      src/components/fields/TransferList.test.tsx(320,22): error TS18046: 'el' is of type 'unknown'.
      src/components/fields/UrlField.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/fields/UrlField.test.tsx(2,26): error TS2305: Module '"@testing-library/react"' has no exported member 'fireEvent'.
      src/components/fields/UserField.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/fields/WysiwygField.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/fields/__tests__/ChildrenField.test.tsx(10,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/fields/__tests__/FieldRenderer.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/fields/__tests__/TabsField.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/ui/search-combobox.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/components/ui/sonner.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/contexts/ConfigContext.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/contexts/EditorStateContext.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/contexts/FeatureFlagsContext.test.tsx(2,22): error TS2305: Module '"@testing-library/react"' has no exported member 'waitFor'.
      src/contexts/FeatureFlagsContext.test.tsx(2,39): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/contexts/ValidationContext.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/hooks/useChildrenFieldValue.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/hooks/useGlobalSectionOrphanReconciliation.test.tsx(2,22): error TS2305: Module '"@testing-library/react"' has no exported member 'waitFor'.
      src/hooks/useSvgSprite.test.tsx(2,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.
      src/test/setup.test.tsx(1,18): error TS2305: Module '"@testing-library/react"' has no exported member 'screen'.

  - check: test
    command: "npm run test --"
    exit_code: 1
    baseline: true
    output: |
      > wp-component-editor@0.0.0 test
      > vitest

      [RUN] v4.0.18 /data/projects/wp-component-editor

       ❯ src/test/setup.test.tsx (0 test)
       ❯ [... 98 additional test suites all failing with same root cause ...]

      Error: Cannot find module '@testing-library/dom'
      Require stack:
      - /data/projects/wp-component-editor/node_modules/@testing-library/react/dist/pure.js

       Test Files  99 failed | 11 passed (110)
             Tests  330 passed (330)
          Start at  16:21:27
          Duration  7.18s (transform 6.76s, setup 9.92s, import 580ms, tests 2.52s, environment 71.46s)

  - check: build
    command: "npm run build"
    exit_code: 2
    baseline: true
    output: |
      > wp-component-editor@0.0.0 build
      > tsc -b && vite build

      [Same 99 src/**/*.test.tsx TS2305/TS7006 errors as type-check above — identical error set confirmed by stash-test]

  - check: browser
    command: "npx playwright test --project=setup-premium"
    exit_code: 1
    baseline: false
    output: |
      Running 1 test using 1 worker

        ✘  1 [setup-premium] › tests/e2e/auth/setup-premium.setup.ts:6:1 › authenticate against premium site (29.0s)


        1) [setup-premium] › tests/e2e/auth/setup-premium.setup.ts:6:1 › authenticate against premium site

          Error: Failed to setup REST API.

          expect(received).toBe(expected) // Object.is equality

          Expected: true
          Received: [Error: apiRequestContext.post: 404 Not Found
          Response text:
          <html>
          <head><title>404 Not Found</title></head>
          <body>
          <center><h1>404 Not Found</h1></center>
          <hr><center>nginx/1.29.3</center>
          </body>
          </html>
          <!-- a padding to disable MSIE and Chrome friendly error page -->
          <!-- a padding to disable MSIE and Chrome friendly error page -->
          <!-- a padding to disable MSIE and Chrome friendly error page -->
          <!-- a padding to disable MSIE and Chrome friendly error page -->
          <!-- a padding to disable MSIE and Chrome friendly error page -->
          <!-- a padding to disable MSIE and Chrome friendly error page -->
          Call log:
            - → POST https://wp-component-editor.dev.tom-hopkins.com/wp-login.php
              - user-agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.7727.15 Safari/537.36
              - accept: */*
              - accept-encoding: gzip,deflate,br
              - content-type: application/x-www-form-urlencoded
              - content-length: 19
            - ← 404 Not Found
              - content-length: 555
              - content-type: text/html
              - date: Thu, 07 May 2026 15:25:43 GMT
              - server: nginx/1.29.3
              - x-content-type-options: nosniff
              - x-frame-options: SAMEORIGIN
              - x-xss-protection: 1; mode=block
          ]

          Call Log:
          - Test timeout of 30000ms exceeded

            18 |   });
            19 |
          > 20 |   await requestUtils.setupRest();
               |   ^
            21 | });
            22 |

          Error Context: test-results/setup-premium.setup.ts-authenticate-against-premium-site-setup-premium/error-context.md

        1 failed
          [setup-premium] › tests/e2e/auth/setup-premium.setup.ts:6:1 › authenticate against premium site
      PLAYWRIGHT_PREMIUM_EXIT:1
```

## Browser Checkpoints

```yaml
browser_checkpoints:
  - description: "Docker pre-check: premium site accessibility"
    status: passed
    note: "make isAccessible SITE=premium returned HTTP 200"

  - description: "Docker pre-check: free site accessibility"
    status: failed
    expected: "HTTP 200 from free.wp-component-editor.dev.tom-hopkins.com"
    observed: "HTTP 500 — WordPress error page: Cannot select database — wordpress_premium database could not be selected. Container logs show this failure has persisted since May 3rd; this is a pre-existing environment issue (wrong DB name in free site config or volume state), not introduced by this task."

  - description: "npx playwright test --project=setup-premium — login POST to wp-login.php"
    status: failed
    expected: "POST https://wp-component-editor.dev.tom-hopkins.com/wp-login.php returns 200 and sets auth cookies"
    observed: "404 Not Found — The Bedrock WordPress install has wp-login.php at /wp/wp-login.php, not at the root. The setup project's baseURL is https://wp-component-editor.dev.tom-hopkins.com (root), so RequestUtils constructs the path as /wp-login.php which returns 404. Confirmed: curl /wp-login.php → 404; curl /wp/wp-login.php → 200."

  - description: "npx playwright test --project=setup-free — not attempted"
    status: failed
    expected: "Setup-free project runs and authenticates"
    observed: "Not run — free site returns HTTP 500 (pre-existing environment issue). Free site setup blocked by environment, not by generator logic."
```

## Qualitative Feedback

```yaml
feedback:
  - issue: "setup projects use root baseURL but Bedrock WordPress admin is at /wp/ subdirectory"
    why: "RequestUtils.setup() constructs the login POST as baseURL + '/wp-login.php' (hardcoded in login.js line 6). The Bedrock site structure places WordPress at the /wp/ subdirectory, so the actual login URL is /wp/wp-login.php. With baseURL set to the site root, the login POST targets /wp-login.php which returns 404. This causes both setup projects to fail at requestUtils.setupRest()."
    suggestion: "Change the setup project baseURL values to include the /wp subdirectory: 'https://wp-component-editor.dev.tom-hopkins.com/wp' for setup-premium and 'https://free.wp-component-editor.dev.tom-hopkins.com/wp' for setup-free. This is consistent with commands.json which lists login-url as .../wp/wp-login.php. Note: this change is needed in playwright.config.ts for the two setup projects only — the four primary projects (kitchen-sink-free, kitchen-sink-premium, spot-check-free, spot-check-premium) should retain the root baseURL since their tests navigate to the site front-end, not wp-admin. The setup projects need a different baseURL from their corresponding primary projects specifically because RequestUtils uses baseURL to construct the admin path."
    files:
      - "playwright.config.ts"
      - "tests/e2e/auth/setup-free.setup.ts"
      - "tests/e2e/auth/setup-premium.setup.ts"

  - issue: "Free site pre-existing environment failure (informational — not a generator finding)"
    why: "The free site returns HTTP 500 with 'Cannot select database — wordpress_premium database could not be selected'. Container logs show this failure has been occurring since at least May 3rd. The site attempts to connect to the wordpress_premium database name rather than a free-specific database — this appears to be a misconfigured database name in the free site's WordPress config or .env file. This is an environment-level issue unrelated to the generator's diff."
    suggestion: "Restore the free site independently of this task by verifying the free site's .env DB_NAME points to the correct (free) database. This is a prerequisite for the generator to be able to run and verify the setup-free project on the next iteration."
    files: []
```

## Baseline Acknowledgement

The `@testing-library/dom` peer-dependency gap causes 99 Vitest test suite failures and all type-check / build errors in `src/**/*.test.tsx`. The stash-test pattern confirmed identical failure sets at HEAD (before the generator's changes). The generator's diff touches only `playwright.config.ts` and `tests/e2e/auth/setup-{free,premium}.setup.ts` — no `src/` files. All three mechanical check failures (`typecheck`, `test`, `build`) are classified `baseline: true`.

## Phase 3 Structural Checks (informational — run despite browser failure)

All structural invariants passed:
- Six projects in `playwright.config.ts`: confirmed (`rg -c "name: '"` → 6)
- Both setup projects with `testMatch`: confirmed (both regex directives present, each unique)
- `storageState: 'playwright/.auth/free.json'` — 2 occurrences in config (kitchen-sink-free, spot-check-free): confirmed
- `storageState: 'playwright/.auth/premium.json'` — 2 occurrences in config (kitchen-sink-premium, spot-check-premium): confirmed
- `dependencies: ['setup-free']` — 2 occurrences: confirmed
- `dependencies: ['setup-premium']` — 2 occurrences: confirmed
- Cross-source parity: `STORAGE_STATE` constant appears in each setup spec, matches config literals byte-for-byte
- No hardcoded credentials: only `process.env.WP_USER ?? 'admin'` and `process.env.WP_PASS ?? 'admin'`
- Both maintenance-reminder comment blocks removed: confirmed (rg returns no matches)
- `testIgnore` parallel-worktrees exclude preserved: confirmed
- No `globalSetup`/`globalTeardown`: confirmed
- No new packages: `git diff package.json package-lock.json` empty
- No shared setup helper file: `tests/e2e/auth/` contains only the two expected `.setup.ts` files
- No fixture/mu-plugin/spec changes: confirmed

## Verdict

```yaml
verdict: iterate
iteration: 1
next_step: generator
```

### Required Fix

The generator must update the `baseURL` in the two setup projects to include the `/wp/` subdirectory path so that `RequestUtils` can construct the correct `wp-login.php` and `wp-admin/admin-ajax.php` paths. The four primary projects retain the root `baseURL`. See the qualitative feedback entry above for the specific change.

The free site environment issue (HTTP 500) must also be resolved before the next iteration's browser phase can verify the free setup spec — but resolving that is outside generator scope; it is a pre-existing environment issue for the human to address.
