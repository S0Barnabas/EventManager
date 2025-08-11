import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {EventDto} from '../models/event-dto';

@Injectable({
  providedIn: 'root'
})
export class EventService {
  private readonly http = inject(HttpClient)

  public getEvents(orderProperty: string, orderDirection: number, pageIndex: number, pageSize: number) {
    return this.http.get<EventDto[]>(
      'api/events',
      {
        observe: 'response',
        params: {
          op: orderProperty,
          od: orderDirection,
          pi: pageIndex,
          ps: pageSize,
        }
      });
  }

  public getPageCount(pageSize: number) {
    return this.http.get<number>(`api/events/pagecount/${pageSize}`);
  }

  public deleteEvent(event: EventDto) {
    return this.http.delete(`api/events/${event.id}`, {});
  }
}
