import { NextRequest } from 'next/server'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export interface AuthResult {
  success: boolean
  user?: any
  error?: string
  status?: number
}

/**
 * Autentica al usuario usando el token Bearer
 */
export async function authenticateUser(request: NextRequest): Promise<AuthResult> {
  const authHeader = request.headers.get('authorization')
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return {
      success: false,
      error: 'Missing or invalid authorization header',
      status: 401
    }
  }

  const token = authHeader.substring(7)
  
  try {
    const { data: { user }, error: authError } = await supabase.auth.getUser(token)
    
    if (authError || !user) {
      return {
        success: false,
        error: 'Invalid or expired token',
        status: 401
      }
    }

    return {
      success: true,
      user
    }
  } catch (error) {
    return {
      success: false,
      error: 'Authentication failed',
      status: 500
    }
  }
}

/**
 * Obtiene estadísticas del usuario
 */
export async function getUserStats(userId: string) {
  try {
    const [documentsResult, resourcesResult] = await Promise.all([
      supabase.from('documents')
        .select('*', { count: 'exact', head: true })
        .in('zone_id', 
          supabase.from('zones').select('id').eq('user_id', userId)
        ),
      supabase.from('resources')
        .select('*', { count: 'exact', head: true })
        .in('document_id',
          supabase.from('documents')
            .select('id')
            .in('zone_id', 
              supabase.from('zones').select('id').eq('user_id', userId)
            )
        )
    ])

    return {
      documentsCount: documentsResult.count || 0,
      resourcesCount: resourcesResult.count || 0
    }
  } catch (error) {
    console.error('Error getting user stats:', error)
    throw new Error('Failed to get user statistics')
  }
}