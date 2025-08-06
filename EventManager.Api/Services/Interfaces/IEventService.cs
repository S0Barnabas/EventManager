using EventManager.Api.DTOs;
using LanguageExt;
using LanguageExt.Common;

namespace EventManager.Api.Services.Interfaces;

public interface IEventService
{
    public Task<Option<List<EventDto>>> GetAll();

    public Task<Option<EventDto>> GetById(int id);

    public Task<Result<EventDto>> Create(EventDto dto);
    
    public Task<Result<EventDto>> Update(EventDto dto);
    
    public Task<Option<EventDto>> Delete(int id);
}