import type { ClipboardEntry } from '@/types/clipboard'

type ApiFetch = (opts: { path: string; method?: string; data?: unknown }) => Promise<unknown>

export async function copy(
  apiFetch: ApiFetch,
  sectionHandle: string,
  sectionData: Record<string, unknown>,
): Promise<ClipboardEntry> {
  const result = await apiFetch({
    path: '/sekeditor/v1/clipboard',
    method: 'POST',
    data: {
      section_handle: sectionHandle,
      section_data: sectionData,
    },
  })
  return result as ClipboardEntry
}

export async function list(apiFetch: ApiFetch): Promise<ClipboardEntry[]> {
  const result = await apiFetch({ path: '/sekeditor/v1/clipboard', method: 'GET' })
  return result as ClipboardEntry[]
}

export async function remove(apiFetch: ApiFetch, id: number): Promise<void> {
  await apiFetch({ path: `/sekeditor/v1/clipboard/${id}`, method: 'DELETE' })
}
