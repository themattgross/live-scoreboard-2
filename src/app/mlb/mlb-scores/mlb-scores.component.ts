import { Component, OnInit, OnDestroy } from '@angular/core';
import { ScoresService } from '../../scores.service';
import { FavoritesService } from '../../favorites.service';
import { CommonModule } from '@angular/common';
import { Observable, interval, Subscription, BehaviorSubject, of } from 'rxjs';
import { switchMap, startWith, tap, map } from 'rxjs/operators';

@Component({
    selector: 'app-mlb-scores',
    imports: [CommonModule],
    templateUrl: './mlb-scores.component.html',
    styleUrl: './mlb-scores.component.scss'
})
export class MlbScoresComponent implements OnInit, OnDestroy {
  scoreboardData$!: Observable<any>;
  currentDate: Date = new Date();
  dateSubject: BehaviorSubject<Date> = new BehaviorSubject<Date>(this.currentDate);

  constructor(private scoresService: ScoresService, private favoritesService: FavoritesService) { }

  ngOnInit() {
    this.scoreboardData$ = this.dateSubject.pipe(
      switchMap(date => {
        const isToday = this.isToday(date);
        const dateStr = this.formatDateStr(date);

        if (isToday) {
          // Poll every minute if it's today
          return interval(1 * 60 * 1000).pipe(
            startWith(0),
            switchMap(() => this.scoresService.getMlb(dateStr)),
            tap(() => console.log(`MLB Data refreshed for ${dateStr}.`))
          );
        } else {
          // Fetch only once for past/future dates
          return this.scoresService.getMlb(dateStr).pipe(
            tap(() => console.log(`MLB Data fetched for ${dateStr}.`))
          );
        }
      })
    );
    this.scoreboardData$ = this.scoreboardData$.pipe(map(data => ({ ...data, events: this.favoritesService.sortEventsByFavorites(data?.events, 'mlb') })));
    console.log("MLB Component Initialized.");
  }

  ngOnDestroy() {
    console.log("MLB Destroyed.");
  }

  prevDay() {
    const prev = new Date(this.currentDate);
    prev.setDate(prev.getDate() - 1);
    this.currentDate = prev;
    this.dateSubject.next(this.currentDate);
  }

  nextDay() {
    const next = new Date(this.currentDate);
    next.setDate(next.getDate() + 1);
    this.currentDate = next;
    this.dateSubject.next(this.currentDate);
  }

  goToToday() {
    this.currentDate = new Date();
    this.dateSubject.next(this.currentDate);
  }

  private formatDateStr(date: Date): string {
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    return `${yyyy}${mm}${dd}`;
  }

  private isToday(date: Date): boolean {
    const today = new Date();
    return date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear();
  }

  get isPrevDisabled(): boolean {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const current = new Date(this.currentDate);
    current.setHours(0, 0, 0, 0);
    const diffTime = Math.round((today.getTime() - current.getTime()) / (1000 * 3600 * 24));
    return diffTime >= 7;
  }

  get isNextDisabled(): boolean {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const current = new Date(this.currentDate);
    current.setHours(0, 0, 0, 0);
    const diffTime = Math.round((current.getTime() - today.getTime()) / (1000 * 3600 * 24));
    return diffTime >= 7;
  }

  get isTodaySelected(): boolean {
    return this.isToday(this.currentDate);
  }

  trackByEventId(index: number, event: any): string {
    return event.id;
  }
}
