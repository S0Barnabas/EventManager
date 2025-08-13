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
        options.User.RequireUniqueEmail = true; //we find users by email so they must be unique
    })
    .AddEntityFrameworkStores<EventManagerDbContext>()
    .AddApiEndpoints()
    .AddSignInManager<EmailSignInManager>(); //add custom EmailSignInManager to IdentityApi (order is important here)



var app = builder.Build();

await app.SeedUserData();
await app.SeedEventData();

app.UseHttpsRedirection();

//Map default Idenity API endpoints and block all of them except /login.
//Login is also blocked if the user sending the request is not authenticated
app.MapIdentityApi<IdentityUser>().AddEndpointFilter(async (filter, next) =>
{
    if (filter.HttpContext.Request.Path != "/login" || (filter.HttpContext.User.Identity?.IsAuthenticated ?? false))
        return Results.Forbid();
    return await next(filter);
});

//Api endpoint that returns the username of the user sending the request
app.MapGet("/user", (HttpContext httpContext) => Results.Ok(httpContext.User.Identity?.Name)).RequireAuthorization();

//Api endpoint for logging out the user sending the request
app.MapPost("/logout", async (SignInManager<IdentityUser> signInManager) =>
{
    await signInManager.SignOutAsync().ConfigureAwait(false);
})
.RequireAuthorization();

//Map the /events root route and configure Identity API authorization for all child routes
var eventsRoute = app.MapGroup("/events");
eventsRoute.RequireAuthorization();

//Api endpoint that retrieves a list of events in the response body or a NoContent response
eventsRoute.MapGet("/", async (IEventService service, 
        [FromQuery(Name = "op")] string orderProperty = "name", 
        [FromQuery(Name = "od")] int orderDirection = 0, 
        [FromQuery(Name = "pi")] int pageIndex = 0, 
        [FromQuery(Name = "ps")] int pageSize = 10) =>
{
    Option<List<EventDto>> dtosOption = await service.GetEvents(orderProperty, orderDirection, pageIndex, pageSize);
    return dtosOption.Match(Results.Ok, Results.NoContent);
})
.Produces<List<EventDto>>();

//Api endpont that retrieves the page count based on the provided page size 
eventsRoute.MapGet("/pagecount/{pageSize:int}", async (IEventService service, int pageSize) => await service.GetPageCount(pageSize));

//Api endpoint that retrieves an event based on the provided ID in the response body or a NotFound response
eventsRoute.MapGet("/{id:int}", async (IEventService service, int id) =>
{
    Option<EventDto> dtoOption = await service.GetById(id);
    return dtoOption.Match(Results.Ok, Results.NotFound());
})
.Produces<EventDto>();

//Api endpoint for creating and inserting an event into the database.
//If the operation is successful, the Result object contains the DTO of the inserted record.
//Otherwise, the Result object will contain an EventValidationException.
//If this is the case, then the error messages are returned in a BadRequest response.
eventsRoute.MapPost("/create", async (IEventService service, EventDto dto) =>
{
    Result<EventDto> dtoResult = await service.Create(dto);
    return dtoResult.Match(
        createdDto => Results.Created($"/events/{createdDto.Id}", createdDto), 
        error => Results.BadRequest((error as EventValidationException)?.ErrorMessages));
})
.Produces<EventDto>()
.Produces<IEnumerable<string>>();

//Api endpoint for updating an event in the database.
//If the operation is successful, the Result object contains the DTO of the updated record.
//Otherwise, the Result object will contain an EventNotFoundException or an EventValidationException.
//If this is the case, then the error messages are returned in a BadRequest response.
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

//Api endpoint for removing an event from the database,
//based on the provided ID in the response body or a NotFound response
eventsRoute.MapDelete("/{id:int}", async (IEventService service, int id) => 
{
    Option<EventDto> dtoOption = await service.Delete(id);
    return dtoOption.Match(Results.Ok, Results.NotFound());
})
.Produces<EventDto>();

app.Run();