import { Component, OnInit, OnDestroy } from '@angular/core';
import { ScoresService } from '../scores.service';
import { FavoritesService } from '../favorites.service';
import { CommonModule } from '@angular/common';
import { Observable, interval, Subscription } from 'rxjs';
import { switchMap, startWith, tap, map } from 'rxjs/operators';

@Component({
    selector: 'app-ufl',
    imports: [CommonModule],
    templateUrl: './ufl.component.html',
    styleUrls: ['./ufl.component.scss']
})
export class UflComponent implements OnInit, OnDestroy {
  scoreboardData$!: Observable<any>;

  constructor(private scoresService: ScoresService, private favoritesService: FavoritesService) {}

  ngOnInit() {
    this.scoreboardData$ = interval(1 * 60 * 1000).pipe(
      startWith(0), // Fetch data immediately on initialization
      switchMap(() => this.scoresService.getUfl()),
      tap(() => console.log("UFL Data refreshed."))
    );
    this.scoreboardData$ = this.scoreboardData$.pipe(map(data => ({ ...data, events: this.favoritesService.sortEventsByFavorites(data?.events, 'ufl') })));
    console.log("UFL Component Initialized.");
  }

  ngOnDestroy() {
    console.log("UFL Destroyed.");
  }

  trackByEventId(index: number, event: any): string {
    return event.id;
  }
}
