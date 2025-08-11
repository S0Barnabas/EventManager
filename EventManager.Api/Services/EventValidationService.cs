using EventManager.Api.DTOs;
using EventManager.Api.Services.Interfaces;

namespace EventManager.Api.Services;

public class EventValidationResult
{
    public bool IsValid { get; }
    
    public List<string>? ErrorMessages { get; }

    public EventValidationResult()
    {
        IsValid = true;
    }
    
    public EventValidationResult(params List<string> errorMessages)
    {
        IsValid = errorMessages.Count == 0;
        ErrorMessages = errorMessages;
    }
}

public class EventValidationService : IValidationService<EventDto, EventValidationResult>
{
    public EventValidationResult Validate(EventDto dto)
    {
        var errorMessages = new List<string>();
        
        if (string.IsNullOrWhiteSpace(dto.Name))
            errorMessages.Add("Event name is required and must not be blank!");

        if (string.IsNullOrWhiteSpace(dto.City))
            errorMessages.Add("City name is required and must not be blank!");
        
        if (dto.City.Length is < 1 or > 100)
            errorMessages.Add("City name must be between 1 and 100 characters long!");
        
        if (string.IsNullOrWhiteSpace(dto.Country))
            errorMessages.Add("Country name must not be blank!");
        
        if (dto.Country?.Length is < 4 or > 128)
            errorMessages.Add("Country name must be between 4 and 128 characters long!");
        
        if (dto.Capacity is < 1)
            errorMessages.Add("Capacity must be greater than 0!");
        
        return new EventValidationResult(errorMessages);
    }
}