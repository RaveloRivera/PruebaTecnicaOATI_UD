import { apiClient } from './client'
import type { PaginatedResult, Team, TeamCreateDto } from './types'

export async function getTeams(page = 1, pageSize = 20): Promise<PaginatedResult<Team>> {
  const response = await apiClient.get<Team[]>('/api/Teams', { params: { page, pageSize } })
  return {
    items: response.data,
    totalCount: Number(response.headers['x-total-count'] ?? response.data.length),
    page: Number(response.headers['x-page'] ?? page),
    pageSize: Number(response.headers['x-page-size'] ?? pageSize),
  }
}

export async function getTeamById(id: number): Promise<Team> {
  const { data } = await apiClient.get<Team>(`/api/Teams/${id}`)
  return data
}

export async function createTeam(dto: TeamCreateDto): Promise<Team> {
  const { data } = await apiClient.post<Team>('/api/Teams', dto)
  return data
}

export async function updateTeam(id: number, dto: TeamCreateDto): Promise<Team> {
  const { data } = await apiClient.put<Team>(`/api/Teams/${id}`, dto)
  return data
}

export async function deleteTeam(id: number): Promise<void> {
  await apiClient.delete(`/api/Teams/${id}`)
}
