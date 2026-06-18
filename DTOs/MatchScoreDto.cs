using System.ComponentModel.DataAnnotations;

namespace CuadrangularAPI.DTOs
{
    public class MatchScoreDto
    {
        [Range(0, int.MaxValue, ErrorMessage = "Los goles no pueden ser negativos.")]
        public int GolesLocal { get; set; }

        [Range(0, int.MaxValue, ErrorMessage = "Los goles no pueden ser negativos.")]
        public int GolesVisitante { get; set; }
    }
}
