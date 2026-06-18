import axios from 'axios'
import type { ApiErrorBody } from '@/api/types'

export function getApiErrorMessage(error: unknown, fallback = 'Ocurrió un error inesperado.'): string {
  if (axios.isAxiosError<ApiErrorBody>(error)) {
    if (!error.response) {
      return 'No se pudo conectar con el servidor. Verifica tu conexión e inténtalo de nuevo.'
    }
    if (error.response.data?.message) {
      return error.response.data.message
    }
    if (error.response.status === 401) {
      return 'Usuario o contraseña incorrectos.'
    }
  }
  return fallback
}
