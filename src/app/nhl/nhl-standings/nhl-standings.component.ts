import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StandingsService } from '../../standings.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-nhl-standings',
  imports: [CommonModule],
  templateUrl: './nhl-standings.component.html',
  styleUrl: './nhl-standings.component.scss'
})
export class NhlStandingsComponent implements OnInit {
  standings$!: Observable<any>;
  wildcardStandings$!: Observable<any>;

  constructor(private standingsService: StandingsService) {}

  ngOnInit(): void {
    this.standings$ = this.standingsService.getNhlStandings();
    this.wildcardStandings$ = this.standingsService.getNhlWildcard();
  }

  getStat(entry: any, statName: string): string {
    const stat = entry.stats?.find((s: any) => s.name === statName);
    return stat?.displayValue ?? '-';
  }

  getSortedEntries(division: any): any[] {
    const entries = division?.standings?.entries;
    if (!Array.isArray(entries)) return [];
    return [...entries].sort((a, b) => {
      const ptsA = a.stats?.find((s: any) => s.name === 'points')?.value ?? 0;
      const ptsB = b.stats?.find((s: any) => s.name === 'points')?.value ?? 0;
      if (ptsB !== ptsA) return ptsB - ptsA;
      const winsA = a.stats?.find((s: any) => s.name === 'wins')?.value ?? 0;
      const winsB = b.stats?.find((s: any) => s.name === 'wins')?.value ?? 0;
      return winsB - winsA;
    });
  }
}
