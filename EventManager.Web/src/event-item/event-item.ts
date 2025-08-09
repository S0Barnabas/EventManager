import {Component, input} from '@angular/core';
import {EventDto} from '../models/event-dto';

@Component({
  selector: '[app-event-item]',
  imports: [],
  templateUrl: './event-item.html',
  styleUrl: './event-item.scss'
})
export class EventItem {

  event = input<EventDto>();

}
