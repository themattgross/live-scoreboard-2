import { Component, HostListener, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ScoresService } from '../../scores.service';
import { FavoritesService } from '../../favorites.service';
import { BehaviorSubject, Observable, interval } from 'rxjs';
import { map, startWith, switchMap, tap } from 'rxjs/operators';

@Component({
  selector: 'app-nhl-scores',
  imports: [CommonModule, FormsModule],
  templateUrl: './nhl-scores.component.html',
  styleUrl: './nhl-scores.component.scss'
})
export class NhlScoresComponent implements OnInit {
  scoreboardData$!: Observable<any>;
  selectedDateStr: string;
  selectedMonth: string;
  selectedDay: number;
  seasonMonths: { key: string; label: string; days: number }[] = [];
  isCalendarOpen = false;
  isMonthPickerOpen = false;
  viewMonth: string;
  minDateStr = '';
  maxDateStr = '';
  private dateSubject: BehaviorSubject<string>;

  constructor(
    private scoresService: ScoresService,
    private favoritesService: FavoritesService
  ) {
    this.selectedDateStr = this.getTodayStr();
    const now = new Date();
    const seasonStartYear = now.getMonth() >= 6 ? now.getFullYear() : now.getFullYear() - 1;
    this.minDateStr = `${seasonStartYear}-09-01`;
    this.maxDateStr = `${seasonStartYear + 1}-06-30`;
    this.seasonMonths = this.buildSeasonMonths(seasonStartYear);
    this.selectedMonth = this.selectedDateStr.slice(0, 7);
    this.viewMonth = this.selectedMonth;
    this.selectedDay = Number(this.selectedDateStr.slice(8, 10));
    this.dateSubject = new BehaviorSubject<string>(this.selectedDateStr);
  }

  ngOnInit(): void {
    this.scoreboardData$ = this.dateSubject.pipe(
      switchMap(dateStr => {
        const apiDate = dateStr.replace(/-/g, '');
        const isToday = dateStr === this.getTodayStr();
        const source$ = isToday
          ? interval(60 * 1000).pipe(
            startWith(0),
            switchMap(() => this.scoresService.getNhl(apiDate))
          )
          : this.scoresService.getNhl(apiDate);

        return source$.pipe(
          tap(data => {
            const season = data?.leagues?.[0]?.season;
            if (season?.startDate && !this.minDateStr) {
              this.minDateStr = season.startDate.slice(0, 10);
            }
            if (season?.endDate && !this.maxDateStr) {
              this.maxDateStr = season.endDate.slice(0, 10);
            }
          }),
          map(data => ({
            ...data,
            events: this.favoritesService.sortEventsByFavorites(data?.events, 'nhl')
          }))
        );
      })
    );
  }

  onDateChange(dateStr: string): void {
    if (!dateStr) return;
    if (this.minDateStr && dateStr < this.minDateStr) dateStr = this.minDateStr;
    if (this.maxDateStr && dateStr > this.maxDateStr) dateStr = this.maxDateStr;
    this.selectedDateStr = dateStr;
    this.selectedMonth = dateStr.slice(0, 7);
    this.viewMonth = this.selectedMonth;
    this.selectedDay = Number(dateStr.slice(8, 10));
    this.isCalendarOpen = false;
    this.isMonthPickerOpen = false;
    this.dateSubject.next(dateStr);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement | null;
    if (this.isCalendarOpen && target && !target.closest('.nhl-date-picker')) {
      this.isCalendarOpen = false;
      this.isMonthPickerOpen = false;
    }
  }

  toggleCalendar(): void {
    this.isCalendarOpen = !this.isCalendarOpen;
    if (this.isCalendarOpen) {
      this.viewMonth = this.selectedMonth;
      this.isMonthPickerOpen = false;
    }
  }

  selectViewMonth(monthKey: string): void {
    this.viewMonth = monthKey;
    this.isMonthPickerOpen = false;
  }

  selectCalendarDay(day: number): void {
    this.onDateChange(`${this.viewMonth}-${String(day).padStart(2, '0')}`);
  }

  get viewMonthLabel(): string {
    return this.seasonMonths.find(m => m.key === this.viewMonth)?.label ?? this.viewMonth;
  }

  get selectedDateDisplay(): string {
    const [y, m, d] = this.selectedDateStr.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  }

  get calendarCells(): (number | null)[] {
    const [y, m] = this.viewMonth.split('-').map(Number);
    const firstWeekday = new Date(y, m - 1, 1).getDay();
    const daysInMonth = new Date(y, m, 0).getDate();
    const cells: (number | null)[] = Array(firstWeekday).fill(null);
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push(d);
    }
    return cells;
  }

  private buildSeasonMonths(startYear: number): { key: string; label: string; days: number }[] {
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const result: { key: string; label: string; days: number }[] = [];
    for (let offset = 0; offset < 10; offset++) {
      const monthIndex = (8 + offset) % 12;
      const year = offset < 4 ? startYear : startYear + 1;
      const days = new Date(year, monthIndex + 1, 0).getDate();
      result.push({
        key: `${year}-${String(monthIndex + 1).padStart(2, '0')}`,
        label: `${monthNames[monthIndex]} ${year}`,
        days
      });
    }
    return result;
  }

  prevDay(): void {
    this.shiftDate(-1);
  }

  nextDay(): void {
    this.shiftDate(1);
  }

  goToToday(): void {
    this.onDateChange(this.getTodayStr());
  }

  get isPrevDisabled(): boolean {
    return !!this.minDateStr && this.selectedDateStr <= this.minDateStr;
  }

  get isNextDisabled(): boolean {
    return !!this.maxDateStr && this.selectedDateStr >= this.maxDateStr;
  }

  get isTodaySelected(): boolean {
    return this.selectedDateStr === this.getTodayStr();
  }

  private shiftDate(days: number): void {
    const [y, m, d] = this.selectedDateStr.split('-').map(Number);
    const date = new Date(y, m - 1, d + days);
    const nextStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    this.onDateChange(nextStr);
  }

  getOrderedCompetitors(event: any): any[] {
    const competitors = event?.competitions?.[0]?.competitors;
    if (!Array.isArray(competitors)) return [];
    return [...competitors].sort((a, b) =>
      a.homeAway === 'home' ? 1 : b.homeAway === 'home' ? -1 : 0
    );
  }

  private getTodayStr(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
