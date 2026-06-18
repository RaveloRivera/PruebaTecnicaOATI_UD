using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CuadrangularAPI.Migrations
{
    /// <inheritdoc />
    public partial class AddUniqueIndexTeamNombre : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateIndex(
                name: "IX_Teams_Nombre",
                table: "Teams",
                column: "Nombre",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Teams_Nombre",
                table: "Teams");
        }
    }
}
