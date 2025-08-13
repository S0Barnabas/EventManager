using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Options;

namespace EventManager.Api.Authentication;

/// <summary>
/// A custom implementation of <see cref="SignInManager{TUser}"/> that finds users by their e-mail addresses.
/// </summary>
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
    
    /// <summary>
    ///  Attempts to sign in the specified e-mail address and password combination as an asynchronous operation.
    /// </summary>
    /// <param name="email">The e-mail address to sign in.</param>
    /// <param name="password">The password to attempt to sign in with.</param>
    /// <param name="isPersistent">Flag indicating whether the sign-in cookie should persist after the browser is closed.</param>
    /// <param name="lockoutOnFailure">Flag indicating if the user account should be locked if the sign in fails.</param>
    /// <returns>The task object representing the asynchronous operation containing the for the sign-in attempt.</returns>
    public override async Task<SignInResult> PasswordSignInAsync(string email, string password, bool isPersistent, bool lockoutOnFailure)
    {
        if (await UserManager.FindByEmailAsync(email) is not { } user)
        {
            return SignInResult.Failed;
        }
        
        return await PasswordSignInAsync(user, password, isPersistent, lockoutOnFailure);
    }
}