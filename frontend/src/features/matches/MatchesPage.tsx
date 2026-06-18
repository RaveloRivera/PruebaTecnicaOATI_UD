import { useMemo, useState } from 'react'
import { CalendarDays, Pencil, Plus, Trash2 } from 'lucide-react'
import { useAuth } from '@/features/auth/useAuth'
import { useTeams } from '@/features/teams/hooks'
import { useToast } from '@/components/toast/useToast'
import { getApiErrorMessage } from '@/lib/apiError'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Select'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { ErrorState } from '@/components/ui/ErrorState'
import { Skeleton } from '@/components/ui/Skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableEmptyState,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/Table'
import { useCreateMatch, useDeleteMatch, useMatches, useUpdateMatch, useUpdateMatchScore } from './hooks'
import { MatchFormDialog } from './MatchFormDialog'
import { MatchScoreCell } from './MatchScoreCell'
import type { Match } from '@/api/types'
import type { MatchFormValues } from './matchSchema'

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' })
}

export function MatchesPage() {
  const { isAuthenticated } = useAuth()
  const { showToast } = useToast()
  const { data: matchesData, isLoading, isError, refetch } = useMatches(1, 100)
  const { data: teamsData } = useTeams(1, 100)
  const createMatch = useCreateMatch()
  const updateMatch = useUpdateMatch()
  const updateScore = useUpdateMatchScore()
  const deleteMatch = useDeleteMatch()

  const [formOpen, setFormOpen] = useState(false)
  const [editingMatch, setEditingMatch] = useState<Match | null>(null)
  const [formApiError, setFormApiError] = useState<string | null>(null)
  const [deletingMatch, setDeletingMatch] = useState<Match | null>(null)
  const [teamFilter, setTeamFilter] = useState('')

  const teams = useMemo(() => teamsData?.items ?? [], [teamsData])
  const teamNameById = useMemo(() => {
    const map = new Map<number, string>()
    for (const team of teams) map.set(team.id, team.nombre)
    return map
  }, [teams])

  const matches = useMemo(() => matchesData?.items ?? [], [matchesData])
  const filteredMatches = useMemo(() => {
    if (!teamFilter) return matches
    const filterId = Number(teamFilter)
    return matches.filter((m) => m.localId === filterId || m.visitanteId === filterId)
  }, [matches, teamFilter])

  function openCreateForm() {
    setEditingMatch(null)
    setFormApiError(null)
    setFormOpen(true)
  }

  function openEditForm(match: Match) {
    setEditingMatch(match)
    setFormApiError(null)
    setFormOpen(true)
  }

  async function handleFormSubmit(values: MatchFormValues) {
    setFormApiError(null)
    try {
      if (editingMatch) {
        await updateMatch.mutateAsync({ id: editingMatch.id, dto: values })
        showToast('Partido actualizado correctamente', 'success')
      } else {
        await createMatch.mutateAsync(values)
        showToast('Partido creado correctamente', 'success')
      }
      setFormOpen(false)
    } catch (error) {
      setFormApiError(getApiErrorMessage(error, 'No se pudo guardar el partido.'))
    }
  }

  async function handleScoreSave(match: Match, golesLocal: number, golesVisitante: number) {
    try {
      await updateScore.mutateAsync({ id: match.id, dto: { golesLocal, golesVisitante } })
      showToast('Marcador actualizado', 'success')
    } catch (error) {
      showToast(getApiErrorMessage(error, 'No se pudo actualizar el marcador.'), 'error')
    }
  }

  async function handleConfirmDelete() {
    if (!deletingMatch) return
    try {
      await deleteMatch.mutateAsync(deletingMatch.id)
      showToast('Partido eliminado correctamente', 'success')
      setDeletingMatch(null)
    } catch (error) {
      showToast(getApiErrorMessage(error, 'No se pudo eliminar el partido.'), 'error')
      setDeletingMatch(null)
    }
  }

  if (isError) {
    return <ErrorState message="No se pudieron cargar los partidos." onRetry={() => refetch()} />
  }

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="mb-6 flex items-center justify-between">
          <Skeleton className="h-6 w-28" />
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Local</TableHead>
              <TableHead>Marcador</TableHead>
              <TableHead>Visitante</TableHead>
              <TableHead>Fecha</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: 4 }).map((_, index) => (
              <TableRow key={index}>
                <TableCell>
                  <Skeleton className="h-4 w-24" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-4 w-16" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-4 w-24" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-4 w-20" />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    )
  }

  return (
    <div className="p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold uppercase tracking-wide text-surface-50">Partidos</h1>
          <p className="text-sm text-surface-400">{matches.length} partidos registrados</p>
        </div>
        <div className="flex items-center gap-3">
          <Select
            aria-label="Filtrar partidos por equipo"
            value={teamFilter}
            onChange={(e) => setTeamFilter(e.target.value)}
            className="w-44"
          >
            <option value="">Todos los equipos</option>
            {teams.map((team) => (
              <option key={team.id} value={team.id}>
                {team.nombre}
              </option>
            ))}
          </Select>
          {isAuthenticated && (
            <Button
              onClick={openCreateForm}
              disabled={teams.length < 2}
              title={teams.length < 2 ? 'Se necesitan al menos 2 equipos registrados' : undefined}
            >
              <Plus className="h-4 w-4" />
              Nuevo partido
            </Button>
          )}
        </div>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Local</TableHead>
            <TableHead>Marcador</TableHead>
            <TableHead>Visitante</TableHead>
            <TableHead>Fecha</TableHead>
            {isAuthenticated && <TableHead className="text-right">Acciones</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredMatches.length === 0 && (
            <TableEmptyState
              colSpan={isAuthenticated ? 5 : 4}
              message="No hay partidos registrados todavía."
              icon={CalendarDays}
            />
          )}
          {filteredMatches.map((match) => (
            <TableRow key={match.id}>
              <TableCell className="font-medium text-surface-100">
                {teamNameById.get(match.localId) ?? `Equipo #${match.localId}`}
              </TableCell>
              <TableCell>
                <MatchScoreCell
                  golesLocal={match.golesLocal}
                  golesVisitante={match.golesVisitante}
                  canEdit={isAuthenticated}
                  isSaving={updateScore.isPending}
                  onSave={(gl, gv) => handleScoreSave(match, gl, gv)}
                />
              </TableCell>
              <TableCell className="font-medium text-surface-100">
                {teamNameById.get(match.visitanteId) ?? `Equipo #${match.visitanteId}`}
              </TableCell>
              <TableCell>
                <span className="flex items-center gap-1.5 text-surface-400">
                  <CalendarDays className="h-3.5 w-3.5" />
                  {formatDate(match.fecha)}
                </span>
              </TableCell>
              {isAuthenticated && (
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="secondary"
                      className="px-2.5 py-1.5"
                      aria-label="Editar partido"
                      onClick={() => openEditForm(match)}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="danger"
                      className="px-2.5 py-1.5"
                      aria-label="Eliminar partido"
                      onClick={() => setDeletingMatch(match)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <MatchFormDialog
        open={formOpen}
        match={editingMatch}
        teams={teams}
        isSubmitting={createMatch.isPending || updateMatch.isPending}
        apiError={formApiError}
        onSubmit={handleFormSubmit}
        onClose={() => setFormOpen(false)}
      />

      <ConfirmDialog
        open={Boolean(deletingMatch)}
        title="Eliminar partido"
        description="¿Estás seguro de que deseas eliminar este partido? Esta acción no se puede deshacer."
        isLoading={deleteMatch.isPending}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingMatch(null)}
      />
    </div>
  )
}
