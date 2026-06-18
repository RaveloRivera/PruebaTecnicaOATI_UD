using CuadrangularAPI.Data;
using Microsoft.EntityFrameworkCore;

namespace CuadrangularAPI.Tests.Helpers
{
    public static class DbContextFactory
    {
        public static AppDbContext CreateInMemory(string dbName)
        {
            var options = new DbContextOptionsBuilder<AppDbContext>()
                .UseInMemoryDatabase(dbName)
                .Options;

            return new AppDbContext(options);
        }
    }
}
