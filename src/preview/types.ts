export interface PreviewSectionData {
  id: string
  templatePath: string
  handle: string
  values: Record<string, unknown>
}

export interface PreviewUpdateMessage {
  type: 'sek:update'
  sections: PreviewSectionData[]
  allSectionIds: string[]
}

export interface PreviewScrollMessage {
  type: 'sek:scroll'
  sectionId: string
}

export interface PreviewStatusMessage {
  type: 'sek:status'
  status: 'ready' | 'rendering' | 'error'
  error?: string
}

export type PreviewMessage = PreviewUpdateMessage | PreviewScrollMessage

export interface PreviewConfig {
  fragmentUrl: string
  postId: number
  nonce: string
  adminOrigin: string
}
