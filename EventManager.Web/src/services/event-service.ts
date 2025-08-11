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

  public getEvent(id: number) {
    return this.http.get<EventDto>(`api/events/${id}`);
  }

  public insertEvent(eventDto: EventDto) {
    return this.http.post<EventDto | string[]>('api/events/create', eventDto);
  }

  public updateEvent(eventDto: EventDto) {
    return this.http.post<EventDto | string | string[]>('api/events/update', eventDto);
  }

  public deleteEvent(event: EventDto) {
    return this.http.delete<EventDto>(`api/events/${event.id}`, {});
  }
}
