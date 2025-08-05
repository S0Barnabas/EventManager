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
            if (await userManager.FindByEmailAsync(userData.email) is { } user)
            {
                await userManager.SetLockoutEnabledAsync(user, false);
                continue;
            }
            
            user = new IdentityUser(userData.name)
            {
                Email = userData.email,
                LockoutEnabled = false,
            };
            await userManager.CreateAsync(user, userData.password);
        }

        return app;
    }
}