export interface ClipboardEntry {
  id: number
  user_id: number
  section_handle: string
  section_data: Record<string, unknown>
  created_at: string
}
