using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace EventManager.Database.Design;

public class EventManagerDesignTimeDbContext : IDesignTimeDbContextFactory<EventManagerDbContext>
{
    public EventManagerDbContext CreateDbContext(string[] args)
    {
        return new EventManagerDbContext(new DbContextOptionsBuilder<EventManagerDbContext>()
            .UseSqlServer(@"Server=(localdb)\mssqllocaldb;Database=EventManager").Options);
    }
}