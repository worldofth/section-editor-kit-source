/**
 * Registry of Lucide icons available for section config `icon` property.
 *
 * The full lucide-react library contains 1000+ icons (~600KB). Importing it
 * as `import * as LucideIcons` prevents tree-shaking and bloats the bundle.
 * This registry explicitly imports only the icons we support, keeping the
 * bundle small while giving config authors a reasonable set of choices.
 *
 * To add a new icon: import it from lucide-react and add it to the map below.
 */
import type { LucideIcon } from 'lucide-react'
import {
  Box,
  Layout,
  Columns2 as Columns,
  Megaphone,
  Type,
  Image,
  FileText,
  List,
  Grid2x2 as Grid,
  Layers,
  Heading,
  AlignLeft,
  Link,
  Video,
  Music,
  Map,
  Table,
  BarChart,
  PieChart,
  Calendar,
  Clock,
  Star,
  Heart,
  MessageSquare,
  Mail,
  Phone,
  Users,
  Settings,
  Palette,
  PoundSterling,
  Code,
  Quote,
  SeparatorHorizontal,
  CircleDot,
  LayoutGrid,
  GalleryHorizontal,
  SlidersHorizontal,
  PanelLeft,
  PanelRight,
  RotateCcw,
  RotateCw,
} from 'lucide-react'

/** Map from icon name (as used in YAML config) to Lucide component. */
const iconRegistry: Record<string, LucideIcon> = {
  box: Box,
  layout: Layout,
  columns: Columns,
  megaphone: Megaphone,
  type: Type,
  image: Image,
  'file-text': FileText,
  list: List,
  grid: Grid,
  layers: Layers,
  heading: Heading,
  'align-left': AlignLeft,
  link: Link,
  video: Video,
  music: Music,
  map: Map,
  table: Table,
  'bar-chart': BarChart,
  'pie-chart': PieChart,
  calendar: Calendar,
  clock: Clock,
  star: Star,
  heart: Heart,
  'message-square': MessageSquare,
  mail: Mail,
  phone: Phone,
  users: Users,
  settings: Settings,
  palette: Palette,
  'pound-sterling': PoundSterling,
  code: Code,
  quote: Quote,
  separator: SeparatorHorizontal,
  'circle-dot': CircleDot,
  'layout-grid': LayoutGrid,
  'gallery-horizontal': GalleryHorizontal,
  'sliders-horizontal': SlidersHorizontal,
  'panel-left': PanelLeft,
  'panel-right': PanelRight,
  'rotate-ccw': RotateCcw,
  'rotate-cw': RotateCw,
}

/**
 * Resolves an icon name from config to a Lucide component.
 * Returns Box as the default fallback for unknown names.
 */
export function getIcon(name: string | undefined): LucideIcon {
  if (!name) return Box
  return iconRegistry[name.toLowerCase()] ?? Box
}
