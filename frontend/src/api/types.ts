export interface Team {
  id: number
  nombre: string
}

export interface Match {
  id: number
  localId: number
  visitanteId: number
  golesLocal: number
  golesVisitante: number
  fecha: string
}

export interface StandingDto {
  teamId: number
  nombre: string
  partidosJugados: number
  ganados: number
  empatados: number
  perdidos: number
  golesFavor: number
  golesContra: number
  diferenciaGoles: number
  puntos: number
}

export interface TeamCreateDto {
  nombre: string
}

export interface MatchCreateDto {
  localId: number
  visitanteId: number
  golesLocal: number
  golesVisitante: number
  fecha: string
}

export interface MatchScoreDto {
  golesLocal: number
  golesVisitante: number
}

export interface LoginRequest {
  username: string
  password: string
}

export interface LoginResponse {
  token: string
  expiresAt: string
}

export interface PaginatedResult<T> {
  items: T[]
  totalCount: number
  page: number
  pageSize: number
}

export interface ApiErrorBody {
  message?: string
}
