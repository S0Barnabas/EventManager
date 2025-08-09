import { Routes } from '@angular/router';
import { Login } from '../login/login';
import {EventList} from '../event-list/event-list';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    component: Login
  },
  {
    path: 'events',
    component: EventList
  }
];
