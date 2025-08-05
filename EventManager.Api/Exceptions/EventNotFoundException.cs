namespace EventManager.Api.Exceptions;

public class EventNotFoundException(int? eventId) : Exception($"Event with Id '{eventId.ToString() ?? "NULL"}' not found");