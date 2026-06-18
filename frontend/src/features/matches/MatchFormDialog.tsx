import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Dialog } from '@/components/ui/Dialog'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { DatePicker } from '@/components/ui/DatePicker'
import { matchFormSchema, type MatchFormValues } from './matchSchema'
import type { Match, Team } from '@/api/types'

interface MatchFormDialogProps {
  open: boolean
  match?: Match | null
  teams: Team[]
  isSubmitting: boolean
  apiError: string | null
  onSubmit: (values: MatchFormValues) => void
  onClose: () => void
}

const today = new Date().toISOString().slice(0, 10)

function toDateInputValue(iso: string) {
  return iso.slice(0, 10)
}

export function MatchFormDialog({
  open,
  match,
  teams,
  isSubmitting,
  apiError,
  onSubmit,
  onClose,
}: MatchFormDialogProps) {
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<MatchFormValues>({
    resolver: zodResolver(matchFormSchema),
    defaultValues: {
      localId: match?.localId ?? 0,
      visitanteId: match?.visitanteId ?? 0,
      golesLocal: match?.golesLocal ?? 0,
      golesVisitante: match?.golesVisitante ?? 0,
      fecha: match ? toDateInputValue(match.fecha) : today,
    },
  })

  const localId = watch('localId')
  const visitanteId = watch('visitanteId')

  useEffect(() => {
    if (open) {
      reset({
        localId: match?.localId ?? 0,
        visitanteId: match?.visitanteId ?? 0,
        golesLocal: match?.golesLocal ?? 0,
        golesVisitante: match?.golesVisitante ?? 0,
        fecha: match ? toDateInputValue(match.fecha) : today,
      })
    }
  }, [open, match, reset])

  useEffect(() => {
    if (apiError) {
      setError('visitanteId', { type: 'server', message: apiError })
    } else {
      clearErrors('visitanteId')
    }
  }, [apiError, setError, clearErrors])

  return (
    <Dialog open={open} onClose={onClose} title={match ? 'Editar partido' : 'Nuevo partido'}>
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3">
          <Select
            id="match-localId"
            label="Equipo local"
            error={errors.localId?.message}
            {...register('localId', { setValueAs: (v) => Number(v) })}
          >
            <option value={0} disabled>
              Selecciona
            </option>
            {teams
              .filter((team) => String(team.id) !== String(visitanteId))
              .map((team) => (
                <option key={team.id} value={team.id}>
                  {team.nombre}
                </option>
              ))}
          </Select>
          <Select
            id="match-visitanteId"
            label="Equipo visitante"
            error={errors.visitanteId?.message}
            {...register('visitanteId', { setValueAs: (v) => Number(v) })}
          >
            <option value={0} disabled>
              Selecciona
            </option>
            {teams
              .filter((team) => String(team.id) !== String(localId))
              .map((team) => (
                <option key={team.id} value={team.id}>
                  {team.nombre}
                </option>
              ))}
          </Select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Input
            id="match-golesLocal"
            label="Goles local"
            type="number"
            min={0}
            error={errors.golesLocal?.message}
            {...register('golesLocal', { valueAsNumber: true })}
          />
          <Input
            id="match-golesVisitante"
            label="Goles visitante"
            type="number"
            min={0}
            error={errors.golesVisitante?.message}
            {...register('golesVisitante', { valueAsNumber: true })}
          />
        </div>
        <DatePicker
          id="match-fecha"
          label="Fecha del partido"
          max={today}
          error={errors.fecha?.message}
          {...register('fecha')}
        />
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            {match ? 'Guardar cambios' : 'Crear partido'}
          </Button>
        </div>
      </form>
    </Dialog>
  )
}
