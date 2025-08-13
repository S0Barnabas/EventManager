import {Component, inject, TemplateRef} from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import { UserService } from '../services/user-service';
import { Router } from '@angular/router';
import {passwordFormatValidator} from '../validators/custom';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';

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
  private readonly modalService = inject(NgbModal);

  loginForm = new FormGroup({
    email: new FormControl('', [
      Validators.required,
      Validators.email,
    ]),
    password: new FormControl('', [
      Validators.required,
      Validators.minLength(6),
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

  //Requests the username
  private getUserName() {
    this.userService.getUserName().subscribe({
      next: async (name) => {
        this.userService.currentUser.set(name);
        await this.router.navigate(['/events']); //OK -> Redirect to event list
      },
      error: _ => this.userService.currentUser.set(undefined) //Error -> User is not logged in
    });
  }

  isFormInvalid() {
    return this.email.invalid || this.password.invalid;
  }

  //Finds a form control by name and returns if it is valid or not
  isInputInvalid(name: string) {
    const control = this.loginForm.get(name);
    if (!control) return false;

    return control.invalid && (control.touched || control.dirty);
  }

  //Attempt to log in user. Show modal if login fails
  submitLogin(loginFailedModal: TemplateRef<any>) {
    this.userService
      .login(this.loginForm.value.email ?? '', this.loginForm.value.password ?? '')
      .subscribe({
        next: response => {
          if (response.status === 200 && response.ok) {
            this.getUserName(); //Request username on successful login
            return;
          }
        },
        error: _ => this.modalService.open(loginFailedModal)
      });
  }
}
