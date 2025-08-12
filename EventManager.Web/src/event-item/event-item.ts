import {Component, computed, inject, input, output, TemplateRef} from '@angular/core';
import {EventDto} from '../models/event-dto';
import {EventService} from '../services/event-service';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {RouterLink} from '@angular/router';

@Component({
  selector: '[app-event-item]',
  imports: [
    RouterLink
  ],
  templateUrl: './event-item.html',
  styleUrl: './event-item.scss'
})
export class EventItem {
  private readonly eventService = inject(EventService);
  private readonly modalService = inject(NgbModal);

  event = input.required<EventDto>();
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



  showDeleteModal(deleteWarning: TemplateRef<any>, deleteFailed: TemplateRef<any>) {
    this.modalService.open(deleteWarning).result.then(
      _ => {
        this.eventService.deleteEvent(this.event().id!).subscribe({
          next: _ => this.deleted.emit(),
          error: _ => this.modalService.open(deleteFailed)
        })
      });
  }
}
