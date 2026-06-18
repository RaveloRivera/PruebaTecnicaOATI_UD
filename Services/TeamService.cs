using CuadrangularAPI.Data;
using CuadrangularAPI.DTOs;
using CuadrangularAPI.Exceptions;
using CuadrangularAPI.Models;
using CuadrangularAPI.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace CuadrangularAPI.Services
{
    public class TeamService(AppDbContext context, ILogger<TeamService> logger) : ITeamService
    {
        public async Task<(List<Team> Items, int TotalCount)> GetAllAsync(int page = 1, int pageSize = 20)
        {
            page = Math.Max(page, 1);
            pageSize = Math.Clamp(pageSize, 1, 100);

            var totalCount = await context.Teams.CountAsync();
            var items = await context.Teams
                .OrderBy(t => t.Id)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            return (items, totalCount);
        }

        public async Task<Team?> GetByIdAsync(int id)
        {
            return await context.Teams.FindAsync(id);
        }

        public async Task<Team> CreateAsync(TeamCreateDto dto)
        {
            if (await context.Teams.CountAsync() >= 4)
                throw new ConflictException("No se pueden registrar más de 4 equipos.");

            var exists = await context.Teams
                .AnyAsync(t => t.Nombre.ToLower() == dto.Nombre.ToLower());

            if (exists)
                throw new ConflictException("Ya existe un equipo con ese nombre.");

            var team = new Team { Nombre = dto.Nombre.Trim() };
            context.Teams.Add(team);
            await context.SaveChangesAsync();

            logger.LogInformation("Equipo '{Nombre}' creado con ID {Id}", team.Nombre, team.Id);
            return team;
        }

        public async Task<Team?> UpdateAsync(int id, TeamUpdateDto dto)
        {
            var team = await context.Teams.FindAsync(id);
            if (team == null)
                return null;

            var exists = await context.Teams
                .AnyAsync(t => t.Id != id && t.Nombre.ToLower() == dto.Nombre.ToLower());

            if (exists)
                throw new ConflictException("Ya existe otro equipo con ese nombre.");

            team.Nombre = dto.Nombre.Trim();
            await context.SaveChangesAsync();

            logger.LogInformation("Equipo ID {Id} actualizado a '{Nombre}'", team.Id, team.Nombre);
            return team;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var team = await context.Teams.FindAsync(id);
            if (team == null)
                return false;

            var hasMatches = await context.Matches
                .AnyAsync(m => m.LocalId == id || m.VisitanteId == id);

            if (hasMatches)
                throw new ConflictException("No se puede eliminar un equipo que ya tiene partidos registrados.");

            context.Teams.Remove(team);
            await context.SaveChangesAsync();

            logger.LogWarning("Equipo ID {Id} ('{Nombre}') eliminado", team.Id, team.Nombre);
            return true;
        }
    }
}
