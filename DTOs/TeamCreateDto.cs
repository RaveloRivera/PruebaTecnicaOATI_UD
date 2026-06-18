using System.ComponentModel.DataAnnotations;

namespace CuadrangularAPI.DTOs
{
    public class TeamCreateDto
    {
        [Required(ErrorMessage = "El nombre del equipo es obligatorio.")]
        [MaxLength(100, ErrorMessage = "El nombre no puede superar los 100 caracteres.")]
        public string Nombre { get; set; } = string.Empty;
    }
}