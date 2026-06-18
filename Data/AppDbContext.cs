using CuadrangularAPI.Models;
using Microsoft.EntityFrameworkCore;

namespace CuadrangularAPI.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions <AppDbContext> options)
            : base(options)
        {
        }
        public DbSet<Team> Teams { get; set; }

        public DbSet<Match> Matches{  get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<Team>()
                .HasIndex(t => t.Nombre)
                .IsUnique();

            modelBuilder.Entity<Match>()
                .HasOne(m => m.Local)
                .WithMany()
                .HasForeignKey(m => m.LocalId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Match>()
                .HasOne(m => m.Visitante)
                .WithMany()
                .HasForeignKey(m => m.VisitanteId)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}
