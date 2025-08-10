using EventManager.Api.Authentication;
using EventManager.Api.DTOs;
using EventManager.Api.Exceptions;
using EventManager.Api.Extensions;
using EventManager.Api.Services;
using EventManager.Api.Services.Interfaces;
using EventManager.Database;
using LanguageExt;
using LanguageExt.Common;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddDbContext<EventManagerDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DBEventManager")));

builder.Services.AddScoped<IValidationService<EventDto, EventValidationResult>, EventValidationService>();
builder.Services.AddScoped<IEventService, EventService>();

builder.Services.AddAuthorization();
builder.Services
    .AddAuthentication()
    .AddCookie(IdentityConstants.ApplicationScheme);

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
await app.SeedEventData();

app.UseHttpsRedirection();

app.MapIdentityApi<IdentityUser>().AddEndpointFilter(async (filter, next) =>
{
    if (filter.HttpContext.Request.Path != "/login" || (filter.HttpContext.User.Identity?.IsAuthenticated ?? false))
        return Results.Forbid();
    return await next(filter);
});

app.MapGet("/user", (HttpContext httpContext) => Results.Ok(httpContext.User.Identity?.Name))
    .RequireAuthorization();

app.MapPost("/logout", async (HttpContext httpContext, SignInManager<IdentityUser> signInManager) =>
{
    await signInManager.SignOutAsync().ConfigureAwait(false);
})
.RequireAuthorization();

var eventsRoute = app.MapGroup("/events");
eventsRoute.RequireAuthorization();

eventsRoute.MapGet("/", async (IEventService service, 
        [FromQuery(Name = "op")] string orderProperty = "name", 
        [FromQuery(Name = "od")] int orderDirection = 0, 
        [FromQuery(Name = "pi")] int pageIndex = 0, 
        [FromQuery(Name = "ps")] int pageSize = 10) =>
{
    Option<List<EventDto>> dtosOption = await service.GetAll(orderProperty, orderDirection, pageIndex, pageSize);
    return dtosOption.Match(Results.Ok, Results.NoContent);
})
.Produces<List<EventDto>>();

eventsRoute.MapGet("/pagecount/{pageSize:int}", async (IEventService service, int pageSize) => await service.GetPageCount(pageSize));

eventsRoute.MapGet("/{id:int}", async (IEventService service, int id) =>
{
    Option<EventDto> dtoOption = await service.GetById(id);
    return dtoOption.Match(Results.Ok, Results.NotFound());
})
.Produces<EventDto>();

eventsRoute.MapPost("/create", async (IEventService service, EventDto dto) =>
{
    Result<EventDto> dtoResult = await service.Create(dto);
    return dtoResult.Match(
        createdDto => Results.Created($"/events/{createdDto.Id}", createdDto), 
        error => error switch
        {
            EventValidationException e => Results.BadRequest(e.ErrorMessages),
            _ => Results.BadRequest(error.Message)
        });
})
.Produces<EventDto>()
.Produces<string>()
.Produces<IEnumerable<string>>();

eventsRoute.MapPost("/update", async (IEventService service, EventDto dto) =>
{
    Result<EventDto> dtoResult = await service.Update(dto);
    return dtoResult.Match(
        Results.Ok, 
        error => error switch
        {
            EventValidationException e => Results.BadRequest(e.ErrorMessages),
            _ => Results.BadRequest(error.Message)
        });
})
.Produces<EventDto>()
.Produces<string>()
.Produces<IEnumerable<string>>();

eventsRoute.MapDelete("/{id:int}", async (IEventService service, int id) => 
{
    Option<EventDto> dtoOption = await service.Delete(id);
    return dtoOption.Match(Results.Ok, Results.NotFound());
})
.Produces<EventDto>();

app.Run();