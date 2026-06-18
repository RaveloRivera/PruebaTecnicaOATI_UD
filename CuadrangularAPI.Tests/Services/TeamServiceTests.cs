using CuadrangularAPI.DTOs;
using CuadrangularAPI.Exceptions;
using CuadrangularAPI.Services;
using CuadrangularAPI.Tests.Helpers;
using Microsoft.Extensions.Logging.Abstractions;

namespace CuadrangularAPI.Tests.Services
{
    public class TeamServiceTests
    {
        private TeamService BuildService(string dbName)
        {
            var ctx = DbContextFactory.CreateInMemory(dbName);
            return new TeamService(ctx, NullLogger<TeamService>.Instance);
        }

        [Fact]
        public async Task CreateAsync_CreatesTeam_WhenValid()
        {
            var svc = BuildService(nameof(CreateAsync_CreatesTeam_WhenValid));
            var team = await svc.CreateAsync(new TeamCreateDto { Nombre = "Santa Fe" });
            Assert.Equal("Santa Fe", team.Nombre);
            Assert.True(team.Id > 0);
        }

        [Fact]
        public async Task CreateAsync_Throws_WhenMoreThan4Teams()
        {
            var svc = BuildService(nameof(CreateAsync_Throws_WhenMoreThan4Teams));
            await svc.CreateAsync(new TeamCreateDto { Nombre = "A" });
            await svc.CreateAsync(new TeamCreateDto { Nombre = "B" });
            await svc.CreateAsync(new TeamCreateDto { Nombre = "C" });
            await svc.CreateAsync(new TeamCreateDto { Nombre = "D" });

            await Assert.ThrowsAsync<ConflictException>(() =>
                svc.CreateAsync(new TeamCreateDto { Nombre = "E" }));
        }

        [Fact]
        public async Task CreateAsync_Throws_WhenDuplicateName()
        {
            var svc = BuildService(nameof(CreateAsync_Throws_WhenDuplicateName));
            await svc.CreateAsync(new TeamCreateDto { Nombre = "Millonarios" });

            await Assert.ThrowsAsync<ConflictException>(() =>
                svc.CreateAsync(new TeamCreateDto { Nombre = "millonarios" }));
        }

        [Fact]
        public async Task DeleteAsync_Throws_WhenTeamHasMatches()
        {
            var ctx = DbContextFactory.CreateInMemory(nameof(DeleteAsync_Throws_WhenTeamHasMatches));
            var svc = new TeamService(ctx, NullLogger<TeamService>.Instance);

            var team1 = await svc.CreateAsync(new TeamCreateDto { Nombre = "T1" });
            var team2 = await svc.CreateAsync(new TeamCreateDto { Nombre = "T2" });

            ctx.Matches.Add(new CuadrangularAPI.Models.Match
            {
                LocalId = team1.Id,
                VisitanteId = team2.Id,
                GolesLocal = 1,
                GolesVisitante = 0,
                Fecha = DateTime.UtcNow
            });
            await ctx.SaveChangesAsync();

            await Assert.ThrowsAsync<ConflictException>(() =>
                svc.DeleteAsync(team1.Id));
        }

        [Fact]
        public async Task DeleteAsync_ReturnsFalse_WhenTeamNotFound()
        {
            var svc = BuildService(nameof(DeleteAsync_ReturnsFalse_WhenTeamNotFound));
            var result = await svc.DeleteAsync(999);
            Assert.False(result);
        }

        [Fact]
        public async Task UpdateAsync_ReturnsNull_WhenTeamNotFound()
        {
            var svc = BuildService(nameof(UpdateAsync_ReturnsNull_WhenTeamNotFound));
            var result = await svc.UpdateAsync(999, new TeamUpdateDto { Nombre = "X" });
            Assert.Null(result);
        }

        [Fact]
        public async Task GetAllAsync_ReturnsPagedResults()
        {
            var svc = BuildService($"Team_{nameof(GetAllAsync_ReturnsPagedResults)}");
            await svc.CreateAsync(new TeamCreateDto { Nombre = "A" });
            await svc.CreateAsync(new TeamCreateDto { Nombre = "B" });
            await svc.CreateAsync(new TeamCreateDto { Nombre = "C" });
            await svc.CreateAsync(new TeamCreateDto { Nombre = "D" });

            var (firstPage, totalCount) = await svc.GetAllAsync(page: 1, pageSize: 2);
            var (secondPage, _) = await svc.GetAllAsync(page: 2, pageSize: 2);

            Assert.Equal(4, totalCount);
            Assert.Equal(2, firstPage.Count);
            Assert.Equal(2, secondPage.Count);
            Assert.DoesNotContain(firstPage[0].Id, secondPage.Select(t => t.Id));
        }
    }
}
