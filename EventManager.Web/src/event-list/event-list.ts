import {Component, computed, effect, inject, signal, TemplateRef, viewChild} from '@angular/core';
import {EventService} from '../services/event-service';
import {EventDto} from '../models/event-dto';
import {EventItem} from '../event-item/event-item';
import {RouterLink} from '@angular/router';
import {HostListener} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {NgbModal, NgbPagination} from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-event-list',
  imports: [
    EventItem,
    RouterLink,
    FormsModule,
    NgbPagination,
  ],
  templateUrl: './event-list.html',
  styleUrl: './event-list.scss'
})
export class EventList {
  private readonly eventService = inject(EventService);
  private readonly modalService = inject(NgbModal);

  private readonly cardLayoutWidth = 730;

  itemDeleteFailed = signal<EventDto | null>(null);
  deleteFailedModal = viewChild<TemplateRef<any>>('deleteFailed');

  isCardLayout = signal(window.innerWidth <= this.cardLayoutWidth);

  orderProperty = signal('');
  orderDirection = signal(0);

  pageNumber = signal(1);
  pageSize = signal(window.innerWidth <= this.cardLayoutWidth ? 0 : 10);
  maxDisplayedPages = signal(10);

  pageCount = computed(() => Math.ceil(this.collectionSize() / this.pageSize()))
  pageSlice = computed(() => Math.min(this.maxDisplayedPages(), this.pageCount()));
  collectionSize = computed(() => this.eventService.eventCount()?.handleOk() ?? 0);

  events = computed<EventDto[]>(() => this.eventService.events()?.handleOk() ?? []);

  constructor() {
    this.eventService.countEvents();
    effect(() => this.loadEvents()); //trigger event list update when order or page states change
  }

  //Loads events into a signal
  loadEvents() {
    this.eventService.getEvents(this.orderProperty(), this.orderDirection(), this.pageNumber() - 1, this.pageSize());
  }

  handleItemDeleted(item: EventDto | null) {
    this.itemDeleteFailed.set(item);
    if (this.itemDeleteFailed())
      this.modalService.open(this.deleteFailedModal()); //Notify user if the operation failed

    this.eventService.countEvents();
    //If the current page has only one element, and it is not the first page
    if (this.events().length == 1 && this.pageNumber() > 0) {
      this.pageNumber.update(value => Math.max(0, value - 1)); //Decrement the page index (if possible)
      return; //No need to call loadEvents(), the pageNumber signal update will trigger the effect set up in the constructor
    }
    this.loadEvents(); //If the page has more than one item, call loadEvents()
  }

  //Updates the order property and direction when table layout is active
  updateOrder(propertyName: string) {
    //If we are already ordering by this property, then update order direction instead
    if (this.orderProperty() == propertyName) {
      this.orderDirection.update(value => value == 2 ? 0 : value + 1); //Rotate range 0-2
      return;
    }

    //Set new order property and set order direction to ascending
    this.orderProperty.set(propertyName);
    this.orderDirection.set(1);
  }

  //Clamp the input to the 10-100 range and pass it into the 'pageSize' signal
  updatePageSize(size: Event) {
    let value = (size.target as HTMLInputElement).valueAsNumber;
    this.pageSize.set(Math.max(10, Math.min(value, 100)));
  }

  //Handles switching between table and card layouts
  @HostListener('window:resize')
  onResize() {
    if (this.isCardLayout() && window.innerWidth > this.cardLayoutWidth) {
      this.pageSize.set(10);
      this.pageNumber.set(1);
      this.isCardLayout.set(false);
    } else if (!this.isCardLayout() && window.innerWidth <= this.cardLayoutWidth) {
      this.pageSize.set(0);
      this.pageNumber.set(1);
      this.isCardLayout.set(true);
    } else if (!this.isCardLayout()) {
      //If layout should not be switched, then update the maximum number of page items to display
      //So instead of wrapping the entire pagination element, we are reducing the range of items visible

      //We have a left/right padding of 20% so if 60% of the window width is > 990, then show all items up to 10
      const divWidth = window.innerWidth * 0.6;
      if (divWidth >= 990) {
        this.maxDisplayedPages.set(10);
        return;
      }
      //Calculate the number of items to show based on the approximated pagination element width and item width
      this.maxDisplayedPages.set(Math.max(1, (divWidth - 380) / 40));
    }
  }
}
