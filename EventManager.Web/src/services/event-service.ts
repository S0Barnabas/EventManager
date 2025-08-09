import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {EventDto} from '../models/event-dto';

@Injectable({
  providedIn: 'root'
})
export class EventService {
  private readonly http = inject(HttpClient)

  public getEvents(){
    return this.http.get<EventDto[]>('api/events', { observe: 'response' });
  }
}
