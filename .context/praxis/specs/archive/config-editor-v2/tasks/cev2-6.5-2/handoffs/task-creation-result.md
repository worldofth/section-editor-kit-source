# Task Creation Result: cev2-6.5-2

## Task Overview
**ID**: cev2-6.5-2 | **Phase**: 6.5 | **Title**: Filename/path editing for sections and content types

Connects existing PHP rename infrastructure to the UI. PHP already has `renameFile()`, form handler rename detection, and tests — only the hidden input emission and React path input are missing.

## Template Catalogue Patterns
- **Generator**: Adapted `general.md` for mixed PHP+React task.
- **Evaluator**: Full suite + browser with file rename round-trip verification.
- **Documentation**: `standard.md`.

## Validations Rationale
- Full suite because both PHP and React are touched
- `browser`: Must verify actual file rename on disk

## Prompt Design Choices
The prompt details the exact PHP infrastructure that exists (with line numbers) so the generator understands what's already built. The `_filePath` underscore-prefix convention avoids collision with YAML properties in the ConfigTransformer.

## Concerns and Risks
- Path input sync to hidden input requires DOM access — the React editor needs to find and update `wce_config_path` by ID. This crosses the React/DOM boundary.
- Security: path input could be a vector for path traversal. The PHP `ConfigFileManager` already validates paths, but the prompt should emphasize this.
