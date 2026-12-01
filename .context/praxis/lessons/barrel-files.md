# Barrel Files Hurt Build Performance

**What we learned**: Barrel files that re-export from multiple modules increase build times, make tree-shaking less effective, and add unnecessary indirection. Modern bundlers handle direct imports efficiently, so the convenience of `import { A, B } from './folder'` isn't worth the cost. Do not create barrel exports. The only approved exception is the lucide icon registry at `src/lib/iconRegistry.ts` (a curated subset, not a passthrough). When shadcn CLI generates components that import from `@/lib` (barrel), change them to `@/lib/utils` (direct).

**Origin story**: Phase 3 (wp-component-editor, 2026-01-30) created `src/components/fields/index.ts` to provide clean imports like `import { TextField, EmailField } from '@/components/fields'`. During review, we realized no code actually used the barrel - all imports were direct to specific files. The barrel was deleted. Research confirmed this is a known anti-pattern: bundlers must process the entire barrel even when only one export is needed. Later, fr-2-5 (field-refinements, 2026-02-11) created `src/lib/index.ts` as a barrel re-exporting `cn` from `./utils` because the shadcn v4 CLI generated imports from `@/lib`. The Phase 2 review flagged this as unnecessary indirection. The barrel was removed and all 12 shadcn components were updated to import `cn` from `@/lib/utils` directly.

**When it applies**:
- When creating `index.ts` files that just re-export from sibling modules
- When tempted to add "convenience" exports for cleaner import paths
- When a tool or CLI generates barrel exports — fix the imports to use direct paths
- In libraries or applications where build performance matters

**Counter-examples**:
- Public API entry points for npm packages (consumers expect `import { X } from 'package'`)
- Curated registries that transform/filter exports (e.g., icon registry)
- When you genuinely need to control/transform exports (not just pass-through)

**Validation**: 3 validations - fields/index.ts deletion (Session 17), lib/index.ts deletion (fr-2 review), pattern documented in Vite/esbuild/Rollup performance guides.
