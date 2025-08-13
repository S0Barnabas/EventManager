import {inject, Injectable, signal} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Router} from '@angular/router';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {SessionEndedModal} from '../session-ended-modal/session-ended-modal';
import {EventDto} from '../models/event-dto';

export interface Result<T> {
  readonly value: T | null;
  readonly error: string[];
  readonly ok: boolean;
  handled: boolean;

  handleOk(): T | null;
  handleError(): string[] | null;
}

export class OkResult<T> implements Result<T> {
  readonly value: T | null;
  readonly error: string[] = [];
  readonly ok: boolean = true;
  handled: boolean = false;

  constructor(value: T | null) {
    this.value = value;
  }

  handleOk(): T | null {
    if (this.handled) return null;
    this.handled = true;
    return this.value;
  }

  handleError(): string[] | null {
    return null;
  }
}

export class ErrorResult<T> implements Result<T> {
  readonly value: T | null = null;
  readonly error: string[];
  readonly ok: boolean = true;
  handled: boolean = false;

  constructor(error: string[]) {
    this.error = error;
  }

  handleOk(): T | null {
    return null;
  }

  handleError(): string[] | null {
    if (this.handled) return null;
    this.handled = true;
    return this.error;
  }
}

@Injectable({
  providedIn: 'root'
})
export class EventService {
  private readonly http = inject(HttpClient)
  private readonly router = inject(Router)
  private readonly modalService = inject(NgbModal);

  events = signal<Result<EventDto[]> | null>(null);
  event = signal<Result<EventDto> | null>(null);
  insertResult = signal<Result<EventDto> | null>(null);
  updateResult = signal<Result<EventDto> | null>(null);
  deleteResult = signal<Result<EventDto> | null>(null);
  eventCount = signal<Result<number> | null>(null);

  //Notifies the user that the session has ended and navigates to the login page
  private async notifySessionEnded() {
    this.modalService.open(SessionEndedModal);
    await this.router.navigate(['/login']);
  }

  //Requests a page of Events and stores the result in the 'events' signal
  public getEvents(orderProperty: string, orderDirection: number, pageIndex: number, pageSize: number) {
    this.http
      .get<EventDto[]>('api/events', {
        observe: 'response',
        params: {
          op: orderProperty,
          od: orderDirection,
          pi: pageIndex,
          ps: pageSize,
        }
      })
      .subscribe({
        next: response => {
          if (response.status == 200 && response.ok)
            this.events.set(new OkResult(response.body ?? []));
          else this.events.set(new ErrorResult([]));
        },
        error: async _ => await this.notifySessionEnded()
      })
  }

  //Requests the number of events stored in the database and stores the result in the 'eventCount' signal
  public countEvents() {
    this.http.get<number>('/api/events/count').subscribe({
      next: response => this.eventCount.set(new OkResult(response)),
      error: async _ => await this.notifySessionEnded()
    })
  }

  //Requests an event by ID and stores the result in the 'event' signal
  public getEvent(id: number) {
    this.http.get<EventDto>(`api/events/${id}`).subscribe({
      next: response => this.event.set(new OkResult(response)),
      error: async error => {
        if (error.status == 200) {
          await this.notifySessionEnded()
          return;
        }
        this.events.set(new ErrorResult([error.error]));
      }
    });
  }

  //Sends an insert request and stores the result in the 'insertResult' signal
  public insertEvent(eventDto: EventDto) {
    this.http.post<EventDto>('api/events/create', eventDto, { observe: 'response' }).subscribe({
      next: response => this.insertResult.set(new OkResult(response.body)),
      error: async error => {
        if (error.status == 200) {
          await this.notifySessionEnded()
          return;
        }
        this.insertResult.set(new ErrorResult(error.error));
      }
    });
  }

  //Sends an update request and stores the result in the 'updateResult' signal
  public updateEvent(eventDto: EventDto) {
    this.http.post<EventDto>('api/events/update', eventDto).subscribe({
      next: response => this.updateResult.set(new OkResult(response)),
      error: async error => {
        if (error.status == 200) {
          await this.notifySessionEnded();
          return;
        }
        this.updateResult.set(new ErrorResult(typeof error.error === 'string' ? [error.error] : error.error));
      }
    });
  }

  //Sends a delete request and stores the result in the 'deleteResult' signal
  public deleteEvent(id: number) {
    return this.http.delete<EventDto>(`api/events/${id}`, {}).subscribe({
      next: response => this.deleteResult.set(new OkResult(response)),
      error: async error => {
        if (error.status == 200) {
          await this.notifySessionEnded();
          return;
        }
        this.deleteResult.set(new ErrorResult([]));
      },
    });
  }
}
