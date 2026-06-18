using System.Text.Json.Serialization;

namespace CuadrangularAPI.Models
{
    public class Match
    {
        public int Id { get; set; }

        public int LocalId { get; set; }

        [JsonIgnore]
        public Team? Local { get; set; }


        public int VisitanteId { get; set; }

        [JsonIgnore]
        public Team? Visitante { get; set; }

        public int GolesLocal {  get; set; }

        public int GolesVisitante {  get; set; }

        public DateTime Fecha {  get; set; }
    }
}
