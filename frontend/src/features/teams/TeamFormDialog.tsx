import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Dialog } from '@/components/ui/Dialog'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { teamFormSchema, type TeamFormValues } from './teamSchema'
import type { Team } from '@/api/types'

interface TeamFormDialogProps {
  open: boolean
  team?: Team | null
  isSubmitting: boolean
  apiError: string | null
  onSubmit: (values: TeamFormValues) => void
  onClose: () => void
}

export function TeamFormDialog({ open, team, isSubmitting, apiError, onSubmit, onClose }: TeamFormDialogProps) {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<TeamFormValues>({
    resolver: zodResolver(teamFormSchema),
    defaultValues: { nombre: team?.nombre ?? '' },
  })

  useEffect(() => {
    if (open) {
      reset({ nombre: team?.nombre ?? '' })
    }
  }, [open, team, reset])

  useEffect(() => {
    if (apiError) {
      setError('nombre', { type: 'server', message: apiError })
    } else {
      clearErrors('nombre')
    }
  }, [apiError, setError, clearErrors])

  return (
    <Dialog open={open} onClose={onClose} title={team ? 'Editar equipo' : 'Nuevo equipo'}>
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
        <Input
          id="team-nombre"
          label="Nombre del equipo"
          placeholder="Ej. Santa Fe"
          maxLength={100}
          error={errors.nombre?.message}
          {...register('nombre')}
        />
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            {team ? 'Guardar cambios' : 'Crear equipo'}
          </Button>
        </div>
      </form>
    </Dialog>
  )
}
