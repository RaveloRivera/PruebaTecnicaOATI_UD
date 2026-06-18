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
    public class MatchesController(IMatchService matchService) : ControllerBase
    {
        /// <summary>Retorna los partidos registrados, paginados.</summary>
        [HttpGet]
        [ProducesResponseType(typeof(List<Match>), StatusCodes.Status200OK)]
        public async Task<IActionResult> GetAll([FromQuery] int page = 1, [FromQuery] int pageSize = 20)
        {
            var (matches, totalCount) = await matchService.GetAllAsync(page, pageSize);
            Response.Headers.Append("X-Total-Count", totalCount.ToString());
            Response.Headers.Append("X-Page", page.ToString());
            Response.Headers.Append("X-Page-Size", pageSize.ToString());
            return Ok(matches);
        }

        /// <summary>Retorna un partido por su ID.</summary>
        [HttpGet("{id}")]
        [ProducesResponseType(typeof(Match), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> GetById(int id)
        {
            var match = await matchService.GetByIdAsync(id);
            if (match == null)
                return NotFound(new { message = $"Partido con ID {id} no encontrado." });
            return Ok(match);
        }

        /// <summary>Registra un nuevo partido entre dos equipos distintos. Requiere autenticación.</summary>
        [Authorize]
        [HttpPost]
        [ProducesResponseType(typeof(Match), StatusCodes.Status201Created)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        [ProducesResponseType(StatusCodes.Status409Conflict)]
        public async Task<IActionResult> Create([FromBody] MatchCreateDto dto)
        {
            var match = await matchService.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = match.Id }, match);
        }

        /// <summary>Actualiza los datos de un partido existente. Requiere autenticación.</summary>
        [Authorize]
        [HttpPut("{id}")]
        [ProducesResponseType(typeof(Match), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        [ProducesResponseType(StatusCodes.Status409Conflict)]
        public async Task<IActionResult> Update(int id, [FromBody] MatchUpdateDto dto)
        {
            var match = await matchService.UpdateAsync(id, dto);
            if (match == null)
                return NotFound(new { message = $"Partido con ID {id} no encontrado." });
            return Ok(match);
        }

        /// <summary>Actualiza únicamente el marcador de un partido existente. Requiere autenticación.</summary>
        [Authorize]
        [HttpPatch("{id}/score")]
        [ProducesResponseType(typeof(Match), StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> UpdateScore(int id, [FromBody] MatchScoreDto dto)
        {
            var match = await matchService.UpdateScoreAsync(id, dto);
            if (match == null)
                return NotFound(new { message = $"Partido con ID {id} no encontrado." });
            return Ok(match);
        }

        /// <summary>Elimina un partido por su ID. Requiere autenticación.</summary>
        [Authorize]
        [HttpDelete("{id}")]
        [ProducesResponseType(StatusCodes.Status204NoContent)]
        [ProducesResponseType(StatusCodes.Status404NotFound)]
        public async Task<IActionResult> Delete(int id)
        {
            await matchService.DeleteAsync(id);
            return NoContent();
        }
    }
}
