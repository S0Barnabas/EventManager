import {Component, inject} from '@angular/core';
import {NgbActiveModal} from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-session-ended-modal',
  imports: [],
  templateUrl: './session-ended-modal.html',
  styleUrl: './session-ended-modal.scss'
})
export class SessionEndedModal {
  activeModal = inject(NgbActiveModal);
}
