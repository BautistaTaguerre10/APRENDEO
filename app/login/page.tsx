"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Brain, Mail, Eye, EyeOff, BookOpen, Zap, Users } from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [isSignUp, setIsSignUp] = useState(false)
  const [name, setName] = useState("")
  
  const { signIn, signUp } = useAuth()
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      if (isSignUp) {
        await signUp(email, password, name)
      } else {
        await signIn(email, password)
      }
      router.push("/dashboard")
    } catch (error: any) {
      setError(error.message || "Ocurrió un error")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-4xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-center">
          {/* Formulario de Login/Registro */}
          <Card className="border-0 shadow-xl bg-white/80 backdrop-blur-sm order-2 lg:order-1">
            <CardHeader className="text-center pb-4 sm:pb-6 px-4 sm:px-6">
              <CardTitle className="text-xl sm:text-2xl font-bold text-slate-900">
                {isSignUp ? "Crear Cuenta" : "Iniciar Sesión"}
              </CardTitle>
              <CardDescription className="text-slate-600 text-sm sm:text-base">
                {isSignUp 
                  ? "Crea tu espacio de aprendizaje personalizado" 
                  : "Bienvenido/a de nuevo."
                }
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 sm:space-y-6 px-4 sm:px-6 lg:px-8 pb-6 sm:pb-8">
              <form onSubmit={handleSubmit} className="space-y-4">
                {isSignUp && (
                                  <div className="space-y-2">
                  <label htmlFor="name" className="text-sm font-medium text-slate-700">
                    Nombre completo
                  </label>
                  <Input
                    id="name"
                    type="text"
                    placeholder="Tu nombre"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="h-11 sm:h-12 border-slate-200 focus:border-indigo-500 focus:ring-indigo-500"
                  />
                </div>
              )}

              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-medium text-slate-700">
                  Email
                </label>
                <Input
                  id="email"
                  type="email"
                  placeholder="tu@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="h-11 sm:h-12 border-slate-200 focus:border-indigo-500 focus:ring-indigo-500"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="password" className="text-sm font-medium text-slate-700">
                  Contraseña
                </label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="h-11 sm:h-12 border-slate-200 focus:border-indigo-500 focus:ring-indigo-500 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {!isSignUp && (
                  <div className="text-right">
                    <button type="button" className="text-xs sm:text-sm text-indigo-600 hover:text-indigo-700">
                      ¿Olvidaste tu contraseña?
                    </button>
                  </div>
                )}
              </div>

              {error && (
                <div className="text-red-600 text-sm bg-red-50 p-3 rounded-md border border-red-200">
                  {error}
                </div>
              )}

              <Button 
                type="submit"
                disabled={loading}
                className="w-full h-11 sm:h-12 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm sm:text-base"
              >
                {loading ? "Cargando..." : (isSignUp ? "Crear Cuenta" : "Iniciar Sesión")}
              </Button>
            </form>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-slate-200" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-2 text-slate-500">O continúa con</span>
              </div>
            </div>

            <Button variant="outline" className="w-full h-11 sm:h-12 border-slate-200 hover:bg-slate-50 bg-white">
              <Mail className="w-4 h-4 mr-2" />
              <span className="hidden sm:inline">Continuar con Google</span>
              <span className="sm:hidden">Google</span>
            </Button>

            <div className="text-center text-xs sm:text-sm text-slate-600">
              {isSignUp ? "¿Ya tienes cuenta?" : "¿No tienes cuenta?"}{" "}
              <button
                onClick={() => setIsSignUp(!isSignUp)}
                className="text-indigo-600 hover:text-indigo-700 font-medium"
              >
                {isSignUp ? "Inicia sesión aquí" : "Regístrate aquí"}
              </button>
            </div>
            </CardContent>
          </Card>

          {/* Sección Promocional */}
          <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-2xl p-6 sm:p-8 lg:p-12 text-white text-center lg:text-left order-1 lg:order-2">
            <div className="flex flex-col items-center lg:items-start space-y-4 sm:space-y-6">
              {/* Logo */}
              <div className="w-12 h-12 sm:w-16 sm:h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                <Brain className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
              </div>

              {/* Título */}
              <div>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-3 sm:mb-4">
                  Bienvenido a Aprendeo
                </h1>
                <p className="text-sm sm:text-lg text-indigo-100 leading-relaxed">
                  Organiza tu conocimiento y aprende de manera eficiente con ayuda de IA. 
                  Crea zonas de estudio, documentos inteligentes y obtén respuestas instantáneas.
                </p>
              </div>

              {/* Características */}
              <div className="space-y-3 sm:space-y-4 w-full">
                <div className="flex items-center space-x-2 sm:space-x-3">
                  <div className="w-6 h-6 sm:w-8 sm:h-8 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0">
                    <BookOpen className="w-3 h-3 sm:w-4 sm:h-4" />
                  </div>
                  <span className="text-xs sm:text-sm lg:text-base text-indigo-100">Organiza tu conocimiento por temas</span>
                </div>
                <div className="flex items-center space-x-2 sm:space-x-3">
                  <div className="w-6 h-6 sm:w-8 sm:h-8 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Zap className="w-3 h-3 sm:w-4 sm:h-4" />
                  </div>
                  <span className="text-xs sm:text-sm lg:text-base text-indigo-100">Chat IA para resolver dudas</span>
                </div>
                <div className="flex items-center space-x-2 sm:space-x-3">
                  <div className="w-6 h-6 sm:w-8 sm:h-8 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Users className="w-3 h-3 sm:w-4 sm:h-4" />
                  </div>
                  <span className="text-xs sm:text-sm lg:text-base text-indigo-100">Comparte y colabora con otros</span>
                </div>
              </div>

              {/* Botón de registro */}
              <Button 
                variant="outline" 
                className="w-full lg:w-auto bg-white/10 border-white/30 text-white hover:bg-white/20 backdrop-blur-sm h-10 sm:h-11"
                onClick={() => setIsSignUp(true)}
              >
                <span className="text-sm sm:text-base">Regístrate Gratis</span>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
