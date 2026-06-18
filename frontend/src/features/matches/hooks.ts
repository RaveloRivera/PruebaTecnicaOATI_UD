import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createMatch, deleteMatch, getMatches, updateMatch, updateMatchScore } from '@/api/matches'
import type { MatchCreateDto, MatchScoreDto } from '@/api/types'

export function useMatches(page = 1, pageSize = 20) {
  return useQuery({
    queryKey: ['matches', page, pageSize],
    queryFn: () => getMatches(page, pageSize),
  })
}

function useInvalidateMatches() {
  const queryClient = useQueryClient()
  return () => {
    queryClient.invalidateQueries({ queryKey: ['matches'] })
    queryClient.invalidateQueries({ queryKey: ['standings'] })
  }
}

export function useCreateMatch() {
  const invalidate = useInvalidateMatches()
  return useMutation({
    mutationFn: (dto: MatchCreateDto) => createMatch(dto),
    onSuccess: invalidate,
  })
}

export function useUpdateMatch() {
  const invalidate = useInvalidateMatches()
  return useMutation({
    mutationFn: ({ id, dto }: { id: number; dto: MatchCreateDto }) => updateMatch(id, dto),
    onSuccess: invalidate,
  })
}

export function useUpdateMatchScore() {
  const invalidate = useInvalidateMatches()
  return useMutation({
    mutationFn: ({ id, dto }: { id: number; dto: MatchScoreDto }) => updateMatchScore(id, dto),
    onSuccess: invalidate,
  })
}

export function useDeleteMatch() {
  const invalidate = useInvalidateMatches()
  return useMutation({
    mutationFn: (id: number) => deleteMatch(id),
    onSuccess: invalidate,
  })
}
