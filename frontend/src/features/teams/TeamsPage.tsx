import { useMemo, useState } from 'react'
import { Pencil, Plus, Trash2, Users } from 'lucide-react'
import { useAuth } from '@/features/auth/useAuth'
import { useMatches } from '@/features/matches/hooks'
import { useToast } from '@/components/toast/useToast'
import { getApiErrorMessage } from '@/lib/apiError'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { ErrorState } from '@/components/ui/ErrorState'
import { Skeleton } from '@/components/ui/Skeleton'
import { useCreateTeam, useDeleteTeam, useTeams, useUpdateTeam } from './hooks'
import { TeamFormDialog } from './TeamFormDialog'
import type { Team } from '@/api/types'
import type { TeamFormValues } from './teamSchema'

const MAX_TEAMS = 4

const BADGE_PALETTE = [
  'bg-brand-500/15 text-brand-400 ring-brand-500/30',
  'bg-gold-400/15 text-gold-400 ring-gold-400/30',
  'bg-sky-500/15 text-sky-400 ring-sky-500/30',
  'bg-fuchsia-500/15 text-fuchsia-400 ring-fuchsia-500/30',
]

function badgeStyleFor(id: number) {
  return BADGE_PALETTE[id % BADGE_PALETTE.length]
}

export function TeamsPage() {
  const { isAuthenticated } = useAuth()
  const { showToast } = useToast()
  const { data, isLoading, isError, refetch } = useTeams(1, MAX_TEAMS)
  const { data: matchesData } = useMatches(1, 100)
  const createTeam = useCreateTeam()
  const updateTeam = useUpdateTeam()
  const deleteTeam = useDeleteTeam()

  const [formOpen, setFormOpen] = useState(false)
  const [editingTeam, setEditingTeam] = useState<Team | null>(null)
  const [formApiError, setFormApiError] = useState<string | null>(null)
  const [deletingTeam, setDeletingTeam] = useState<Team | null>(null)

  const teams = data?.items ?? []

  const teamIdsWithMatches = useMemo(() => {
    const ids = new Set<number>()
    for (const match of matchesData?.items ?? []) {
      ids.add(match.localId)
      ids.add(match.visitanteId)
    }
    return ids
  }, [matchesData])

  function openCreateForm() {
    setEditingTeam(null)
    setFormApiError(null)
    setFormOpen(true)
  }

  function openEditForm(team: Team) {
    setEditingTeam(team)
    setFormApiError(null)
    setFormOpen(true)
  }

  async function handleFormSubmit(values: TeamFormValues) {
    setFormApiError(null)
    try {
      if (editingTeam) {
        await updateTeam.mutateAsync({ id: editingTeam.id, dto: values })
        showToast('Equipo actualizado correctamente', 'success')
      } else {
        await createTeam.mutateAsync(values)
        showToast('Equipo creado correctamente', 'success')
      }
      setFormOpen(false)
    } catch (error) {
      setFormApiError(getApiErrorMessage(error, 'No se pudo guardar el equipo.'))
    }
  }

  async function handleConfirmDelete() {
    if (!deletingTeam) return
    try {
      await deleteTeam.mutateAsync(deletingTeam.id)
      showToast('Equipo eliminado correctamente', 'success')
      setDeletingTeam(null)
    } catch (error) {
      showToast(getApiErrorMessage(error, 'No se pudo eliminar el equipo.'), 'error')
      setDeletingTeam(null)
    }
  }

  const canAddMore = teams.length < MAX_TEAMS

  if (isError) {
    return <ErrorState message="No se pudieron cargar los equipos." onRetry={() => refetch()} />
  }

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <Skeleton className="h-6 w-24" />
            <Skeleton className="mt-2 h-4 w-36" />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: MAX_TEAMS }).map((_, index) => (
            <Card key={index}>
              <CardContent className="flex flex-col gap-3">
                <Skeleton className="h-5 w-28" />
                <Skeleton className="h-9 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="p-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold uppercase tracking-wide text-surface-50">Equipos</h1>
          <p className="text-sm text-surface-400">
            {teams.length} / {MAX_TEAMS} equipos registrados
          </p>
        </div>
        {isAuthenticated && (
          <Button
            onClick={openCreateForm}
            disabled={!canAddMore}
            title={!canAddMore ? 'Ya existen 4 equipos registrados' : undefined}
          >
            <Plus className="h-4 w-4" />
            Agregar equipo
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {teams.map((team) => {
          const hasMatches = teamIdsWithMatches.has(team.id)
          return (
            <Card key={team.id} className="glow-brand-hover">
              <CardContent className="flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ring-1 ${badgeStyleFor(team.id)}`}
                  >
                    {team.nombre.charAt(0).toUpperCase()}
                  </div>
                  <span className="font-display text-lg font-semibold text-surface-50">{team.nombre}</span>
                </div>
                {isAuthenticated && (
                  <div className="flex gap-2">
                    <Button variant="secondary" className="flex-1" onClick={() => openEditForm(team)}>
                      <Pencil className="h-3.5 w-3.5" />
                      Editar
                    </Button>
                    <Button
                      variant="danger"
                      className="flex-1"
                      disabled={hasMatches}
                      title={hasMatches ? 'No se puede eliminar: tiene partidos registrados' : undefined}
                      onClick={() => setDeletingTeam(team)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Eliminar
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          )
        })}

        {Array.from({ length: MAX_TEAMS - teams.length }).map((_, index) => (
          <Card key={`empty-${index}`} className="border-dashed bg-surface-800/40">
            <CardContent className="flex h-full flex-col items-center justify-center gap-2 py-8 text-surface-400">
              <Users className="h-6 w-6" />
              <span className="text-sm">Slot vacío</span>
            </CardContent>
          </Card>
        ))}
      </div>

      <TeamFormDialog
        open={formOpen}
        team={editingTeam}
        isSubmitting={createTeam.isPending || updateTeam.isPending}
        apiError={formApiError}
        onSubmit={handleFormSubmit}
        onClose={() => setFormOpen(false)}
      />

      <ConfirmDialog
        open={Boolean(deletingTeam)}
        title="Eliminar equipo"
        description={`¿Estás seguro de que deseas eliminar a "${deletingTeam?.nombre}"? Esta acción no se puede deshacer.`}
        isLoading={deleteTeam.isPending}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingTeam(null)}
      />
    </div>
  )
}
