using System.ComponentModel.DataAnnotations;

namespace CuadrangularAPI.DTOs
{
    public class MatchCreateDto
    {
        [Required]
        public int LocalId { get; set; }

        [Required]
        public int VisitanteId { get; set; }

        [Range(0, int.MaxValue, ErrorMessage = "Los goles no pueden ser negativos.")]
        public int GolesLocal { get; set; }

        [Range(0, int.MaxValue, ErrorMessage = "Los goles no pueden ser negativos.")]
        public int GolesVisitante { get; set; }

        [Required]
        public DateTime Fecha { get; set; }
    }
}