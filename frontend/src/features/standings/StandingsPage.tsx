import { Trophy } from 'lucide-react'
import { useStandings } from './hooks'
import { Card, CardContent } from '@/components/ui/Card'
import { ErrorState } from '@/components/ui/ErrorState'
import { Skeleton } from '@/components/ui/Skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table'

function GoalDifference({ value }: { value: number }) {
  const isPositive = value > 0
  const isNegative = value < 0
  const styles = isPositive
    ? 'bg-brand-500/10 text-brand-400 border-brand-500/30'
    : isNegative
      ? 'bg-red-500/10 text-red-400 border-red-500/30'
      : 'bg-surface-700/40 text-surface-400 border-surface-600/40'
  const sign = isPositive ? '+' : ''
  return (
    <span
      className={`inline-flex min-w-12 items-center justify-center rounded-md border px-2 py-0.5 font-mono text-xs font-semibold tabular-nums ${styles}`}
    >
      {sign}
      {value}
    </span>
  )
}

export function StandingsPage() {
  const { data, isLoading, isError, refetch } = useStandings()

  if (isError) {
    return <ErrorState message="No se pudo cargar la tabla de posiciones." onRetry={() => refetch()} />
  }

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="mb-6">
          <Skeleton className="h-6 w-44" />
          <Skeleton className="mt-2 h-4 w-32" />
        </div>
        <Skeleton className="mb-8 h-28 w-full rounded-2xl" />
        <div className="hidden md:block">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Pos</TableHead>
                <TableHead>Equipo</TableHead>
                <TableHead className="text-right">Pts</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {Array.from({ length: 4 }).map((_, index) => (
                <TableRow key={index}>
                  <TableCell>
                    <Skeleton className="h-4 w-6" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-32" />
                  </TableCell>
                  <TableCell className="flex justify-end">
                    <Skeleton className="h-4 w-8" />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <div className="flex flex-col gap-3 md:hidden">
          {Array.from({ length: 4 }).map((_, index) => (
            <Card key={index}>
              <CardContent className="flex flex-col gap-3">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-4 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  const standings = data ?? []
  const hasPlayedAnyMatch = standings.some((s) => s.partidosJugados > 0)

  if (standings.length === 0 || !hasPlayedAnyMatch) {
    return (
      <div className="flex justify-center p-12">
        <Card className="w-full max-w-md">
          <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
            <Trophy className="h-10 w-10 text-surface-600" />
            <p className="font-medium text-surface-200">
              {standings.length === 0 ? 'Aún no hay equipos registrados.' : 'Aún no se han jugado partidos.'}
            </p>
            <p className="text-sm text-surface-400">
              La tabla de posiciones aparecerá aquí en cuanto se registren resultados.
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const leader = standings[0]

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold uppercase tracking-wide text-surface-50">
          Tabla de posiciones
        </h1>
        <p className="text-sm text-surface-400">Cuadrangular en curso</p>
      </div>

      {/* Leader spotlight — el momento "hero" de la pantalla */}
      <div className="glow-leader relative mb-8 overflow-hidden rounded-2xl border border-gold-400/25 bg-gradient-to-br from-surface-800 via-surface-800 to-surface-900 p-6">
        <div
          className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-gold-400/15 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gold-400/15 ring-2 ring-gold-400/40">
              <Trophy className="h-7 w-7 text-gold-400" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-gold-400/80">Puntero</p>
              <h2 className="font-display text-2xl font-bold text-surface-50 sm:text-3xl">{leader.nombre}</h2>
              <p className="text-sm text-surface-400">
                {leader.ganados}G · {leader.empatados}E · {leader.perdidos}P en {leader.partidosJugados} partidos
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="font-mono text-5xl font-bold tabular-nums text-gold-400">{leader.puntos}</p>
            <p className="text-xs font-semibold uppercase tracking-widest text-surface-400">puntos</p>
          </div>
        </div>
      </div>

      {/* Desktop / tablet: tabla completa */}
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Pos</TableHead>
              <TableHead>Equipo</TableHead>
              <TableHead className="text-center">PJ</TableHead>
              <TableHead className="text-center">G</TableHead>
              <TableHead className="text-center">E</TableHead>
              <TableHead className="text-center">P</TableHead>
              <TableHead className="text-center">GF</TableHead>
              <TableHead className="text-center">GC</TableHead>
              <TableHead className="text-center">DIF</TableHead>
              <TableHead className="text-right">Pts</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {standings.map((standing, index) => {
              const isLeader = index === 0
              return (
                <TableRow key={standing.teamId}>
                  <TableCell>
                    <div className="flex items-center gap-1.5">
                      {isLeader && <Trophy className="h-3.5 w-3.5 text-gold-400" />}
                      <span className={`font-mono tabular-nums ${isLeader ? 'font-bold text-gold-400' : 'text-surface-300'}`}>
                        {index + 1}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="font-medium text-surface-100">{standing.nombre}</TableCell>
                  <TableCell className="text-center font-mono tabular-nums text-surface-300">
                    {standing.partidosJugados}
                  </TableCell>
                  <TableCell className="text-center font-mono tabular-nums text-surface-300">
                    {standing.ganados}
                  </TableCell>
                  <TableCell className="text-center font-mono tabular-nums text-surface-300">
                    {standing.empatados}
                  </TableCell>
                  <TableCell className="text-center font-mono tabular-nums text-surface-300">
                    {standing.perdidos}
                  </TableCell>
                  <TableCell className="text-center font-mono tabular-nums text-surface-300">
                    {standing.golesFavor}
                  </TableCell>
                  <TableCell className="text-center font-mono tabular-nums text-surface-300">
                    {standing.golesContra}
                  </TableCell>
                  <TableCell className="text-center">
                    <GoalDifference value={standing.diferenciaGoles} />
                  </TableCell>
                  <TableCell className="text-right">
                    <span
                      className={`font-mono text-base font-bold tabular-nums ${isLeader ? 'text-gold-400' : 'text-surface-100'}`}
                    >
                      {standing.puntos}
                    </span>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>

      {/* Mobile: cards por equipo */}
      <div className="flex flex-col gap-3 md:hidden">
        {standings.slice(1).map((standing, index) => (
          <Card key={standing.teamId}>
            <CardContent className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center font-mono text-sm font-semibold tabular-nums text-surface-400">
                    {index + 2}
                  </span>
                  <span className="font-semibold text-surface-100">{standing.nombre}</span>
                </div>
                <span className="font-mono text-lg font-bold tabular-nums text-surface-100">{standing.puntos} pts</span>
              </div>
              <div className="grid grid-cols-4 gap-2 text-center text-xs text-surface-400">
                <div>
                  <div className="font-mono tabular-nums text-surface-200">{standing.partidosJugados}</div>
                  PJ
                </div>
                <div>
                  <div className="font-mono tabular-nums text-surface-200">{standing.ganados}</div>
                  G
                </div>
                <div>
                  <div className="font-mono tabular-nums text-surface-200">{standing.empatados}</div>
                  E
                </div>
                <div>
                  <div className="font-mono tabular-nums text-surface-200">{standing.perdidos}</div>
                  P
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-surface-700 pt-2 text-xs text-surface-400">
                <span>
                  GF: {standing.golesFavor} · GC: {standing.golesContra}
                </span>
                <span className="flex items-center gap-1">
                  DIF: <GoalDifference value={standing.diferenciaGoles} />
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
