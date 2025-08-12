import {Component, computed, inject, input, signal, TemplateRef} from '@angular/core';
import {EventService} from '../services/event-service';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {EventDto} from '../models/event-dto';
import {whiteSpaceValidator} from '../validators/custom';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-event-create-edit',
  imports: [
    ReactiveFormsModule,
    RouterLink
  ],
  templateUrl: './event-create-edit.html',
  styleUrl: './event-create-edit.scss'
})
export class EventCreateEdit {
  private readonly eventService = inject(EventService);
  private readonly router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly modalService = inject(NgbModal);

  titleText = signal('Add a new event');
  submitText = signal('Add');
  modalText = signal('Could not add event!');

  lastError = signal<string[]>([]);

  event = signal<EventDto>({
    id: null,
    name: '',
    city: '',
    country: null,
    capacity: null
  });

  eventForm = computed<FormGroup>(() => new FormGroup({
    name: new FormControl(this.event().name ?? '', [
      Validators.required,
      whiteSpaceValidator()
    ]),
    city: new FormControl(this.event().city ?? '', [
      Validators.required,
      Validators.maxLength(100),
      whiteSpaceValidator()
    ]),
    country: new FormControl(this.event().country ?? '', [
      Validators.minLength(4),
      Validators.maxLength(128),
      whiteSpaceValidator()
    ]),
    capacity: new FormControl(this.event().capacity, [
      Validators.min(1)
    ]),
  }));

  constructor() {
    const id = parseInt(this.activatedRoute.snapshot.paramMap.get('id') ?? '');

    if (id) {
      this.eventService.getEvent(id).subscribe({
        next: event => {
          console.log(event);
          this.event.set(event);
          this.titleText.set('Update event information');
          this.submitText.set('Save');
          this.modalText.set('Could not update event!');
        },
        error: async _ => {
          await this.router.navigateByUrl('/events');
        }
      })
    }
  }

  get name() {
    return this.eventForm().get('name')!;
  }

  get city() {
    return this.eventForm().get('city')!;
  }

  get country() {
    return this.eventForm().get('country')!;
  }

  get capacity() {
    return this.eventForm().get('capacity')!;
  }

  isFormInvalid() {
    return this.name.invalid || this.city.invalid || this.country.invalid || this.capacity.invalid;
  }

  isInputInvalid(name: string) {
    const control = this.eventForm().get(name);
    if (!control) return false;

    return control.invalid && (control.touched || control.dirty);
  }

  insertOrUpdate(operationFailed: TemplateRef<any>) {
    this.event.update(value => {
      value.name = this.eventForm().value.name!;
      value.city = this.eventForm().value.city!;
      value.country = this.eventForm().value.country;
      value.capacity = this.eventForm().value.capacity;
      return value;
    })

    if (this.event().id) {
      this.eventService.updateEvent(this.event()).subscribe({
        next: async _ => {
          await this.router.navigateByUrl('/events');
        },
        error: error => {
          console.log(error.error);
          this.lastError.set(typeof error.error === 'string' ? [error.error] : error.error);
          this.modalService.open(operationFailed);
        }
      });
      return;
    }

    this.eventService.insertEvent(this.event()).subscribe({
      next: async _ => {
        await this.router.navigateByUrl('/events');
      },
      error: error => {
        this.lastError.set(error.error);
        this.modalService.open(operationFailed);
      }
    });
  }
}
