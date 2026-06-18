using CuadrangularAPI.Data;
using CuadrangularAPI.DTOs;
using CuadrangularAPI.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace CuadrangularAPI.Services
{
    public class StandingService(AppDbContext context, ILogger<StandingService> logger) : IStandingService
    {
        private record TeamMatchStats(
            int TeamId,
            int Played,
            int Won,
            int Drawn,
            int Lost,
            int GoalsFor,
            int GoalsAgainst);

        public async Task<List<StandingDto>> GetStandingsAsync()
        {
            var teams = await context.Teams.ToListAsync();

            // Agregaciones calculadas en SQL (GROUP BY) en lugar de cargar cada partido y sumar en memoria.
            var asLocal = await context.Matches
                .GroupBy(m => m.LocalId)
                .Select(g => new TeamMatchStats(
                    g.Key,
                    g.Count(),
                    g.Count(m => m.GolesLocal > m.GolesVisitante),
                    g.Count(m => m.GolesLocal == m.GolesVisitante),
                    g.Count(m => m.GolesLocal < m.GolesVisitante),
                    g.Sum(m => m.GolesLocal),
                    g.Sum(m => m.GolesVisitante)))
                .ToListAsync();

            var asVisitante = await context.Matches
                .GroupBy(m => m.VisitanteId)
                .Select(g => new TeamMatchStats(
                    g.Key,
                    g.Count(),
                    g.Count(m => m.GolesVisitante > m.GolesLocal),
                    g.Count(m => m.GolesVisitante == m.GolesLocal),
                    g.Count(m => m.GolesVisitante < m.GolesLocal),
                    g.Sum(m => m.GolesVisitante),
                    g.Sum(m => m.GolesLocal)))
                .ToListAsync();

            logger.LogInformation("Calculando tabla de posiciones: {EquiposCount} equipos", teams.Count);

            var standings = teams.Select(team =>
            {
                var local = asLocal.FirstOrDefault(s => s.TeamId == team.Id);
                var visitante = asVisitante.FirstOrDefault(s => s.TeamId == team.Id);

                var ganados = (local?.Won ?? 0) + (visitante?.Won ?? 0);
                var empatados = (local?.Drawn ?? 0) + (visitante?.Drawn ?? 0);
                var perdidos = (local?.Lost ?? 0) + (visitante?.Lost ?? 0);
                var golesFavor = (local?.GoalsFor ?? 0) + (visitante?.GoalsFor ?? 0);
                var golesContra = (local?.GoalsAgainst ?? 0) + (visitante?.GoalsAgainst ?? 0);

                return new StandingDto
                {
                    TeamId = team.Id,
                    Nombre = team.Nombre,
                    PartidosJugados = (local?.Played ?? 0) + (visitante?.Played ?? 0),
                    Ganados = ganados,
                    Empatados = empatados,
                    Perdidos = perdidos,
                    GolesFavor = golesFavor,
                    GolesContra = golesContra,
                    DiferenciaGoles = golesFavor - golesContra,
                    Puntos = ganados * 3 + empatados
                };
            })
            .OrderByDescending(s => s.Puntos)
            .ThenByDescending(s => s.DiferenciaGoles)
            .ThenByDescending(s => s.GolesFavor)
            .ThenBy(s => s.Nombre)
            .ToList();

            return standings;
        }
    }
}
