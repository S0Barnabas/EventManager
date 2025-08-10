import {Component, effect, inject, model} from '@angular/core';
import {EventService} from '../services/event-service';

@Component({
  selector: 'app-paginator',
  imports: [],
  templateUrl: './paginator.html',
  styleUrl: './paginator.scss'
})
export class Paginator {
  private readonly eventService = inject(EventService);

  pageIndex = model<number>(0);
  pageSize = model<number>(10);

  pages: number[] = [];

  constructor() {
    effect(() => {
      this.eventService.getPageCount(this.pageSize()).subscribe(response => {
        let result: number[] = [];
        for (let i = 0; i < response; i++) {
          result.push(i);
        }
        this.pages = result;
        console.log(this.pages);
      });
    });
  }

  updatePageSize(size: Event) {
    this.pageSize.set((size.target as HTMLInputElement).valueAsNumber);
  }

  setCurrentPage(index: number) {
    if (index < 0 || index > this.pages.length - 1)
      return;
    this.pageIndex.set(index);
  }
}
