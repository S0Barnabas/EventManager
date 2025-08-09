import {Component, inject, signal, WritableSignal} from '@angular/core';
import {Router, RouterOutlet} from '@angular/router';
import {UserService} from '../services/user-service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
   readonly userService = inject(UserService);
   private readonly router = inject(Router);

   constructor() {
    this.getUserName();
   }

   private getUserName() {
     this.userService.getUserName().subscribe({
       next: (name) => this.userService.currentUser.set(name),
       error: async _ => {
         this.userService.currentUser.set(undefined);
         await this.router.navigateByUrl('/login');
       }
     });
   }

   logoutUser() {
     this.userService.logout()
       .subscribe({
         next: async _ => {
           this.userService.currentUser.set(undefined);
           await this.router.navigateByUrl('/login')
         },
         error: _ => alert('Logout failed!'),
       });
   }
}
