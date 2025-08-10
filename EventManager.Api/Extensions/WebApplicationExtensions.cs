using Bogus;
using EventManager.Database;
using EventManager.Database.Models;
using Microsoft.AspNetCore.Identity;

namespace EventManager.Api.Extensions;

public static class WebApplicationExtensions
{
    private static readonly (string name, string email, string password)[] _userData =
    [
        ("User_1", "user1@eventmgr.com", "Password1"),
        ("User_2", "user2@eventmgr.com", "Password2"),
        ("User_3", "user3@eventmgr.com", "Password3")
    ];
    
    public static async Task<WebApplication> SeedUserData(this WebApplication app)
    {
        using var scope = app.Services.CreateScope();
        var userManager = scope.ServiceProvider.GetRequiredService<UserManager<IdentityUser>>();
        
        foreach (var userData in _userData)
        {
            if (await userManager.FindByEmailAsync(userData.name) is not null) continue;

            var user = new IdentityUser(userData.name)
            {
                Email = userData.email,
                LockoutEnabled = false,
            };
            await userManager.CreateAsync(user, userData.password);
        }

        return app;
    }

    public static async Task<WebApplication> SeedEventData(this WebApplication app)
    {
        using var scope = app.Services.CreateScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<EventManagerDbContext>();
        
        var eventsCount = dbContext.Events.Count();
        
        var faker = new Faker();

        for (int i = eventsCount; i < 100; i++)
        {
            var entity = new Event
            {
                Name = faker.Lorem.Sentence(1, 3),
                City = faker.Address.City(),
                Country = faker.Address.Country(),
                Capacity = faker.Random.Int(1, 100000)
            };
            
            dbContext.Events.Add(entity);
        }
        await dbContext.SaveChangesAsync();
        return app;
    }
}