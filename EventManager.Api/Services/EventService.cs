using EventManager.Api.DTOs;
using EventManager.Api.Exceptions;
using EventManager.Api.Extensions;
using EventManager.Database;
using LanguageExt;
using LanguageExt.Common;
using Microsoft.EntityFrameworkCore;

namespace EventManager.Api.Services;

public class EventService
{
    private readonly EventManagerDbContext _dbContext;

    public EventService(EventManagerDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<Option<List<EventDto>>> GetAll()
    {
        var entities = await _dbContext.Events
            .AsNoTracking()
            .Select(e => e.ToDto())
            .ToListAsync();

        return entities.Count == 0 ? null : entities;
    }

    public async Task<Option<EventDto>> GetById(int id)
    {
        var entity = await _dbContext.Events.FindAsync(id);

        return entity?.ToDto();
    }

    public async Task<Result<EventDto>> Create(EventDto dto)
    {
        //TODO: Validate
        
        var entity = dto.ToEntity();
        
        _dbContext.Events.Add(entity);
        await _dbContext.SaveChangesAsync();
        
        return entity.ToDto();
    }

    public async Task<Result<EventDto>> Update(EventDto dto)
    {
        if (await _dbContext.Events.FindAsync(dto.Id) is not {} entity)
            return new Result<EventDto>(new EventNotFoundException(dto.Id));
        
        //TODO: Validate
        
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