namespace EventManager.Api.Exceptions;

public class EventValidationException : Exception
{
    public IEnumerable<string> ErrorMessages { get; }

    public EventValidationException(params IEnumerable<string> errorMessages)
    {
        ErrorMessages = errorMessages;
    }
}