import { useQuery } from '@tanstack/react-query'
import { getStandings } from '@/api/standings'

export function useStandings() {
  return useQuery({
    queryKey: ['standings'],
    queryFn: getStandings,
  })
}
