import {Component, computed, effect, inject, input, output, TemplateRef, viewChild} from '@angular/core';
import {EventDto} from '../models/event-dto';
import {EventService} from '../services/event-service';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {RouterLink} from '@angular/router';

@Component({
  selector: '[app-event-item]', //Must be an attribute to use it as a table row
  imports: [
    RouterLink
  ],
  templateUrl: './event-item.html',
  styleUrl: './event-item.scss'
})
export class EventItem {
  private readonly eventService = inject(EventService);
  private readonly modalService = inject(NgbModal);

  isCardLayout = input.required<boolean>();
  event = input.required<EventDto>();
  deleteResult = computed(() => this.eventService.deleteResult());
  deleted = output<EventDto | null>();

  placeText = computed<string>(() => {
    if (!this.event().country) return this.event().city;
    return [this.event().city, this.event().country].join(", ");
  });

  capacityText = computed<string>(() => {
    return this.event().capacity
      ? `${this.event().capacity} ppl`
      : "Unlimited";
  });

  constructor() {
    //Trigger item deletion handling
    effect(() => {
      const result = this.deleteResult();
      if (!result || result.handled) return;

      //If this is an OkResult, fire event with null value
      if (result.handleOk()) {
        this.deleted.emit(null);
        return;
      }

      //Otherwise, handle the result and fire event with the DTO of the event that we have failed to delete
      result.handleError();
      this.deleted.emit(this.event());
    });
  }

  //Displays a delete warning modal
  showDeleteModal(deleteWarning: TemplateRef<any>) {
    this.modalService.open(deleteWarning).result.then(_ => this.eventService.deleteEvent(this.event().id!));
  }
}
