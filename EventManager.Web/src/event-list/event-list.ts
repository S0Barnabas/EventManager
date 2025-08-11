import {Component, effect, inject, signal} from '@angular/core';
import {EventService} from '../services/event-service';
import {EventDto} from '../models/event-dto';
import {EventItem} from '../event-item/event-item';
import {Paginator} from '../paginator/paginator';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {RouterLink} from '@angular/router';

@Component({
  selector: 'app-event-list',
  imports: [
    EventItem,
    Paginator,
    RouterLink
  ],
  templateUrl: './event-list.html',
  styleUrl: './event-list.scss'
})
export class EventList {
  private readonly eventService = inject(EventService);

  orderProperty = signal('');
  orderDirection = signal(0);
  pageIndex = signal(0);
  pageSize = signal(10);

  events: EventDto[] = [];

  constructor() {
    effect(() => this.eventService
      .getEvents(this.orderProperty(), this.orderDirection(), this.pageIndex(), this.pageSize())
      .subscribe(response => {
      if (response.status == 200 && response.ok) this.events = response.body ?? [];
    }));
  }

  updateOrder(propertyName: string) {
    if (this.orderProperty() == propertyName) {
      this.orderDirection.update(value => value == 2 ? 0 : value + 1);
      return;
    }

    this.orderProperty.set(propertyName);
    this.orderDirection.set(1);
  }

  handleItemDeleted(item: EventDto) {
    let itemIndex = this.events.indexOf(item);
    if (itemIndex == -1) return;
    this.events.splice(itemIndex, 1);
  }
}
