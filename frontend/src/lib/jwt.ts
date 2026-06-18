export interface DecodedToken {
  exp?: number
  unique_name?: string
  name?: string
  [key: string]: unknown
}

export function decodeJwt(token: string): DecodedToken | null {
  try {
    const payload = token.split('.')[1]
    const normalized = payload.replace(/-/g, '+').replace(/_/g, '/')
    return JSON.parse(atob(normalized)) as DecodedToken
  } catch {
    return null
  }
}

export function isTokenExpired(token: string): boolean {
  const decoded = decodeJwt(token)
  if (!decoded?.exp) return true
  return decoded.exp * 1000 < Date.now()
}
