using EventManager.Api.DTOs;
using EventManager.Database.Models;

namespace EventManager.Api.Extensions;

public static class MappingExtensions
{
    public static EventDto ToDto(this Event entity)
    {
        return new EventDto
        {
            Id = entity.Id,
            Name = entity.Name,
            City = entity.City,
            Country = entity.Country,
            Capacity = entity.Capacity
        };
    }

    public static Event ToEntity(this EventDto dto)
    {
        var entity = new Event
        {
            Name = dto.Name,
            City = dto.City,
            Country = dto.Country,
            Capacity = dto.Capacity
        };

        if (!dto.Id.HasValue) return entity;
        
        entity.Id = dto.Id.Value;
        return entity;
    }
    
    public static void Update(this Event entity, EventDto dto)
    {
        entity.Name = dto.Name;
        entity.City = dto.City;
        entity.Country = dto.Country;
        entity.Capacity = dto.Capacity;
    }
}