import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createTeam, deleteTeam, getTeams, updateTeam } from '@/api/teams'
import type { TeamCreateDto } from '@/api/types'

export function useTeams(page = 1, pageSize = 20) {
  return useQuery({
    queryKey: ['teams', page, pageSize],
    queryFn: () => getTeams(page, pageSize),
  })
}

export function useCreateTeam() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (dto: TeamCreateDto) => createTeam(dto),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teams'] })
    },
  })
}

export function useUpdateTeam() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, dto }: { id: number; dto: TeamCreateDto }) => updateTeam(id, dto),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teams'] })
    },
  })
}

export function useDeleteTeam() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => deleteTeam(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teams'] })
    },
  })
}
