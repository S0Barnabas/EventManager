using System.Reflection;
using EventManager.Api.DTOs;
using EventManager.Api.Exceptions;
using EventManager.Api.Extensions;
using EventManager.Api.Services.Interfaces;
using EventManager.Database;
using EventManager.Database.Models;
using LanguageExt;
using LanguageExt.Common;
using Microsoft.EntityFrameworkCore;

namespace EventManager.Api.Services;

/// <summary>
/// Provides access to the Events table contents using <c>EventManagerDbContext</c>.
/// </summary>
public class EventService : IEventService
{
    private readonly ILogger<EventService> _logger;
    private readonly EventManagerDbContext _dbContext;
    private readonly IValidationService<EventDto, EventValidationResult> _validationService;
    
    /// <summary>
    /// Initializes a new instance of the <see cref="EventService"/> class.
    /// </summary>
    /// <param name="dbContext">the database context to be used.</param>
    /// <param name="validationService">the service that validates Create/Update operations.</param>
    /// <param name="logger">the logger to be used.</param>
    public EventService(EventManagerDbContext dbContext, IValidationService<EventDto, EventValidationResult> validationService, ILogger<EventService> logger)
    {
        _logger = logger;
        _dbContext = dbContext;
        _validationService = validationService;
    }
    
    /// <summary>
    /// Queries and returns <see cref="EventDto"/>s. Supports ordered/paginated queries.
    /// </summary>
    /// <param name="orderProperty">
    /// The name of the property to order by.
    /// <para>Accepted values: <c>name</c>,<c>country</c>,<c>capacity</c>. Other values will be ignored, and results will not be ordered.</para>
    /// </param>
    /// <param name="orderDirection">
    /// The order direction.
    /// <para>Accepted values: <c>0</c> (none), <c>1</c> (asc), <c>2</c> (desc). Other values will be ignored, and results will not be ordered.</para>
    /// </param>
    /// <param name="pageIndex">
    /// The requested page index.
    /// <para>This is how many times <c>pageSize</c> number of elements will be skipped. If <c>pageSize</c> is 0, this value will be ignored.</para>
    /// </param>
    /// <param name="pageSize">The page size (the maximum number of values to return).</param>
    /// <returns>
    /// A <see cref="Task"/>, the result of which is an <see cref="Option{T}"/> of <see cref="List{T}"/> of <see cref="EventDto"/>s.
    /// </returns>
    public async Task<Option<List<EventDto>>> GetEvents(string orderProperty = "name", int orderDirection = 0, int pageIndex = 0, int pageSize = 0)
    {
        var entities = _dbContext.Events.AsNoTracking();

        var orderedItems = (orderDirection, orderProperty) switch
        {
            (1, "name") => entities.OrderBy(e => e.Name),
            (1, "city") => entities.OrderBy(e => e.City),
            (1, "country") => entities.OrderBy(e => e.Country),
            (2, "name") => entities.OrderByDescending(e => e.Name),
            (2, "city") => entities.OrderByDescending(e => e.City),
            (2, "country") => entities.OrderByDescending(e => e.Country),
            _ => entities
        };
        
        var page = pageSize switch
        {
            > 0 => await orderedItems
                .Skip(pageIndex * pageSize)
                .Take(pageSize)
                .Select(e => e.ToDto())
                .ToListAsync(),
            _ => await orderedItems
                .Select(e => e.ToDto())
                .ToListAsync()
        };
        
        _logger.LogInformation("Page (index={PageIndex}) of {PageSize} items returned", pageIndex, pageSize);
        
        return page.Count == 0 ? null : page;
    }

    /// <summary>
    /// Calculates and returns the page count based on the provided page size.
    /// </summary>
    /// <param name="pageSize">The number of elements in a page.</param>
    /// <returns>A <see cref="Task"/>, the result of which is the number of pages.</returns>
    public async Task<int> GetPageCount(int pageSize)
    {
        var pageCount = (int)Math.Ceiling(await _dbContext.Events.CountAsync() / (double)pageSize);
        _logger.LogInformation("Page count is {pageCount} for page size {pageSize}", pageCount, pageSize);
        return pageCount;
    }

