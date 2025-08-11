import {Component, computed, inject, input, output, TemplateRef} from '@angular/core';
import {EventDto} from '../models/event-dto';
import {EventService} from '../services/event-service';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: '[app-event-item]',
  imports: [],
  templateUrl: './event-item.html',
  styleUrl: './event-item.scss'
})
export class EventItem {
  private readonly eventService = inject(EventService);
  private readonly modalService = inject(NgbModal);

  event = input<EventDto>();

  placeText = computed<string>(() => {
    if (!this.event()) return  "N/A";
    if (!this.event()!.country) return this.event()!.city;
    return [this.event()!.city, this.event()!.country].join(", ");
  });

  capacityText = computed<string>(() => {
    if (!this.event()) return  "N/A";
    return this.event()!.capacity
      ? `${this.event()!.capacity} ppl`
      : "Unlimited";
  });

  deleted = output<EventDto>();

  showDeleteModal(content: TemplateRef<any>) {
    this.modalService.open(content, { ariaLabelledBy: 'modal-basic-title' }).result.then(
      _ => {
        this.eventService.deleteEvent(this.event()!).subscribe({
          next: response => this.deleted.emit(this.event()!),
          error: error => console.log('error', error)
        })
      }, _ => {});
  }
}
