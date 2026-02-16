export interface Resource {
  id: string
  title: string
  content_or_url: string | null
  type: 'link' | 'video' | 'note' | 'ia_response'
  document_id: string
  created_at: string
}

export interface HintsPanelProps {
  documentId: string
}

export interface NewResourceData {
  title: string
  content_or_url: string
  type: Resource['type']
}