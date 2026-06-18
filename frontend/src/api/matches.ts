import { apiClient } from './client'
import type { Match, MatchCreateDto, MatchScoreDto, PaginatedResult } from './types'

export async function getMatches(page = 1, pageSize = 20): Promise<PaginatedResult<Match>> {
  const response = await apiClient.get<Match[]>('/api/Matches', { params: { page, pageSize } })
  return {
    items: response.data,
    totalCount: Number(response.headers['x-total-count'] ?? response.data.length),
    page: Number(response.headers['x-page'] ?? page),
    pageSize: Number(response.headers['x-page-size'] ?? pageSize),
  }
}

export async function getMatchById(id: number): Promise<Match> {
  const { data } = await apiClient.get<Match>(`/api/Matches/${id}`)
  return data
}

export async function createMatch(dto: MatchCreateDto): Promise<Match> {
  const { data } = await apiClient.post<Match>('/api/Matches', dto)
  return data
}

export async function updateMatch(id: number, dto: MatchCreateDto): Promise<Match> {
  const { data } = await apiClient.put<Match>(`/api/Matches/${id}`, dto)
  return data
}

export async function updateMatchScore(id: number, dto: MatchScoreDto): Promise<Match> {
  const { data } = await apiClient.patch<Match>(`/api/Matches/${id}/score`, dto)
  return data
}

export async function deleteMatch(id: number): Promise<void> {
  await apiClient.delete(`/api/Matches/${id}`)
}
