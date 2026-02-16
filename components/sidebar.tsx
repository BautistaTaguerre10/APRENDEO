"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Brain, Settings, Home, ChevronRight, LogOut, User, Sun, Moon } from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import { useTheme } from "next-themes"
import { cn } from "@/lib/utils"

interface SidebarProps {
  activeSection: string
  onSectionChange: (section: string) => void
  onMobileClose?: () => void
}

export default function Sidebar({ activeSection, onSectionChange, onMobileClose }: SidebarProps) {
  const { user, signOut } = useAuth()
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const menuItems = [
    { id: "home", label: "Inicio", icon: Home },
    { id: "settings", label: "Configuración", icon: Settings },
  ]

  const handleLogout = async () => {
    try {
      await signOut()
      window.location.href = "/login"
    } catch (error) {
      console.error("Error al cerrar sesión:", error)
      window.location.href = "/login"
    }
  }

  return (
    <div className="w-64 bg-background border-r border-border h-screen flex flex-col transition-colors duration-300">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <Brain className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-lg font-bold text-foreground">Aprendeo</h1>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-2">
        <div className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon
            const isActive = activeSection === item.id

            return (
              <Button
                key={item.id}
                variant={isActive ? "secondary" : "ghost"}
                className={cn(
                  "w-full justify-start",
                  isActive
                    ? "bg-blue-50 text-blue-700 hover:bg-blue-50 dark:bg-blue-900/20 dark:text-blue-400 dark:hover:bg-blue-900/30"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                )}
                onClick={() => {
                  onSectionChange(item.id)
                  onMobileClose?.()
                }}
              >
                <Icon className="w-4 h-4 mr-3" />
                {item.label}
                {isActive && <ChevronRight className="w-4 h-4 ml-auto" />}
              </Button>
            )
          })}
        </div>
      </nav>

      {/* User Section & Logout */}
      <div className="p-4 border-t border-border space-y-2">
        {/* Theme Toggle */}
        <div className="flex items-center justify-between px-2 py-1.5">
          <span className="text-sm font-medium text-muted-foreground">Tema</span>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="h-8 w-8 rounded-full"
            disabled={!mounted}
          >
            {mounted && theme === "dark" ? (
              <Moon className="h-4 w-4" />
            ) : (
              <Sun className="h-4 w-4" />
            )}
            <span className="sr-only">Cambiar tema</span>
          </Button>
        </div>

        {/* User Info */}
        <div className="flex items-center gap-3 p-2 rounded-lg bg-muted/50">
          <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center">
            <User className="w-4 h-4 text-muted-foreground" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground truncate">
              {user?.name || "Usuario"}
            </p>
            <p className="text-xs text-muted-foreground truncate">
              {user?.email || "usuario@email.com"}
            </p>
          </div>
        </div>

        {/* Logout Button */}
        <Button
          variant="outline"
          className="w-full justify-start text-muted-foreground hover:bg-red-50 hover:text-red-700 border-border hover:border-red-200 dark:hover:bg-red-900/20 dark:hover:border-red-900/30"
          onClick={handleLogout}
        >
          <LogOut className="w-4 h-4 mr-3" />
          Cerrar Sesión
        </Button>
      </div>
    </div>
  )
}
