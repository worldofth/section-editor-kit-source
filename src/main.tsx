import './index.css'
import { initSectionEditors } from '@/editor/bootstrap'

// Free's entry registers nothing: the editor registries hold only free's
// built-ins. An extension's entry (Pro's pro/src/main.tsx) imports its register
// modules above its own initSectionEditors() call; ES modules evaluate a
// module's imports before its body, so registration happens before reconcile.
// The script uses the defer attribute, so the DOM is ready when this executes.
initSectionEditors()
