import {Component, computed, effect, inject, signal} from '@angular/core';
import {EventService} from '../services/event-service';
import {EventDto} from '../models/event-dto';
import {EventItem} from '../event-item/event-item';
import {Paginator} from '../paginator/paginator';
import {RouterLink} from '@angular/router';
import {HostListener} from '@angular/core';
import {FormsModule} from '@angular/forms';

@Component({
  selector: 'app-event-list',
  imports: [
    EventItem,
    Paginator,
    RouterLink,
    FormsModule
  ],
  templateUrl: './event-list.html',
  styleUrl: './event-list.scss'
})
export class EventList {
  private readonly eventService = inject(EventService);

  private readonly cardLayoutWidth = 715;

  isCardLayout = signal(window.innerWidth <= this.cardLayoutWidth);
  itemDeleted = signal(false);

  orderProperty = signal('');
  orderDirection = signal(0);
  pageIndex = signal(0);
  pageSize = signal(window.innerWidth <= this.cardLayoutWidth ? 0 : 10);

  events = computed<EventDto[]>(() => {
    const result = this.eventService.events()?.handleOk();
    return result ?? [];
  });

  constructor() {
    effect(() => this.loadEvents()); //trigger event list update when order or page states change
  }

  //Loads events into a signal
  loadEvents() {
    this.eventService.getEvents(this.orderProperty(), this.orderDirection(), this.pageIndex(), this.pageSize());
  }

  handleItemDeleted() {
    //If the current page has only one element, and it is not the first page
    if (this.events().length == 1 && this.pageIndex() > 0) {
      this.pageIndex.update(value => value > 0 ? value - 1 : 0); //Decrement the page index (if possible)
      this.itemDeleted.set(true); //Notify the paginator that the last item of the active page is being deleted
      return; //No need to call loadEvents(), the pageIndex signal update will trigger the effect set up in the constructor
    }
    this.loadEvents(); //If the page has more than one item, call loadEvents()
  }

  //Updates the order property and direction when table layout is active
  updateOrder(propertyName: string) {
    if (this.orderProperty() == propertyName) {
      this.orderDirection.update(value => value == 2 ? 0 : value + 1);
      return;
    }

    this.orderProperty.set(propertyName);
    this.orderDirection.set(1);
  }

  //Handles switching between table and card layouts and item reloading.
  @HostListener('window:resize')
  onResize() {
    if (this.isCardLayout() && window.innerWidth > this.cardLayoutWidth) {
      this.pageSize.set(10);
      this.pageIndex.set(0);
      this.isCardLayout.set(false);
    } else if (!this.isCardLayout() && window.innerWidth <= this.cardLayoutWidth) {
      this.pageSize.set(0);
      this.pageIndex.set(0);
      this.isCardLayout.set(true);
    }
  }
}
