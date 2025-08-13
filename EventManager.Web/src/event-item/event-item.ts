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

  deleteFailedModal = viewChild<TemplateRef<any>>('deleteFailed');

  isCardLayout = input.required<boolean>();
  event = input.required<EventDto>();
  deleteResult = computed(() => this.eventService.deleteResult());
  deleted = output();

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
    effect(() => {
      const result = this.deleteResult();
      if (!result || result.handled) return;

      if (result.handleOk()) {
        this.deleted.emit();
        return;
      }

      result.handleError();
      this.modalService.open(this.deleteFailedModal());
    });
  }

  //Displays a delete warning modal
  showDeleteModal(deleteWarning: TemplateRef<any>, deleteFailed: TemplateRef<any>) {
    this.modalService.open(deleteWarning).result.then(_ => this.eventService.deleteEvent(this.event().id!));
  }
}
