/**
 * User-facing strings for the SEK CLI — sek-cli.js, commands/add-section.js,
 * commands/add-type.js, commands/edit-type.js, lib/args.js, lib/config.js.
 *
 * Flat const object; interpolated entries are functions whose output is
 * byte-identical to the template literal they replaced. Mirrors the naming
 * and grouping conventions established by src/strings/editor.ts (sba-3-1)
 * and the src/admin/*\/strings.ts modules (sba-3-2) — meaning-based keys,
 * a literal reused verbatim across call sites collapses to one entry.
 */
export const cliStrings = {
  // Shared "Error: <message>" shape — every command's handle-validation
  // failure path does `console.error(\`Error: ${handleError}\`)`.
  errorWithMessage: (message) => `Error: ${message}`,

  // sek-cli.js
  usage: `Usage: sek <command>

Commands:
  add-section   Scaffold a new section
  add-type      Scaffold a new post type config
  edit-type     Edit an existing post type config

Options:
  --help        Show this help message`,
  unknownCommand: (command) => `Unknown command: "${command}"\n`,
  commandNotImplemented: (command) => `Command "${command}" is not implemented yet.`,
  unexpectedError: (message) => `Unexpected error: ${message}`,

  // commands/add-section.js
  addSectionUsage: `Usage: sek add-section <handle>

Scaffold a new section (YAML config + Blade template).

Arguments:
  handle    Section handle in kebab-case (e.g. my-hero)`,
  fileAlreadyExists: (path) => `Error: ${path} already exists.`,
  createdSection: (label) => `Created section "${label}":`,
  configFileLine: (path) => `  Config: ${path}`,
  templateFileLine: (path) => `  Template: ${path}`,
  // Generated Blade template content (file content, not console copy) — the
  // sba-7-1 voice pass removed the em dash (colon) from this copy.
  bladeSectionTemplate: (handle) => `<section class="section_${handle}">
  <div class="padding-global">
    <div class="container-large">
      <p>${handle} section: edit fields in the YAML config</p>
    </div>
  </div>
</section>
`,

  // commands/add-type.js
  addTypeUsage: `Usage: sek add-type <name> [--sections handle1,handle2]

Create a new post-type config with selected sections.

Arguments:
  name              Post type name in kebab-case (e.g. landing-page)

Options:
  --sections        Comma-separated section handles (bypasses interactive prompt)
  --help            Show this help message`,
  postTypeAlreadyExists: (path, name) =>
    `Error: ${path} already exists. Use "sek edit-type ${name}" instead.`,
  createdPostType: (name) => `Created post-type config "${name}":`,

  // commands/edit-type.js
  editTypeUsage: `Usage: sek edit-type <name> [--sections handle1,handle2]

Edit an existing post-type config's section selection.

Arguments:
  name              Post type name (e.g. page, landing-page)

Options:
  --sections        Comma-separated section handles (bypasses interactive prompt)
  --help            Show this help message`,
  postTypeDoesNotExist: (path, name) =>
    `Error: ${path} does not exist. Use "sek add-type ${name}" instead.`,
  updatedPostType: (name) => `Updated post-type config "${name}":`,

  // Shared across add-type.js and edit-type.js (identical verbatim in both).
  noSectionsFound: 'No sections found. Run "sek add-section <handle>" first to create a section.',
  selectSectionsPrompt: 'Select sections to include:',
  sectionChoiceLabel: (label, handle) => `${label} (${handle})`,
  noSectionsSelected: 'No sections selected. Aborting.',
  fileLine: (path) => `  File: ${path}`,
  sectionsLine: (sections) => `  Sections: ${sections}`,

  // Shared across add-section.js, add-type.js, edit-type.js (schema validation).
  schemaValidationFailed: 'Generated config failed schema validation:',
  schemaValidationErrorLine: (instancePath, message) => `  ${instancePath || '/'}: ${message}`,

  // lib/args.js
  handleCannotBeEmpty: 'Handle cannot be empty.',
  handleMustBeLowercase: (handle) => `Handle must be lowercase: "${handle}"`,
  handleInvalidFormat: (handle) =>
    `Handle must contain only lowercase letters, numbers, and hyphens, and cannot start or end with a hyphen: "${handle}"`,

  // lib/config.js
  configFileNotFound: (filename) =>
    `Could not find ${filename} in any parent directory.\n` +
    'Make sure you are running this command from within a theme that has a .sek.yml file.',
  configFileEmptyOrInvalid: (filename) => `${filename} is empty or invalid.`,
  configFileMissingKey: (filename, key) => `${filename} is missing required key: ${key}`,
}
