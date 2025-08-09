import {Component, inject} from '@angular/core';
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

  events: EventDto[] = [];

  constructor() {
    this.eventService.getEvents().subscribe(response => {
      if (response.status == 200 && response.ok) {
        this.events = response.body ?? [];
      }
    })
  }

  protected readonly length = length;
}
