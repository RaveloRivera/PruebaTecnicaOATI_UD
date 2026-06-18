import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { login as loginRequest } from '@/api/auth'
import { clearSession, getToken, setToken as persistToken } from '@/lib/authStorage'
import { decodeJwt, isTokenExpired } from '@/lib/jwt'
import { AuthContext, type AuthContextValue } from './auth-context'

function readValidToken(): string | null {
  const stored = getToken()
  if (!stored) return null
  if (isTokenExpired(stored)) {
    clearSession()
    return null
  }
  return stored
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setTokenState] = useState<string | null>(readValidToken)

  const username = useMemo(() => {
    if (!token) return null
    const decoded = decodeJwt(token)
    return (decoded?.unique_name as string | undefined) ?? (decoded?.name as string | undefined) ?? null
  }, [token])

  useEffect(() => {
    if (!token) return

    const decoded = decodeJwt(token)
    if (!decoded?.exp) return

    const msUntilExpiry = decoded.exp * 1000 - Date.now()
    const timeoutId = setTimeout(() => {
      clearSession()
      setTokenState(null)
    }, Math.max(msUntilExpiry, 0))

    return () => clearTimeout(timeoutId)
  }, [token])

  async function login(usernameInput: string, password: string) {
    const response = await loginRequest({ username: usernameInput, password })
    persistToken(response.token)
    setTokenState(response.token)
  }

  function logout() {
    clearSession()
    setTokenState(null)
  }

  const value: AuthContextValue = {
    token,
    username,
    isAuthenticated: Boolean(token),
    login,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
