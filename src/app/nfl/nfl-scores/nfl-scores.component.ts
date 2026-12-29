import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ScoresService } from '../../scores.service';
import { FavoritesService } from '../../favorites.service';
import { BehaviorSubject, Observable, combineLatest, interval } from 'rxjs';
import { switchMap, startWith, tap, map } from 'rxjs/operators';

@Component({
    selector: 'app-nfl-scores',
    imports: [CommonModule, FormsModule],
    templateUrl: './nfl-scores.component.html',
    styleUrl: './nfl-scores.component.scss'
})
export class NflScoresComponent implements OnInit {
  scoreboardData$!: Observable<any>;
  weeks: number[] = Array.from({ length: 18 }, (_, i) => i + 1);
  selectedWeek: number | null = null;
  private weekSubject = new BehaviorSubject<number | null>(null);

  constructor(
    private scoresService: ScoresService,
    private favoritesService: FavoritesService
  ) {}

  ngOnInit(): void {
    this.scoreboardData$ = combineLatest([
      this.weekSubject,
      interval(60 * 1000).pipe(startWith(0))
    ]).pipe(
      switchMap(([week]) => this.scoresService.getNfl(week)),
      tap((data) => {
        if (this.selectedWeek === null && data?.week?.number) {
          this.selectedWeek = data.week.number;
        }
      }),
      map(data => ({
        ...data,
        events: this.favoritesService.sortEventsByFavorites(data?.events, 'nfl')
      }))
    );
  }

  onWeekChange(week: number): void {
    this.selectedWeek = Number(week);
    this.weekSubject.next(this.selectedWeek);
  }

  getOrderedCompetitors(event: any): any[] {
    const competitors = event?.competitions?.[0]?.competitors;
    if (!Array.isArray(competitors)) return [];
    return [...competitors].sort((a, b) => (a.homeAway === 'home' ? 1 : b.homeAway === 'home' ? -1 : 0));
  }

  trackByEventId(index: number, event: any): string {
    return event.id;
  }
}
