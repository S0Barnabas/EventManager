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

public class EventService : IEventService
{
    private const BindingFlags _flags = BindingFlags.Public | BindingFlags.Instance | BindingFlags.DeclaredOnly | BindingFlags.IgnoreCase;
    
    private readonly ILogger<EventService> _logger;
    private readonly EventManagerDbContext _dbContext;
    private readonly IValidationService<EventDto, EventValidationResult> _validationService;
    
    public EventService(EventManagerDbContext dbContext,  IValidationService<EventDto, EventValidationResult> validationService, ILogger<EventService> logger)
    {
        _logger = logger;
        _dbContext = dbContext;
        _validationService = validationService;
    }

    public async Task<Option<List<EventDto>>> GetAll(string orderProperty = "name", int orderDirection = 0, int pageIndex = 0, int pageSize = 0)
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

    public async Task<int> GetPageCount(int pageSize)
    {
        var pageCount = (int)Math.Ceiling(await _dbContext.Events.CountAsync() / (double)pageSize);
        _logger.LogInformation("Page count is {pageCount} for page size {pageSize}", pageCount, pageSize);
        return pageCount;
    }

    public async Task<Option<EventDto>> GetById(int id)
    {
        _logger.LogInformation("Event with id={id} requested", id);
        var entity = await _dbContext.Events.FindAsync(id);
        
        if (entity is null) _logger.LogWarning("Event with id={id} was not found", id);
        
        return entity?.ToDto();
    }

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