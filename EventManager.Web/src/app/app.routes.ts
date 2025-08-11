import { Routes } from '@angular/router';
import { Login } from '../login/login';
import {EventList} from '../event-list/event-list';
import {EventCreateEdit} from '../event-create-edit/event-create-edit';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    component: Login
  },
  {
    path: 'events',
    component: EventList
  },
  {
    path: 'events/:id',
    component: EventCreateEdit
  },
  {
    path: 'events/new',
    component: EventCreateEdit
  }
];
