using EventManager.Database.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace EventManager.Database;

public class EventManagerDbContext(DbContextOptions<EventManagerDbContext> options) : IdentityDbContext(options)
{
    public DbSet<Event> Events { get; set; }
    
    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        
        modelBuilder.Entity<Event>()
            .ToTable(tableBuilder => tableBuilder.HasCheckConstraint("CK_PositiveCapacity", $"[{nameof(Event.Capacity)}] > 0"));
    }
}