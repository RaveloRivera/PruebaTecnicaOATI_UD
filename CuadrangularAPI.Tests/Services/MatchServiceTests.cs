using CuadrangularAPI.DTOs;
using CuadrangularAPI.Exceptions;
using CuadrangularAPI.Models;
using CuadrangularAPI.Services;
using CuadrangularAPI.Tests.Helpers;
using Microsoft.Extensions.Logging.Abstractions;

namespace CuadrangularAPI.Tests.Services
{
    public class MatchServiceTests
    {
        private async Task<(MatchService svc, int id1, int id2)> SetupWithTwoTeams(string dbName)
        {
            var ctx = DbContextFactory.CreateInMemory(dbName);
            ctx.Teams.AddRange(
                new Team { Nombre = "Local FC" },
                new Team { Nombre = "Visitante FC" }
            );
            await ctx.SaveChangesAsync();
            var ids = ctx.Teams.Select(t => t.Id).ToList();
            var svc = new MatchService(ctx, NullLogger<MatchService>.Instance);
            return (svc, ids[0], ids[1]);
        }

        [Fact]
        public async Task CreateAsync_CreatesMatch_WhenValid()
        {
            var (svc, id1, id2) = await SetupWithTwoTeams(nameof(CreateAsync_CreatesMatch_WhenValid));
            var match = await svc.CreateAsync(new MatchCreateDto
            {
                LocalId = id1,
                VisitanteId = id2,
                GolesLocal = 2,
                GolesVisitante = 1,
                Fecha = DateTime.UtcNow
            });
            Assert.Equal(id1, match.LocalId);
            Assert.Equal(id2, match.VisitanteId);
        }

        [Fact]
        public async Task CreateAsync_Throws_WhenSameTeam()
        {
            var (svc, id1, _) = await SetupWithTwoTeams(nameof(CreateAsync_Throws_WhenSameTeam));
            await Assert.ThrowsAsync<DomainException>(() =>
                svc.CreateAsync(new MatchCreateDto
                {
                    LocalId = id1,
                    VisitanteId = id1,
                    GolesLocal = 0,
                    GolesVisitante = 0,
                    Fecha = DateTime.UtcNow
                }));
        }

        [Fact]
        public async Task CreateAsync_Throws_WhenDuplicateMatch()
        {
            var (svc, id1, id2) = await SetupWithTwoTeams(nameof(CreateAsync_Throws_WhenDuplicateMatch));
            await svc.CreateAsync(new MatchCreateDto
            {
                LocalId = id1, VisitanteId = id2, GolesLocal = 1, GolesVisitante = 0, Fecha = DateTime.UtcNow
            });

            await Assert.ThrowsAsync<ConflictException>(() =>
                svc.CreateAsync(new MatchCreateDto
                {
                    LocalId = id2, VisitanteId = id1, GolesLocal = 0, GolesVisitante = 1, Fecha = DateTime.UtcNow
                }));
        }

        [Fact]
        public async Task CreateAsync_Throws_WhenTeamNotFound()
        {
            var (svc, id1, _) = await SetupWithTwoTeams(nameof(CreateAsync_Throws_WhenTeamNotFound));
            await Assert.ThrowsAsync<NotFoundException>(() =>
                svc.CreateAsync(new MatchCreateDto
                {
                    LocalId = id1,
                    VisitanteId = 9999,
                    GolesLocal = 0,
                    GolesVisitante = 0,
                    Fecha = DateTime.UtcNow
                }));
        }

        [Fact]
        public async Task DeleteAsync_Throws_WhenMatchNotFound()
        {
            var (svc, _, _) = await SetupWithTwoTeams(nameof(DeleteAsync_Throws_WhenMatchNotFound));
            await Assert.ThrowsAsync<NotFoundException>(() => svc.DeleteAsync(999));
        }

        [Fact]
        public async Task DeleteAsync_RemovesMatch_WhenExists()
        {
            var (svc, id1, id2) = await SetupWithTwoTeams(nameof(DeleteAsync_RemovesMatch_WhenExists));
            var match = await svc.CreateAsync(new MatchCreateDto
            {
                LocalId = id1, VisitanteId = id2, GolesLocal = 0, GolesVisitante = 0, Fecha = DateTime.UtcNow
            });
            await svc.DeleteAsync(match.Id);
            var found = await svc.GetByIdAsync(match.Id);
            Assert.Null(found);
        }

        [Fact]
        public async Task CreateAsync_Throws_WhenFechaIsFuture()
        {
            var (svc, id1, id2) = await SetupWithTwoTeams(nameof(CreateAsync_Throws_WhenFechaIsFuture));
            await Assert.ThrowsAsync<DomainException>(() =>
                svc.CreateAsync(new MatchCreateDto
                {
                    LocalId = id1,
                    VisitanteId = id2,
                    GolesLocal = 0,
                    GolesVisitante = 0,
                    Fecha = DateTime.UtcNow.AddDays(1)
                }));
        }

        [Fact]
        public async Task UpdateScoreAsync_UpdatesOnlyGoals()
        {
            var (svc, id1, id2) = await SetupWithTwoTeams(nameof(UpdateScoreAsync_UpdatesOnlyGoals));
            var match = await svc.CreateAsync(new MatchCreateDto
            {
                LocalId = id1, VisitanteId = id2, GolesLocal = 0, GolesVisitante = 0, Fecha = DateTime.UtcNow
            });

            var updated = await svc.UpdateScoreAsync(match.Id, new MatchScoreDto { GolesLocal = 3, GolesVisitante = 1 });

            Assert.NotNull(updated);
            Assert.Equal(3, updated!.GolesLocal);
            Assert.Equal(1, updated.GolesVisitante);
            Assert.Equal(id1, updated.LocalId);
        }

        [Fact]
        public async Task UpdateScoreAsync_ReturnsNull_WhenMatchNotFound()
        {
            var (svc, _, _) = await SetupWithTwoTeams(nameof(UpdateScoreAsync_ReturnsNull_WhenMatchNotFound));
            var result = await svc.UpdateScoreAsync(999, new MatchScoreDto { GolesLocal = 1, GolesVisitante = 1 });
            Assert.Null(result);
        }

        [Fact]
        public async Task GetAllAsync_ReturnsPagedResults()
        {
            var ctx = DbContextFactory.CreateInMemory($"Match_{nameof(GetAllAsync_ReturnsPagedResults)}");
            var team1 = new Team { Nombre = "T1" };
            var team2 = new Team { Nombre = "T2" };
            ctx.Teams.AddRange(team1, team2);
            await ctx.SaveChangesAsync();

            for (var i = 0; i < 5; i++)
            {
                ctx.Matches.Add(new Match
                {
                    LocalId = team1.Id, VisitanteId = team2.Id, GolesLocal = i, GolesVisitante = 0, Fecha = DateTime.UtcNow.AddDays(-i)
                });
            }
            await ctx.SaveChangesAsync();

            var svc = new MatchService(ctx, NullLogger<MatchService>.Instance);

            var (firstPage, totalCount) = await svc.GetAllAsync(page: 1, pageSize: 2);
            var (secondPage, _) = await svc.GetAllAsync(page: 2, pageSize: 2);

            Assert.Equal(5, totalCount);
            Assert.Equal(2, firstPage.Count);
            Assert.Equal(2, secondPage.Count);
            Assert.DoesNotContain(firstPage[0].Id, secondPage.Select(m => m.Id));
        }
    }
}
