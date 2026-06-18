using CuadrangularAPI.Models;
using CuadrangularAPI.Services;
using CuadrangularAPI.Tests.Helpers;
using Microsoft.Extensions.Logging.Abstractions;

namespace CuadrangularAPI.Tests.Services
{
    public class StandingServiceTests
    {
        [Fact]
        public async Task GetStandingsAsync_ReturnsEmptyList_WhenNoTeams()
        {
            var ctx = DbContextFactory.CreateInMemory(nameof(GetStandingsAsync_ReturnsEmptyList_WhenNoTeams));
            var svc = new StandingService(ctx, NullLogger<StandingService>.Instance);
            var result = await svc.GetStandingsAsync();
            Assert.Empty(result);
        }

        [Fact]
        public async Task GetStandingsAsync_CalculatesPoints_Correctly()
        {
            var ctx = DbContextFactory.CreateInMemory(nameof(GetStandingsAsync_CalculatesPoints_Correctly));
            var team1 = new Team { Nombre = "A" };
            var team2 = new Team { Nombre = "B" };
            ctx.Teams.AddRange(team1, team2);
            await ctx.SaveChangesAsync();

            // A wins 2-0
            ctx.Matches.Add(new Match
            {
                LocalId = team1.Id, VisitanteId = team2.Id,
                GolesLocal = 2, GolesVisitante = 0,
                Fecha = DateTime.UtcNow
            });
            await ctx.SaveChangesAsync();

            var svc = new StandingService(ctx, NullLogger<StandingService>.Instance);
            var standings = await svc.GetStandingsAsync();

            var standingA = standings.First(s => s.Nombre == "A");
            var standingB = standings.First(s => s.Nombre == "B");

            Assert.Equal(3, standingA.Puntos);
            Assert.Equal(0, standingB.Puntos);
            Assert.Equal(1, standingA.Ganados);
            Assert.Equal(1, standingB.Perdidos);
        }

        [Fact]
        public async Task GetStandingsAsync_OrdersByPoints_ThenGoalDifference()
        {
            var ctx = DbContextFactory.CreateInMemory(nameof(GetStandingsAsync_OrdersByPoints_ThenGoalDifference));
            var t1 = new Team { Nombre = "T1" };
            var t2 = new Team { Nombre = "T2" };
            var t3 = new Team { Nombre = "T3" };
            ctx.Teams.AddRange(t1, t2, t3);
            await ctx.SaveChangesAsync();

            ctx.Matches.AddRange(
                new Match { LocalId = t1.Id, VisitanteId = t2.Id, GolesLocal = 1, GolesVisitante = 0, Fecha = DateTime.UtcNow },
                new Match { LocalId = t1.Id, VisitanteId = t3.Id, GolesLocal = 3, GolesVisitante = 0, Fecha = DateTime.UtcNow },
                new Match { LocalId = t2.Id, VisitanteId = t3.Id, GolesLocal = 1, GolesVisitante = 0, Fecha = DateTime.UtcNow }
            );
            await ctx.SaveChangesAsync();

            var svc = new StandingService(ctx, NullLogger<StandingService>.Instance);
            var standings = await svc.GetStandingsAsync();

            // T1: 6pts, T2: 3pts, T3: 0pts
            Assert.Equal("T1", standings[0].Nombre);
            Assert.Equal("T2", standings[1].Nombre);
            Assert.Equal("T3", standings[2].Nombre);
        }
    }
}
