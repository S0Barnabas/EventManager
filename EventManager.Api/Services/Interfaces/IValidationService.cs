namespace EventManager.Api.Services.Interfaces;

public interface IValidationService<in TModel, out TResult>
{
    public TResult Validate(TModel model);
}