import {Component, computed, effect, inject, input, signal, TemplateRef, viewChild} from '@angular/core';
import {EventService, Result} from '../services/event-service';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {EventDto} from '../models/event-dto';
import {whiteSpaceValidator} from '../validators/custom';
import {ActivatedRoute, Router, RouterLink} from '@angular/router';
import {NgbModal, NgbModalRef} from '@ng-bootstrap/ng-bootstrap';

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

  operationFailedModal = viewChild<TemplateRef<any>>('operationFailed');

  //Operation type specific texts
  titleText = computed(() => this.event().id == null ? 'Add a new event' : 'Update event information');
  submitText = computed(() => this.event().id == null ? 'Add' : 'Save');
  modalText = computed(() => this.event().id == null ? 'Could not add event!' : 'Could not update event!');

  lastError = signal<string[]>([]);

  event = computed(() => {
    return this.eventService.event()?.handleOk() ??
    {
      id: null,
      name: '',
      city: '',
      country: null,
      capacity: null
    };
  });

  eventForm = computed<FormGroup>(() => new FormGroup({
    name: new FormControl(this.event()?.name ?? '', [
      Validators.required,
      whiteSpaceValidator()
    ]),
    city: new FormControl(this.event()?.city ?? '', [
      Validators.required,
      Validators.maxLength(100),
      whiteSpaceValidator()
    ]),
    country: new FormControl(this.event()?.country ?? '', [
      Validators.minLength(4),
      Validators.maxLength(128),
      whiteSpaceValidator()
    ]),
    capacity: new FormControl(this.event()?.capacity, [
      Validators.min(1)
    ]),
  }));

  constructor() {
    const id = parseInt(this.activatedRoute.snapshot.paramMap.get('id') ?? '');

    if (id) this.eventService.getEvent(id);

    //Trigger result handling
    effect(async () => await this.handleResultReceived(this.eventService.insertResult()));
    effect(async () => await this.handleResultReceived(this.eventService.updateResult()));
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

  async handleResultReceived(result: Result<EventDto> | null) {
    if (!result || result.handled) return;

    //If this is an OkResult, navigate to event list
    if (result.handleOk()) {
      await this.router.navigate(['/events']);
      return;
    }

    //Otherwise, show error in a modal
    this.lastError.set(result.handleError()!);
    this.modalService.open(this.operationFailedModal());
  }

  isFormInvalid() {
    return this.name.invalid || this.city.invalid || this.country.invalid || this.capacity.invalid;
  }

  //Finds a form control by name and returns if it is valid or not
  isInputInvalid(name: string) {
    const control = this.eventForm().get(name);
    if (!control) return false;

    return control.invalid && (control.touched || control.dirty);
  }

  insertOrUpdate() {
    let event = {
      id: this.event()?.id,
      name: this.eventForm().value.name!,
      city: this.eventForm().value.city!,
      country: this.eventForm().value.country,
      capacity : this.eventForm().value.capacity
    }

    //If event has id then attempt update
    if (event.id) {
      this.eventService.updateEvent(event);
      return;
    }

    //Attempt insert
    this.eventService.insertEvent(event);
  }
}
