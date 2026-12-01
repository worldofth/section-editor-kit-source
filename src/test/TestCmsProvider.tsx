import type { ReactNode } from 'react'
import {
  CmsContext,
  type CmsContextValue,
  type MediaPickerConfig,
  type MediaAttachment,
  type CmsCapabilities,
} from '@/contexts/CmsContext'

const NOOP = () => {}

const DEFAULT_CMS_VALUE: CmsContextValue = {
  apiFetch: () => Promise.reject(new Error('CMS not available')),
  openMediaPicker: () => Promise.reject(new Error('CMS not available')),
  editor: {
    initialize: NOOP,
    remove: NOOP,
    getContent: () => '',
  },
  capabilities: {
    upload_files: false,
    edit_theme_options: false,
    list_users: false,
    edit_posts: false,
  },
  available: {
    media: false,
    editor: false,
  },
  postId: 1,
  adminUrl: '/wp-admin/',
  extensions: {},
  googleMapsKey: 'test-google-maps-key',
  googleMapsMapId: 'test-google-maps-map-id',
}

interface TestCmsProviderProps {
  children: ReactNode
  apiFetch?: CmsContextValue['apiFetch']
  openMediaPicker?: (config: MediaPickerConfig) => Promise<MediaAttachment | MediaAttachment[] | null>
  editor?: Partial<CmsContextValue['editor']>
  capabilities?: Partial<CmsCapabilities>
  available?: Partial<CmsContextValue['available']>
  postId?: number
  adminUrl?: string
  extensions?: Record<string, unknown>
  googleMapsKey?: string
  googleMapsMapId?: string
}

export function TestCmsProvider({
  children,
  apiFetch,
  openMediaPicker,
  editor,
  capabilities,
  available,
  postId,
  adminUrl,
  extensions,
  googleMapsKey,
  googleMapsMapId,
}: TestCmsProviderProps) {
  const value: CmsContextValue = {
    apiFetch: apiFetch ?? DEFAULT_CMS_VALUE.apiFetch,
    openMediaPicker: openMediaPicker ?? DEFAULT_CMS_VALUE.openMediaPicker,
    editor: { ...DEFAULT_CMS_VALUE.editor, ...editor },
    capabilities: { ...DEFAULT_CMS_VALUE.capabilities, ...capabilities },
    available: { ...DEFAULT_CMS_VALUE.available, ...available },
    postId: postId ?? DEFAULT_CMS_VALUE.postId,
    adminUrl: adminUrl ?? DEFAULT_CMS_VALUE.adminUrl,
    extensions: extensions ?? DEFAULT_CMS_VALUE.extensions,
    googleMapsKey: googleMapsKey ?? DEFAULT_CMS_VALUE.googleMapsKey,
    googleMapsMapId: googleMapsMapId ?? DEFAULT_CMS_VALUE.googleMapsMapId,
  }

  return <CmsContext.Provider value={value}>{children}</CmsContext.Provider>
}
