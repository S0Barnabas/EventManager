import { Component, inject } from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import { UserService } from '../services/user-service';
import { Router } from '@angular/router';
import {passwordFormatValidator} from '../validators/custom';

@Component({
  selector: 'app-login',
  imports: [
    ReactiveFormsModule
  ],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})
export class Login {
  private readonly userService = inject(UserService);
  private readonly router = inject(Router);

  loginForm = new FormGroup({
    email: new FormControl('', [
      Validators.required,
      Validators.email,
    ]),
    password: new FormControl('', [
      Validators.required,
      passwordFormatValidator()
    ]),
  });

  get email() {
    return this.loginForm.get('email')!;
  }

  get password() {
    return this.loginForm.get('password')!;
  }

  constructor() {
    this.getUserName();
  }

  private getUserName() {
    this.userService.getUserName().subscribe({
      next: async (name) => {
        this.userService.currentUser.set(name);
        await this.router.navigateByUrl('/events');
      },
      error: _ => this.userService.currentUser.set(undefined)
    });
  }

  isFormInvalid() {
    return this.email.invalid || this.password.invalid;
  }

  isInputInvalid(name: string) {
    const control = this.loginForm.get('email');
    if (!control) return false;

    return control.invalid && (control.touched || control.dirty);
  }

  submitLogin() {
    this.userService
      .login(this.loginForm.value.email ?? '', this.loginForm.value.password ?? '')
      .subscribe({
        next: response => {
          if (response.status === 200 && response.ok) {
            this.getUserName();
            return;
          }
          alert('Login failed');
        }
      });
  }
}
