# Portal container requirement for Radix Dialog components

**What we learned**: Any component that mounts a Radix Dialog (or other overlay) must be wrapped in `PortalContainerProvider` because the scoped Tailwind CSS configuration only applies within the plugin's container element. Without the provider, portalled overlays render outside the CSS scope and appear unstyled.

**Origin story**: During cev2-6-1 iteration 1, the ContentTypeEditor's ComponentSelectorModal rendered without styles because it portalled outside the plugin's scoped container. Iteration 2 fixed it by adding `PortalContainerProvider` following the `App.tsx` pattern. This cost one full generator/evaluator cycle.

**When it applies**:
- Creating a new React component that renders a Radix Dialog, Popover, DropdownMenu, or any portalled overlay
- Moving an existing overlay component to a new parent that doesn't already have the provider
- Any component that uses shadcn/ui Sheet, AlertDialog, or Dialog primitives

- Migrating a portal container from one scope class to another (e.g., `.sek-editor` → `.sek-admin`): the threading contract is scope-class-agnostic. `PortalContainerProvider container={portalContainer}` threads the CSS via the provider wiring, not via the container's class name — so renaming the container's class re-styles the portalled overlays under the new scope without any change to the provider plumbing or the zero-explicit-`container=`-props contract. Verified in sba-6-1: after the rename, `dialog.closest('.sek-admin')` is truthy and the overlay's parent `className === 'sek-admin'`, with no provider edit.

**Counter-examples**:
- Components that only use non-portalled UI elements (buttons, inputs, cards) don't need the provider
- Components rendered inside an existing PortalContainerProvider ancestor (e.g., inside App.tsx's tree) already inherit it

**Validation**: Proven in cev2-6-1 (config-editor-v2 Phase 6). The App.tsx section editor already had the pattern; the new ContentTypeEditor needed its own instance because it mounts independently.
