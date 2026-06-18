import { apiClient } from './client'
import type { StandingDto } from './types'

export async function getStandings(): Promise<StandingDto[]> {
  const { data } = await apiClient.get<StandingDto[]>('/api/Standings')
  return data
}
