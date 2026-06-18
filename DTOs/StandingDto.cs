namespace CuadrangularAPI.DTOs
{
    public class StandingDto
    {
        public int TeamId { get; set; }

        public string Nombre { get; set; } = string.Empty;

        public int PartidosJugados { get; set; }

        public int Ganados {  get; set; }

        public int Empatados { get; set; }

        public int Perdidos { get; set; }

        public int GolesFavor {  get; set; }

        public int GolesContra { get; set; }

        public int DiferenciaGoles { get; set; }

        public int Puntos {  get; set; }
    }
}
