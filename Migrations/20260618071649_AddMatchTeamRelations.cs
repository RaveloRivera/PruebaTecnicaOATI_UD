using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CuadrangularAPI.Migrations
{
    /// <inheritdoc />
    public partial class AddMatchTeamRelations : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateIndex(
                name: "IX_Matches_LocalId",
                table: "Matches",
                column: "LocalId");

            migrationBuilder.CreateIndex(
                name: "IX_Matches_VisitanteId",
                table: "Matches",
                column: "VisitanteId");

            migrationBuilder.AddForeignKey(
                name: "FK_Matches_Teams_LocalId",
                table: "Matches",
                column: "LocalId",
                principalTable: "Teams",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_Matches_Teams_VisitanteId",
                table: "Matches",
                column: "VisitanteId",
                principalTable: "Teams",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Matches_Teams_LocalId",
                table: "Matches");

            migrationBuilder.DropForeignKey(
                name: "FK_Matches_Teams_VisitanteId",
                table: "Matches");

            migrationBuilder.DropIndex(
                name: "IX_Matches_LocalId",
                table: "Matches");

            migrationBuilder.DropIndex(
                name: "IX_Matches_VisitanteId",
                table: "Matches");
        }
    }
}
