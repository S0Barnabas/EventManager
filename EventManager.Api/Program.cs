using EventManager.Database;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddDbContext<EventManagerDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DBEventManager")));

var app = builder.Build();

app.UseHttpsRedirection();

app.Run();