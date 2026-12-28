import { Component, OnInit, OnDestroy } from '@angular/core';
import { StandingsService } from '../../standings.service';
import { CommonModule } from '@angular/common';
import { Observable, Subscription } from 'rxjs';

//interface here

@Component({
    selector: 'app-mlb-standings',
    imports: [CommonModule],
    templateUrl: './mlb-standings.component.html',
    styleUrl: './mlb-standings.component.scss'
})
export class MlbStandingsComponent implements OnInit, OnDestroy {

  /* standings: Standing[] | null = null; */
  standings$!: Observable<any>;
  wildcardStandings$!: Observable<any>;
  error: any = null;
  private standingsSubscription!: Subscription;

  constructor(private standingsService: StandingsService) {}

  ngOnInit(): void {
    this.getStandings();
  }

  getStandings() {
    this.standings$ = this.standingsService.getMlbDivision();
    console.log("MLB division standings initialized.");

    this.wildcardStandings$ = this.standingsService.getMlbWildcard();
    /* this.standingsSubscription = this.wildcardStandings$.subscribe(data => {
      console.log("MLB wild card standings refreshed.");
      console.log(data);
    }); */
    console.log("MLB wild card standings initialized.");
  }

  getStat(entry: any, statName: string): string {
    const stat = entry.stats?.find((s: any) => s.name === statName);
    return stat?.displayValue ?? '-';
  }

  getSortedEntries(container: any): any[] {
    const entries = container?.standings?.entries;
    if (!Array.isArray(entries)) return [];
    return [...entries].sort((a, b) => {
      const pctA = a.stats?.find((s: any) => s.name === 'winPercent')?.value ?? 0;
      const pctB = b.stats?.find((s: any) => s.name === 'winPercent')?.value ?? 0;
      if (pctB !== pctA) return pctB - pctA;
      const winsA = a.stats?.find((s: any) => s.name === 'wins')?.value ?? 0;
      const winsB = b.stats?.find((s: any) => s.name === 'wins')?.value ?? 0;
      return winsB - winsA;
    });
  }

  ngOnDestroy(): void {
    console.log("MLB Standings destroyed.");
  }

}
