using CuadrangularAPI.Data;
using CuadrangularAPI.DTOs;
using CuadrangularAPI.Exceptions;
using CuadrangularAPI.Models;
using CuadrangularAPI.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace CuadrangularAPI.Services
{
    public class MatchService(AppDbContext context, ILogger<MatchService> logger) : IMatchService
    {
        public async Task<(List<Match> Items, int TotalCount)> GetAllAsync(int page = 1, int pageSize = 20)
        {
            page = Math.Max(page, 1);
            pageSize = Math.Clamp(pageSize, 1, 100);

            var totalCount = await context.Matches.CountAsync();
            var items = await context.Matches
                .OrderBy(m => m.Id)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            return (items, totalCount);
        }

        public async Task<Match?> GetByIdAsync(int id)
        {
            return await context.Matches.FindAsync(id);
        }

        public async Task<Match> CreateAsync(MatchCreateDto dto)
        {
            await ValidateMatchAsync(dto.LocalId, dto.VisitanteId, dto.GolesLocal, dto.GolesVisitante, dto.Fecha);

            var repeatedMatch = await context.Matches.AnyAsync(m =>
                (m.LocalId == dto.LocalId && m.VisitanteId == dto.VisitanteId) ||
                (m.LocalId == dto.VisitanteId && m.VisitanteId == dto.LocalId));

            if (repeatedMatch)
                throw new ConflictException("Ya existe un partido registrado entre estos equipos.");

            var match = new Match
            {
                LocalId = dto.LocalId,
                VisitanteId = dto.VisitanteId,
                GolesLocal = dto.GolesLocal,
                GolesVisitante = dto.GolesVisitante,
                Fecha = dto.Fecha
            };

            context.Matches.Add(match);
            await context.SaveChangesAsync();

            logger.LogInformation("Partido ID {Id} creado: equipo {Local} vs {Visitante}", match.Id, match.LocalId, match.VisitanteId);
            return match;
        }

        public async Task<Match?> UpdateAsync(int id, MatchUpdateDto dto)
        {
            var match = await context.Matches.FindAsync(id);
            if (match == null)
                return null;

            await ValidateMatchAsync(dto.LocalId, dto.VisitanteId, dto.GolesLocal, dto.GolesVisitante, dto.Fecha);

            var repeatedMatch = await context.Matches.AnyAsync(m =>
                m.Id != id &&
                (
                    (m.LocalId == dto.LocalId && m.VisitanteId == dto.VisitanteId) ||
                    (m.LocalId == dto.VisitanteId && m.VisitanteId == dto.LocalId)
                ));

            if (repeatedMatch)
                throw new ConflictException("Ya existe otro partido registrado entre estos equipos.");

            match.LocalId = dto.LocalId;
            match.VisitanteId = dto.VisitanteId;
            match.GolesLocal = dto.GolesLocal;
            match.GolesVisitante = dto.GolesVisitante;
            match.Fecha = dto.Fecha;

            await context.SaveChangesAsync();

            logger.LogInformation("Partido ID {Id} actualizado", match.Id);
            return match;
        }

        public async Task<Match?> UpdateScoreAsync(int id, MatchScoreDto dto)
        {
            var match = await context.Matches.FindAsync(id);
            if (match == null)
                return null;

            if (dto.GolesLocal < 0 || dto.GolesVisitante < 0)
                throw new DomainException("Los goles no pueden ser negativos.");

            match.GolesLocal = dto.GolesLocal;
            match.GolesVisitante = dto.GolesVisitante;

            await context.SaveChangesAsync();

            logger.LogInformation("Marcador del partido ID {Id} actualizado a {GolesLocal}-{GolesVisitante}", match.Id, match.GolesLocal, match.GolesVisitante);
            return match;
        }

        public async Task DeleteAsync(int id)
        {
            var match = await context.Matches.FindAsync(id)
                ?? throw new NotFoundException($"Partido con ID {id} no encontrado.");

            context.Matches.Remove(match);
            await context.SaveChangesAsync();

            logger.LogWarning("Partido ID {Id} eliminado", id);
        }

        private async Task ValidateMatchAsync(int localId, int visitanteId, int golesLocal, int golesVisitante, DateTime fecha)
        {
            if (localId == visitanteId)
                throw new DomainException("Un equipo no puede jugar contra sí mismo.");

            if (golesLocal < 0 || golesVisitante < 0)
                throw new DomainException("Los goles no pueden ser negativos.");

            if (fecha > DateTime.UtcNow)
                throw new DomainException("La fecha del partido no puede ser futura.");

            var localExists = await context.Teams.AnyAsync(t => t.Id == localId);
            var visitanteExists = await context.Teams.AnyAsync(t => t.Id == visitanteId);

            if (!localExists || !visitanteExists)
                throw new NotFoundException("El equipo local o visitante no existe.");
        }
    }
}
