import {Component, computed, effect, inject, signal} from '@angular/core';
import {EventService} from '../services/event-service';
import {EventDto} from '../models/event-dto';
import {EventItem} from '../event-item/event-item';
import {Paginator} from '../paginator/paginator';
import {RouterLink} from '@angular/router';
import {HostListener} from '@angular/core';
import {EventCardItem} from '../event-card-item/event-card-item';
import {FormsModule} from '@angular/forms';

@Component({
  selector: 'app-event-list',
  imports: [
    EventItem,
    Paginator,
    RouterLink,
    EventCardItem,
    FormsModule
  ],
  templateUrl: './event-list.html',
  styleUrl: './event-list.scss'
})
export class EventList {
  private readonly eventService = inject(EventService);

  private readonly cardLayoutWidth = 715;

  windowWidth = signal(window.innerWidth);
  itemDeleted = signal(false);

  orderProperty = signal('');
  orderDirection = signal(0);
  pageIndex = signal(0);
  pageSize = signal(window.innerWidth <= this.cardLayoutWidth ? 0 : 10);

  events = signal<EventDto[]>([]);

  constructor() {
    effect(() => this.loadEvents());
  }

  loadEvents() {
    this.eventService
      .getEvents(this.orderProperty(), this.orderDirection(), this.pageIndex(), this.pageSize())
      .subscribe(response => {
        if (response.status == 200 && response.ok) this.events.set(response.body ?? []);
      });
  }

  handleItemDeleted() {
    if (this.events().length == 1 && this.pageIndex() > 0) {
      this.pageIndex.update(value => value > 0 ? value - 1 : 0);
      this.itemDeleted.set(true);
      return;
    }
    this.loadEvents();
  }

  updateOrder(propertyName: string) {
    if (this.orderProperty() == propertyName) {
      this.orderDirection.update(value => value == 2 ? 0 : value + 1);
      return;
    }

    this.orderProperty.set(propertyName);
    this.orderDirection.set(1);
  }

  @HostListener('window:resize')
  onResize() {
    if (this.windowWidth() <= this.cardLayoutWidth && window.innerWidth > this.cardLayoutWidth) {
      this.pageSize.set(10);
      this.pageIndex.set(0);
    } else if (this.windowWidth() > this.cardLayoutWidth && window.innerWidth <= this.cardLayoutWidth) {
      this.pageSize.set(0);
      this.pageIndex.set(0);
    }
    this.windowWidth.set(window.innerWidth);
  }
}
