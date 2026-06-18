import { useState, type FormEvent } from 'react'
import { Trophy } from 'lucide-react'
import { useAuth } from './useAuth'
import { useToast } from '@/components/toast/useToast'
import { getApiErrorMessage } from '@/lib/apiError'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'

export function LoginPage() {
  const { login, isAuthenticated, username, logout } = useAuth()
  const { showToast } = useToast()
  const [usernameInput, setUsernameInput] = useState('admin')
  const [password, setPassword] = useState('admin123')
  const [loading, setLoading] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setLoading(true)
    setFormError(null)
    try {
      await login(usernameInput, password)
      showToast('Sesión iniciada correctamente', 'success')
    } catch (error) {
      const message = getApiErrorMessage(error, 'Usuario o contraseña incorrectos.')
      setFormError(message)
      showToast(message, 'error')
    } finally {
      setLoading(false)
    }
  }

  if (isAuthenticated) {
    return (
      <div className="flex justify-center p-8">
        <Card className="w-full max-w-sm">
          <CardContent className="flex flex-col gap-4">
            <p className="text-surface-100">
              Sesión activa como <strong className="text-brand-400">{username}</strong>
            </p>
            <Button variant="secondary" onClick={logout}>
              Cerrar sesión
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-6 p-8 pt-16">
      <div className="relative flex flex-col items-center gap-2">
        <div
          className="pointer-events-none absolute -top-6 h-24 w-24 rounded-full bg-gold-400/20 blur-2xl"
          aria-hidden="true"
        />
        <Trophy className="relative h-12 w-12 text-gold-400 drop-shadow-[0_0_12px_rgba(251,191,36,0.5)]" />
        <h1 className="font-display text-3xl font-bold uppercase tracking-wide text-surface-50">
          Cuadrangular<span className="text-brand-400">API</span>
        </h1>
      </div>

      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Iniciar sesión</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Input
              id="login-username"
              label="Usuario"
              value={usernameInput}
              onChange={(e) => setUsernameInput(e.target.value)}
              autoComplete="username"
            />
            <Input
              id="login-password"
              label="Contraseña"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              error={formError ?? undefined}
            />
            <Button type="submit" isLoading={loading} className="mt-1 w-full">
              Ingresar
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
