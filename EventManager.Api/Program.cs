using System.Security.Claims;
using EventManager.Api.Authentication;
using EventManager.Api.Extensions;
using EventManager.Database;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddDbContext<EventManagerDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DBEventManager")));

builder.Services.AddAuthorization();
builder.Services
    .AddAuthentication()
    .AddCookie(IdentityConstants.ApplicationScheme);

builder.Services.AddIdentityCore<IdentityUser>(options =>
{
    options.Password.RequireLowercase = true;
    options.Password.RequireUppercase = true;
    options.Password.RequireDigit = true;
    options.Password.RequireNonAlphanumeric = false;
    options.User.RequireUniqueEmail = true;
})
.AddEntityFrameworkStores<EventManagerDbContext>()
.AddApiEndpoints()
.AddSignInManager<EmailSignInManager>();

var app = builder.Build();

await app.SeedUserData();

app.UseHttpsRedirection();

app.MapIdentityApi<IdentityUser>().AddEndpointFilter(async (filter, next) =>
{
    if (filter.HttpContext.Request.Path != "/login")
        return Results.Forbid();
    return await next(filter);
});

app.MapGet("users",
        async (EventManagerDbContext db) => await db.Users.AsNoTracking().ToListAsync())
    .Produces<string[]>();

app.Run();