"use client"
import { useRouter } from "next/navigation"
import { useEffect } from "react"

export default function DocumentIndexRedirect() {
  const router = useRouter()
  useEffect(() => {
    router.replace("/dashboard")
  }, [router])
  return (
    <div className="flex items-center justify-center h-screen bg-slate-50">
      <div className="text-center">
        <h1 className="text-xl font-semibold text-slate-900 mb-2">Redirigiendo...</h1>
        <p className="text-slate-600 mb-4">Estás siendo redirigido al dashboard.</p>
      </div>
    </div>
  )
}