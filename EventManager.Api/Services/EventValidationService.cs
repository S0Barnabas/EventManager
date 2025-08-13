using EventManager.Api.DTOs;
using EventManager.Api.Services.Interfaces;

namespace EventManager.Api.Services;

/// <summary>
/// Stores the result of an <see cref="EventDto"/> validation.
/// </summary>
public class EventValidationResult
{
    public bool IsValid { get; }
    
    public List<string>? ErrorMessages { get; }

    /// <summary>
    /// Initializes a new instance of the <see cref="EventValidationResult"/> class, with the <c>IsValid</c> property set to <c>true</c>
    /// </summary>
    public EventValidationResult()
    {
        IsValid = true;
    }
    
    /// <summary>
    /// Initializes a new instance of the <see cref="EventValidationResult"/> class.
    /// </summary>
    /// <param name="errorMessages">The list of error messages to be stored in the result. If the list is empty, the <c>IsValid</c> property will be <c>true</c>, otherwise <c>false</c>.</param>
    public EventValidationResult(params List<string> errorMessages)
    {
        IsValid = errorMessages.Count == 0;
        ErrorMessages = errorMessages;
    }
}

/// <summary>
/// Validates <see cref="EventDto"/> objects.
/// </summary>
public class EventValidationService : IValidationService<EventDto, EventValidationResult>
{
    /// <summary>
    /// Validates the provided <see cref="EventDto"/> object and returns the result.
    /// </summary>
    /// <param name="dto">The <see cref="EventDto"/> to validate.</param>
    /// <returns>An <see cref="EventValidationResult"/> object.</returns>
    public EventValidationResult Validate(EventDto dto)
    {
        var errorMessages = new List<string>();
        
        if (string.IsNullOrWhiteSpace(dto.Name))
            errorMessages.Add("Event name is required and must not be blank!");

        if (string.IsNullOrWhiteSpace(dto.City))
            errorMessages.Add("City name is required and must not be blank!");
        
        if (dto.City.Length is < 1 or > 100)
            errorMessages.Add("City name must be between 1 and 100 characters long!");
        
        if (!string.IsNullOrWhiteSpace(dto.Country) && dto.Country.Length is < 4 or > 128)
            errorMessages.Add("Country name must be between 4 and 128 characters long!");
        
        if (dto.Capacity is < 1)
            errorMessages.Add("Capacity must be greater than 0!");
        
        return new EventValidationResult(errorMessages);
    }
}