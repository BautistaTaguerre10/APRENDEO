export interface User {
  id: string
  email: string
  name: string | null
  created_at: string
}

export interface Zone {
  id: string
  user_id: string
  title: string
  description: string | null
  created_at: string
}

export interface Document {
  id: string
  zone_id: string
  user_id: string
  title: string
  content: any // JSONB
  shared: boolean
  public: boolean
  created_at: string
  updated_at: string
  embedding: number[] | null
}

export interface Resource {
  id: string
  document_id: string
  type: 'link' | 'video' | 'note' | 'ia_response'
  title: string
  content_or_url: string | null
  created_at: string
}

export interface ChatMessage {
  id: string
  document_id: string
  user_id: string
  role: 'user' | 'assistant'
  content: string
  created_at: string
}

export interface Embedding {
  id: string
  document_id: string
  text_chunk: string
  embedding: number[] | null
  created_at: string
}

// Tipos para las respuestas de Supabase
export interface Database {
  public: {
    Tables: {
      users: {
        Row: User
        Insert: Omit<User, 'created_at'>
        Update: Partial<Omit<User, 'created_at'>>
      }
      zones: {
        Row: Zone
        Insert: Omit<Zone, 'id' | 'created_at'>
        Update: Partial<Omit<Zone, 'id' | 'created_at'>>
      }
      documents: {
        Row: Document
        Insert: Omit<Document, 'id' | 'created_at'>
        Update: Partial<Omit<Document, 'id' | 'created_at'>>
      }
      resources: {
        Row: Resource
        Insert: Omit<Resource, 'id' | 'created_at'>
        Update: Partial<Omit<Resource, 'id' | 'created_at'>>
      }
      chat_messages: {
        Row: ChatMessage
        Insert: Omit<ChatMessage, 'id' | 'created_at'>
        Update: Partial<Omit<ChatMessage, 'id' | 'created_at'>>
      }
      embeddings: {
        Row: Embedding
        Insert: Omit<Embedding, 'id' | 'created_at'>
        Update: Partial<Omit<Embedding, 'id' | 'created_at'>>
      }
    }
  }
}