using EventManager.Api.DTOs;
using LanguageExt;
using LanguageExt.Common;

namespace EventManager.Api.Services.Interfaces;

public interface IEventService
{
    public Task<Option<List<EventDto>>> GetEvents(string orderProperty = "name", int orderDirection = 0, int pageIndex = 0, int pageSize = 0);

    public Task<int> GetPageCount(int pageSize);
    
    public Task<Option<EventDto>> GetById(int id);

    public Task<Result<EventDto>> Create(EventDto dto);
    
    public Task<Result<EventDto>> Update(EventDto dto);
    
    public Task<Option<EventDto>> Delete(int id);
}