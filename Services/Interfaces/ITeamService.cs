using CuadrangularAPI.DTOs;
using CuadrangularAPI.Models;

namespace CuadrangularAPI.Services.Interfaces
{
    public interface ITeamService
    {
        Task<(List<Team> Items, int TotalCount)> GetAllAsync(int page = 1, int pageSize = 20);
        Task<Team?> GetByIdAsync(int id);
        Task<Team> CreateAsync(TeamCreateDto dto);
        Task<Team?> UpdateAsync(int id, TeamUpdateDto dto);
        Task<bool> DeleteAsync(int id);
    }
}
