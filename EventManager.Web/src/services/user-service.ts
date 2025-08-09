import {inject, Injectable, signal, WritableSignal} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private readonly http = inject(HttpClient)

  public currentUser: WritableSignal<string | undefined> = signal(undefined)

  public getUserName(): Observable<string> {
    return this.http.get<string>('/api/user');
  }

  public login(email: string, password: string): Observable<any> {
    return this.http.post(
      '/api/login?useCookies=true&useSessionCookies=true',
      {
        email: email,
        password: password
      },
      {
        observe: 'response'
      });
  }

  public logout(): Observable<any> {
    return this.http.post('/api/logout', {});
  }
}
