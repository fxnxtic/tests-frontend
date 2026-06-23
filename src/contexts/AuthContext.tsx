import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react"
import { authApi } from "@/api/auth"
import { usersApi } from "@/api/users"
import type { UserProfile, UserRole, RegisterRequest } from "@/types/api"

interface AuthState {
  user: UserProfile | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (data: RegisterRequest) => Promise<UserProfile>
  logout: () => Promise<void>
  isAuthenticated: boolean
  role: UserRole | null
}

const AuthContext = createContext<AuthState | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem("access_token")
    const stored = localStorage.getItem("user")
    if (token && stored) {
      try {
        setUser(JSON.parse(stored))
      } catch {
        localStorage.removeItem("access_token")
        localStorage.removeItem("refresh_token")
        localStorage.removeItem("user")
      }
    }
    setIsLoading(false)
  }, [])

  const setProfile = useCallback((profile: UserProfile) => {
    localStorage.setItem("user", JSON.stringify(profile))
    setUser(profile)
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const res = await authApi.login({ email, password })
    localStorage.setItem("access_token", res.access_token)
    localStorage.setItem("refresh_token", res.refresh_token)

    const payload = JSON.parse(atob(res.access_token.split(".")[1]))
    const userId: string = payload.sub
    const role: UserRole = payload.role

    let profile: UserProfile
    try {
      const userView = await usersApi.get(userId)
      profile = {
        id_: userView.id_,
        email: userView.email,
        full_name: userView.full_name,
        role: userView.role,
      }
    } catch {
      profile = { id_: userId, email, full_name: "", role }
    }
    setProfile(profile)
  }, [setProfile])

  const register = useCallback(async (data: RegisterRequest) => {
    const res = await authApi.register(data)
    const profile = res.user

    const loginRes = await authApi.login({ email: data.email, password: data.password })
    localStorage.setItem("access_token", loginRes.access_token)
    localStorage.setItem("refresh_token", loginRes.refresh_token)
    setProfile(profile)
    return profile
  }, [setProfile])

  const logout = useCallback(async () => {
    const refreshToken = localStorage.getItem("refresh_token")
    if (refreshToken) {
      try {
        await authApi.logout({ refresh_token: refreshToken })
      } catch {}
    }
    localStorage.removeItem("access_token")
    localStorage.removeItem("refresh_token")
    localStorage.removeItem("user")
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login,
        register,
        logout,
        isAuthenticated: !!user,
        role: user?.role ?? null,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within AuthProvider")
  return ctx
}
