using EventManager.Api.DTOs;
using EventManager.Database.Models;

namespace EventManager.Api.Extensions;

/// <summary>
/// Declares extension methods for <see cref="Event"/> and <see cref="EventDto"/>.
/// </summary>
public static class MappingExtensions
{
    /// <summary>
    /// Converts an <see cref="Event"/> object to an <see cref="EventDto"/> object.
    /// </summary>
    /// <param name="entity">The <see cref="Event"/> object to convert to an <see cref="EventDto"/> object.</param>
    /// <returns>An <see cref="EventDto"/> object.</returns>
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
    
    /// <summary>
    /// Converts an <see cref="EventDto"/> object to an <see cref="Event"/> object.
    /// </summary>
    /// <param name="dto">The <see cref="EventDto"/> object to convert to an <see cref="Event"/> object.</param>
    /// <returns>An <see cref="Event"/> object.</returns>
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
    
    /// <summary>
    /// Updates an <see cref="Event"/> object with the values of an <see cref="EventDto"/> object.
    /// </summary>
    /// <param name="entity">The <see cref="Event"/> object to update.</param>
    /// <param name="dto">The <see cref="EventDto"/> object that stores the values that the <see cref="Event"/> object will receive.</param>
    public static void Update(this Event entity, EventDto dto)
    {
        entity.Name = dto.Name;
        entity.City = dto.City;
        entity.Country = dto.Country;
        entity.Capacity = dto.Capacity;
    }
}