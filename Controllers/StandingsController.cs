using CuadrangularAPI.DTOs;
using CuadrangularAPI.Services.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace CuadrangularAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Produces("application/json")]
    public class StandingsController(IStandingService standingService) : ControllerBase
    {
        /// <summary>Retorna la tabla de posiciones del cuadrangular ordenada por puntos.</summary>
        [HttpGet]
        [ProducesResponseType(typeof(List<StandingDto>), StatusCodes.Status200OK)]
        public async Task<IActionResult> GetStandings()
        {
            var standings = await standingService.GetStandingsAsync();
            return Ok(standings);
        }
    }
}
