import {Component, computed, effect, inject, model, signal} from '@angular/core';
import {EventService} from '../services/event-service';
import { HostListener } from "@angular/core";

@Component({
  selector: 'app-paginator',
  imports: [],
  templateUrl: './paginator.html',
  styleUrl: './paginator.scss'
})
export class Paginator {
  private readonly eventService = inject(EventService);

  itemDeleted = model(false);
  pageIndex = model(0);
  pageSize = model(10);

  pageSliceLength = signal(10);

  pages = computed<number[]>(() => {
    let pageCount = this.eventService.pageCount()?.handleOk() ?? 0;
    let result: number[] = [];
    for (let i = 0; i < pageCount; i++) result.push(i);
    return result;
  });

  pageSlice = computed(() => {
    if (this.pages().length <= this.pageSliceLength()) return this.pages();

    if (this.pageSliceLength() == 1) return [this.pageIndex()];

    const pageValue = this.pageIndex() + 1;

    if (pageValue < this.pageSliceLength())
      return this.pages().slice(0, this.pageSliceLength());

    if (pageValue == this.pages().length)
      return this.pages().slice(this.pages().length - this.pageSliceLength(), this.pages().length);

    return this.pages().slice(pageValue - (this.pageSliceLength() - 1), pageValue + 1);
  });


  constructor() {
    effect(() => this.getPageCount());
    effect(() => {
      if (this.pageIndex() >= this.pages().length)
        this.pageIndex.set(Math.max(0, this.pages().length - 1));
    });
    effect(() => {
      if (!this.itemDeleted()) return;

      this.getPageCount();
      this.itemDeleted.set(false);
    });
  }

  private getPageCount() {
    this.eventService.getPageCount(this.pageSize());
  }

  updatePageSize(size: Event) {
    let value = (size.target as HTMLInputElement).valueAsNumber;
    this.pageSize.set(Math.max(10, Math.min(value, 100)));
  }

  setCurrentPage(index: number) {
    if (index < 0 || index > this.pages().length - 1) return;
    this.pageIndex.set(index);
  }

  @HostListener('window:resize')
  onResize() {
    if (window.innerWidth * 0.8 >= 990) {
      this.pageSliceLength.set(10);
      return;
    }
    this.pageSliceLength.set(Math.max(1, (window.innerWidth - 835) / 44));
  }
}
