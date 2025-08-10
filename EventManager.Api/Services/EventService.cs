using System.Reflection;
using EventManager.Api.DTOs;
using EventManager.Api.Exceptions;
using EventManager.Api.Extensions;
using EventManager.Api.Services.Interfaces;
using EventManager.Database;
using LanguageExt;
using LanguageExt.Common;
using Microsoft.EntityFrameworkCore;

namespace EventManager.Api.Services;

public class EventService : IEventService
{
    private const BindingFlags _flags = BindingFlags.Public | BindingFlags.Instance | BindingFlags.DeclaredOnly | BindingFlags.IgnoreCase;
    
    private readonly EventManagerDbContext _dbContext;

    private readonly IValidationService<EventDto, EventValidationResult> _validationService;
    
    public EventService(EventManagerDbContext dbContext,  IValidationService<EventDto, EventValidationResult> validationService)
    {
        _dbContext = dbContext;
        _validationService = validationService;
    }

    public async Task<Option<List<EventDto>>> GetAll(string orderProperty = "name", int orderDirection = 0, int pageIndex = 0, int pageSize = 10)
    {
        var orderPropertyInfo = typeof(EventDto).GetProperty(orderProperty, _flags);

        var entities = await _dbContext.Events.AsNoTracking().Select(e => e.ToDto()).ToListAsync();
        
        var page = orderDirection switch
        {
            1 => entities
                .OrderBy(e => orderPropertyInfo == null ? e.Name : orderPropertyInfo.GetValue(e))
                .Skip(pageIndex * pageSize)
                .Take(pageSize)
                .ToList(),
            2 => entities
                .OrderByDescending(e => orderPropertyInfo == null ? e.Name : orderPropertyInfo.GetValue(e))
                .Skip(pageIndex * pageSize)
                .Take(pageSize)
                .ToList(),
            _ => entities
                .Skip(pageIndex * pageSize)
                .Take(pageSize)
                .ToList()
        };

        return page.Count == 0 ? null : page;
    }

    public async Task<int> GetPageCount(int pageSize)
    {
        return (int)Math.Ceiling(await _dbContext.Events.CountAsync() / (double)pageSize);
    }

    public async Task<Option<EventDto>> GetById(int id)
    {
        var entity = await _dbContext.Events.FindAsync(id);
        return entity?.ToDto();
    }

    public async Task<Result<EventDto>> Create(EventDto dto)
    {
        var result = _validationService.Validate(dto);
        if (!result.IsValid) 
            return new Result<EventDto>(new EventValidationException(result.ErrorMessages!));

        var entity = dto.ToEntity();
        
        _dbContext.Events.Add(entity);
        await _dbContext.SaveChangesAsync();
        
        return entity.ToDto();
    }

    public async Task<Result<EventDto>> Update(EventDto dto)
    {
        if (await _dbContext.Events.FindAsync(dto.Id) is not {} entity)
            return new Result<EventDto>(new EventNotFoundException(dto.Id));
        
        var result = _validationService.Validate(dto);
        if (!result.IsValid) 
            return new Result<EventDto>(new EventValidationException(result.ErrorMessages!));
        
        entity.Update(dto);
        await _dbContext.SaveChangesAsync();
        
        return entity.ToDto();
    }

    public async Task<Option<EventDto>> Delete(int id)
    {
        if (await _dbContext.Events.FindAsync(id) is not { } entity) return null;
        
        var dto = entity.ToDto();
        _dbContext.Events.Remove(entity);
        await _dbContext.SaveChangesAsync();
        
        return dto;
    }
}