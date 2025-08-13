import {inject, Injectable, signal} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {ErrorResult, EventDto, OkResult, Result} from '../models/event-dto';
import {Router} from '@angular/router';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {SessionEndedModal} from '../session-ended-modal/session-ended-modal';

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
  pageCount = signal<Result<number> | null>(null);

  private notifySessionEnded() {
    this.modalService.open(SessionEndedModal).result.then(async _ => await this.router.navigateByUrl('/login'))
  }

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
          if (response.status == 200 && response.ok) this.events.set(new OkResult(response.body ?? []));
          else this.events.set(new ErrorResult([]));
        },
        error: _ => this.notifySessionEnded()
      })
  }

  public getPageCount(pageSize: number) {
    this.http.get<number>(`api/events/pagecount/${pageSize}`).subscribe({
      next: response => this.pageCount.set(new OkResult(response)),
      error: _ => this.notifySessionEnded()
    });
  }

  public getEvent(id: number) {
    this.http.get<EventDto>(`api/events/${id}`).subscribe({
      next: response => this.event.set(new OkResult(response)),
      error: _ => this.notifySessionEnded()
    });
  }

  public insertEvent(eventDto: EventDto) {
    this.http.post<EventDto>('api/events/create', eventDto, { observe: 'response' }).subscribe({
      next: response => this.insertResult.set(new OkResult(response.body)),
      error: error => {
        if (error.status == 200) {
          this.notifySessionEnded();
          return;
        }
        this.insertResult.set(new ErrorResult(error.error));
      }
    });
  }

  public updateEvent(eventDto: EventDto) {
    this.http.post<EventDto>('api/events/update', eventDto).subscribe({
      next: response => this.updateResult.set(new OkResult(response)),
      error: error => {
        if (error.status == 200) {
          this.notifySessionEnded();
          return;
        }
        this.updateResult.set(new ErrorResult(typeof error.error === 'string' ? error.error : [error.error]));
      }
    });
  }

  public deleteEvent(id: number) {
    return this.http.delete<EventDto>(`api/events/${id}`, {}).subscribe({
      next: response => this.deleteResult.set(new OkResult(response)),
      error: error => {
        if (error.status == 200) {
          this.notifySessionEnded();
          return;
        }
        this.deleteResult.set(new ErrorResult([]));
      },
    });
  }
}
