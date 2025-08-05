using EventManager.Api.Authentication;
using EventManager.Api.DTOs;
using EventManager.Api.Extensions;
using EventManager.Api.Services;
using EventManager.Database;
using LanguageExt;
using LanguageExt.Common;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddDbContext<EventManagerDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DBEventManager")));

builder.Services.AddScoped<EventService>();

builder.Services.AddAuthorization();
builder.Services
    .AddAuthentication()
    .AddCookie(IdentityConstants.ApplicationScheme, options => options.LoginPath = new PathString("/login"));

builder.Services
    .AddIdentityCore<IdentityUser>(options =>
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
    if (filter.HttpContext.Request.Path != "/login" || (filter.HttpContext.User.Identity?.IsAuthenticated ?? false))
        return Results.Forbid();
    return await next(filter);
});

var eventsRoute = app.MapGroup("/events");
eventsRoute.RequireAuthorization();

eventsRoute.MapGet("/", async (EventService service) =>
{
    Option<List<EventDto>> dtosOption = await service.GetAll();
    return dtosOption.Match(Results.Ok, Results.NoContent);
})
.Produces<List<EventDto>>();

eventsRoute.MapGet("/{id:int}", async (EventService service, int id) =>
{
    Option<EventDto> dtoOption = await service.GetById(id);
    return dtoOption.Match(Results.Ok, Results.NotFound());
})
.Produces<EventDto>();

eventsRoute.MapPost("/create", async (EventService service, EventDto dto) =>
{
    Result<EventDto> dtoResult = await service.Create(dto);
    return dtoResult.Match(
        createdDto => Results.Created($"/events/{createdDto.Id}", createdDto), 
        error => Results.BadRequest(error.Message));
})
.Produces<EventDto>()
.Produces<string>();

eventsRoute.MapPost("/update", async (EventService service, EventDto dto) =>
{
    Result<EventDto> dtoResult = await service.Update(dto);
    return dtoResult.Match(Results.Ok, error => Results.BadRequest(error.Message));
})
.Produces<EventDto>()
.Produces<string>();

eventsRoute.MapDelete("/{id:int}", async (EventService service, int id) => 
{
    Option<EventDto> dtoOption = await service.Delete(id);
    return dtoOption.Match(Results.Ok, Results.NotFound());
})
.Produces<EventDto>();

app.Run();