    /// <summary>
    /// Finds and returns an <see cref="EventDto"/> by its <c>Id</c>.
    /// </summary>
    /// <param name="id">The <c>Id</c> to search for.</param>
    /// <returns>A <see cref="Task"/>, the result of which is an <see cref="Option{T}"/> of <see cref="EventDto"/>.</returns>
    public async Task<Option<EventDto>> GetById(int id)
    {
        _logger.LogInformation("Event with id={id} requested", id);
        var entity = await _dbContext.Events.FindAsync(id);
        
        if (entity is null) _logger.LogWarning("Event with id={id} was not found", id);
        
        return entity?.ToDto();
    }

    /// <summary>
    /// Inserts an <see cref="Event"/> into the Events table, based on the provided <see cref="EventDto"/> if it passes validation.
    /// </summary>
    /// <param name="dto">The <see cref="EventDto"/> that will be used to create a new <see cref="Event"/> entity.</param>
    /// <returns>
    /// A <see cref="Task"/>, the result of which is a <see cref="Result{T}"/> of <see cref="EventDto"/>
    /// <para>
    /// If the operation fails, the <see cref="Result{T}"/> object will store an instance of <see cref="EventValidationException"/> as its value.
    /// </para>
    /// </returns>
    public async Task<Result<EventDto>> Create(EventDto dto)
    {
        var result = _validationService.Validate(dto);
        if (!result.IsValid)
        {
            _logger.LogWarning("Could not create event. Validation errors: {errors}", result.ErrorMessages);
            return new Result<EventDto>(new EventValidationException(result.ErrorMessages!));
        }

        var entity = dto.ToEntity();
        
        _dbContext.Events.Add(entity);
        await _dbContext.SaveChangesAsync();
        
        _logger.LogInformation("Event created with id={id}", entity.Id);
        return entity.ToDto();
    }

    /// <summary>
    /// Updates an <see cref="Event"/> in the Events table, based on the provided <see cref="EventDto"/> if it passes validation.
    /// </summary>
    /// <param name="dto">The <see cref="EventDto"/> that will be used to create a new <see cref="Event"/> entity.</param>
    /// <returns>
    /// A <see cref="Task"/>, the result of which is a <see cref="Result{T}"/> of <see cref="EventDto"/>
    /// <para>
    /// If the operation fails, the <see cref="Result{T}"/> object will store an instance of one of the following exceptions as its value:
    /// <exception cref="EventNotFoundException">if the <c>Id</c> property of the <see cref="EventDto"/> does not match any records in the table.</exception>
    /// <exception cref="EventValidationException">if the <see cref="EventDto"/> did not pass validation.</exception>
    /// </para>
    /// </returns>
    public async Task<Result<EventDto>> Update(EventDto dto)
    {
        if (await _dbContext.Events.FindAsync(dto.Id) is not { } entity)
        {
            _logger.LogWarning("Event with id={id} was not found", dto.Id);
            return new Result<EventDto>(new EventNotFoundException(dto.Id));
        }
        
        var result = _validationService.Validate(dto);
        if (!result.IsValid)
        {
            _logger.LogWarning("Could not update event. Validation errors: {errors}", result.ErrorMessages);
            return new Result<EventDto>(new EventValidationException(result.ErrorMessages!));
        }
        
        entity.Update(dto);
        await _dbContext.SaveChangesAsync();
        
        _logger.LogInformation("Event updated with id={id}", entity.Id);
        return entity.ToDto();
    }

    /// <summary>
    /// Finds and removes an <see cref="EventDto"/> from the Events table by its <c>Id</c>.
    /// </summary>
    /// <param name="id">The <c>Id</c> to search for.</param>
    /// <returns>A <see cref="Task"/>, the result of which is an <see cref="Option{T}"/> of <see cref="EventDto"/>.</returns>
    public async Task<Option<EventDto>> Delete(int id)
    {
        if (await _dbContext.Events.FindAsync(id) is not { } entity)
        {
            _logger.LogWarning("Event with id={id} was not found", id);
            return null;
        }
        
        var dto = entity.ToDto();
        _dbContext.Events.Remove(entity);
        await _dbContext.SaveChangesAsync();
        _logger.LogInformation("Event deleted with id={id}", id);
        
        return dto;
    }
}