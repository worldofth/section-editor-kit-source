import { createContext, useContext } from 'react'

export interface MediaPickerConfig {
  title: string
  type?: string
  multiple: boolean
  buttonText: string
}

export interface MediaAttachment {
  id: number
  url: string
  filename: string
  mime: string
  filesize: string
  icon: string
}

export interface ImageAttachment extends MediaAttachment {
  alt: string
  thumbnail: string
  width?: number
  height?: number
}

export interface SearchOptions {
  _fields?: string
  per_page?: number
  subtype?: string
}

export interface SearchResult {
  id: number
  title: string
  type?: string
  status?: string
  url?: string
  name?: string
  slug?: string
  parent?: number
  avatar?: string
  taxonomy?: string
  locations?: string[]
}

export interface OEmbedResult {
  html: string
  provider_name: string
  type: string
  title: string
  thumbnail_url?: string
}

export interface RichTextSettings {
  toolbar?: string
  onContentChange?: (content: string) => void
  initialValue?: string
  [key: string]: unknown
}

export interface CmsCapabilities {
  upload_files: boolean
  edit_theme_options: boolean
  list_users: boolean
  edit_posts: boolean
}

export interface CmsData {
  postId: number
  restUrl: string
  /** WordPress admin URL base, e.g. "https://example.com/wp-admin/" or "/wp/wp-admin/"
   *  on Bedrock-style installs. Sourced from PHP `admin_url()`. Always has a trailing
   *  slash. Use this to build admin links from React; never hardcode "/wp-admin/". */
  adminUrl: string
  nonce: string
  capabilities: CmsCapabilities
  /** Extension records keyed by extension name, answered by the PHP `sekeditor/editor_extensions`
   *  filter. Opaque to free code; a feature reads its own key through a narrow helper. */
  extensions: Record<string, unknown>
  /** Google Maps API key from the editable Settings API option. Always present; empty string when unset. */
  googleMapsKey: string
  /** Google Maps vector Map ID from the editable Settings API option. Always present; empty string when unset. */
  googleMapsMapId: string
}

export interface CmsContextValue {
  apiFetch: (pathOrOptions: string | { path: string; method?: string; data?: unknown; parse?: boolean }) => Promise<unknown>
  openMediaPicker: (config: MediaPickerConfig) => Promise<MediaAttachment | MediaAttachment[] | null>
  editor: {
    initialize: (id: string, settings: RichTextSettings) => void
    remove: (id: string) => void
    getContent: (id: string) => string
  }
  capabilities: CmsCapabilities
  available: {
    media: boolean
    editor: boolean
  }
  /** The WordPress post ID being edited. 0 when no post is associated (the config editor, or an extension's own edit screen). */
  postId: number
  /** WordPress admin URL base, with trailing slash. Use to build admin links. */
  adminUrl: string
  /** Extension records keyed by extension name (see CmsData.extensions). `{}` when none answered. */
  extensions: Record<string, unknown>
  /** Google Maps API key from the editable Settings API option. Always present; empty string when unset. */
  googleMapsKey: string
  /** Google Maps vector Map ID from the editable Settings API option. Always present; empty string when unset. */
  googleMapsMapId: string
}

export const CmsContext = createContext<CmsContextValue | null>(null)

export function useCms(): CmsContextValue {
  const context = useContext(CmsContext)
  if (!context) {
    throw new Error('useCms must be used within a CmsProvider')
  }
  return context
}

export function useCmsCapabilities(): CmsCapabilities {
  return useCms().capabilities
}
