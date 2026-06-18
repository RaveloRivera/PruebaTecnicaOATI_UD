import { AlertTriangle } from 'lucide-react'
import { Button } from './Button'
import { Card, CardContent } from './Card'

interface ErrorStateProps {
  message?: string
  onRetry?: () => void
}

export function ErrorState({ message = 'No se pudo cargar la información.', onRetry }: ErrorStateProps) {
  return (
    <div className="flex justify-center p-12">
      <Card className="w-full max-w-md">
        <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
          <AlertTriangle className="h-10 w-10 text-red-400" />
          <p className="font-medium text-surface-200">{message}</p>
          <p className="text-sm text-surface-400">
            Verifica tu conexión o intenta nuevamente en unos segundos.
          </p>
          {onRetry && (
            <Button variant="secondary" onClick={onRetry} className="mt-2">
              Reintentar
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
