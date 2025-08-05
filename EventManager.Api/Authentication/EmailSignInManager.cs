using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Options;

namespace EventManager.Api.Authentication;

public class EmailSignInManager : SignInManager<IdentityUser>
{
    public EmailSignInManager(
        UserManager<IdentityUser> userManager, 
        IHttpContextAccessor contextAccessor, 
        IUserClaimsPrincipalFactory<IdentityUser> claimsFactory, 
        IOptions<IdentityOptions> optionsAccessor, 
        ILogger<SignInManager<IdentityUser>> logger, 
        IAuthenticationSchemeProvider schemes, 
        IUserConfirmation<IdentityUser> confirmation) 
        : base(userManager, contextAccessor, claimsFactory, optionsAccessor, logger, schemes, confirmation)
    {
    }

    public override async Task<SignInResult> PasswordSignInAsync(string email, string password, bool isPersistent, bool lockoutOnFailure)
    {
        if (await UserManager.FindByEmailAsync(email) is not { } user)
        {
            return SignInResult.Failed;
        }
        
        return await PasswordSignInAsync(user, password, isPersistent, lockoutOnFailure);
    }
}