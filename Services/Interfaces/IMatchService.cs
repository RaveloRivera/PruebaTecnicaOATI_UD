using CuadrangularAPI.DTOs;
using CuadrangularAPI.Models;

namespace CuadrangularAPI.Services.Interfaces
{
    public interface IMatchService
    {
        Task<(List<Match> Items, int TotalCount)> GetAllAsync(int page = 1, int pageSize = 20);
        Task<Match?> GetByIdAsync(int id);
        Task<Match> CreateAsync(MatchCreateDto dto);
        Task<Match?> UpdateAsync(int id, MatchUpdateDto dto);
        Task<Match?> UpdateScoreAsync(int id, MatchScoreDto dto);
        Task DeleteAsync(int id);
    }
}
