using EventManager.Database.Models;
using Microsoft.EntityFrameworkCore;

namespace EventManager.Database;

public class EventManagerDbContext(DbContextOptions<EventManagerDbContext> options) : DbContext(options)
{
    public DbSet<Event> Events { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Event>()
            .ToTable(tableBuilder => tableBuilder.HasCheckConstraint("CK_PositiveCapacity", $"[{nameof(Event.Capacity)}] > 0"));
    }
}