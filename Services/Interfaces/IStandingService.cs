using CuadrangularAPI.DTOs;

namespace CuadrangularAPI.Services.Interfaces
{
    public interface IStandingService
    {
        Task<List<StandingDto>> GetStandingsAsync();
    }
}
