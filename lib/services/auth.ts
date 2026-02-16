import { supabase } from '../supabase'
import { User } from '@/types/database'

export const authService = {
  // Obtener el usuario actual
  async getCurrentUser(): Promise<User | null> {
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) return null

    // Obtener datos adicionales del usuario desde la tabla users
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', user.id)

    if (error) {
      console.error('Error fetching user data:', error)
      throw new Error(`Error fetching user data: ${error.message}`)
    }

    // Si no se encuentra ningún dato, o si data es un array vacío, retornar null
    if (!data || data.length === 0) {
      return null
    }

    // Si se encuentra un usuario, retornar el primer elemento (asumiendo que el ID es único)
    return data[0]
  },

  // Iniciar sesión con email y contraseña
  async signIn(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      console.error('Error signing in:', error)
      throw error
    }

    return data
  },

  // Registrarse con email y contraseña
  async signUp(email: string, password: string, name: string) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name,
        },
      },
    })

    if (error) {
      console.error('Error signing up:', error)
      throw error
    }

    // Crear registro en la tabla users
    if (data.user) {
      await this.createUserProfile(data.user.id, email, name)
    }

    return data
  },

  // Crear perfil de usuario en la tabla users
  async createUserProfile(userId: string, email: string, name: string): Promise<User> {
    const { data, error } = await supabase
      .from('users')
      .insert({
        id: userId,
        email,
        name,
      })
      .select()

    if (error) {
      console.error('Error creating user profile:', error)
      throw error
    }

    if (!data || data.length === 0) {
      throw new Error('User profile not created: No data returned from insert operation.')
    }

    return data[0]
  },

  // Cerrar sesión
  async signOut() {
    const { error } = await supabase.auth.signOut()
    
    if (error) {
      console.error('Error signing out:', error)
      throw error
    }
  },

  // Obtener token de acceso
  async getAccessToken(): Promise<string | null> {
    const { data: { session } } = await supabase.auth.getSession()
    return session?.access_token || null
  },

  // Escuchar cambios en la autenticación
  onAuthStateChange(callback: (user: User | null) => void) {
    return supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        const userData = await this.getCurrentUser()
        callback(userData)
      } else {
        callback(null)
      }
    })
  }
}