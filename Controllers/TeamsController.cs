using CuadrangularAPI.DTOs;
using CuadrangularAPI.Models;
using CuadrangularAPI.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CuadrangularAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Produces("application/json")]
    public class TeamsController(ITeamService teamService) : ControllerBase
    {
        /// <summary>Retorna los equipos registrados, paginados.</summary>
        [HttpGet]
        [ProducesResponseType(typeof(List<Team>), StatusCodes.Status200OK)]
        public async Task<IActionResult> GetAll([FromQuery] int page = 1, [FromQuery] int pageSize = 20)
        {
            var (teams, totalCount) = await teamService.GetAllAsync(page, pageSize);
            Response.Headers.Append("X-Total-Count", totalCount.ToString());
            Response.Headers.Append("X-Page", page.ToString());
            Response.Headers.Append("X-Page-Size", pageSize.ToString());
            return Ok(teams);
        }

        /// <summary>Retorna un equipo por su ID.</summary>
        [HttpGet("{id}")]
        [ProducesResponseType(typeof(Team), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> GetById(int id)
        {
            var team = await teamService.GetByIdAsync(id);
            if (team == null)
                return NotFound(new { message = $"Equipo con ID {id} no encontrado." });
            return Ok(team);
        }

        /// <summary>Registra un nuevo equipo (máximo 4). Requiere autenticación.</summary>
        [Authorize]
        [HttpPost]
        [ProducesResponseType(typeof(Team), StatusCodes.Status201Created)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status409Conflict)]
        public async Task<IActionResult> Create([FromBody] TeamCreateDto dto)
        {
            var team = await teamService.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = team.Id }, team);
        }

        /// <summary>Actualiza el nombre de un equipo existente. Requiere autenticación.</summary>
        [Authorize]
        [HttpPut("{id}")]
        [ProducesResponseType(typeof(Team), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        [ProducesResponseType(StatusCodes.Status409Conflict)]
        public async Task<IActionResult> Update(int id, [FromBody] TeamUpdateDto dto)
        {
            var team = await teamService.UpdateAsync(id, dto);
            if (team == null)
                return NotFound(new { message = $"Equipo con ID {id} no encontrado." });
            return Ok(team);
        }

        /// <summary>Elimina un equipo (solo si no tiene partidos asociados). Requiere autenticación.</summary>
        [Authorize]
        [HttpDelete("{id}")]
        [ProducesResponseType(StatusCodes.Status204NoContent)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        [ProducesResponseType(StatusCodes.Status409Conflict)]
        public async Task<IActionResult> Delete(int id)
        {
            var deleted = await teamService.DeleteAsync(id);
            if (!deleted)
                return NotFound(new { message = $"Equipo con ID {id} no encontrado." });
            return NoContent();
        }
    }
}
