import {Component, effect, inject, signal} from '@angular/core';
import {EventService} from '../services/event-service';
import {EventDto} from '../models/event-dto';
import {EventItem} from '../event-item/event-item';

@Component({
  selector: 'app-event-list',
  imports: [
    EventItem
  ],
  templateUrl: './event-list.html',
  styleUrl: './event-list.scss'
})
export class EventList {
  private readonly eventService = inject(EventService);

  orderProperty = signal('name');
  orderDirection = signal(0);
  pageIndex = signal(0);
  pageSize = signal(10);

  events: EventDto[] = [];

  pages: number[] = [];

  constructor() {
    effect(() => this.eventService.getEvents(this.orderProperty(), this.orderDirection(), this.pageIndex(), this.pageSize()).subscribe(response => {
      if (response.status == 200 && response.ok) {
        this.events = response.body ?? [];
      }
    }));

    effect(() => {
      this.eventService.getPageCount(this.pageSize()).subscribe(response => {
        let result: number[] = [];
        for (let i = 0; i < response; i++) {
          result.push(i);
        }
        this.pages = result;
        console.log(this.pages);
      });
    });
  }

  updatePageSize(size: Event) {
    this.pageSize.set((size.target as HTMLInputElement).valueAsNumber);
  }

  setCurrentPage(index: number) {
    if (index < 0 || index > this.pages.length - 1)
      return;
    this.pageIndex.set(index);
  }
}
