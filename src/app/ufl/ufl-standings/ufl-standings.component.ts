import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StandingsService } from '../../standings.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-ufl-standings',
  imports: [CommonModule],
  templateUrl: './ufl-standings.component.html',
  styleUrl: './ufl-standings.component.scss'
})
export class UflStandingsComponent implements OnInit {
  standings$!: Observable<any>;

  constructor(private standingsService: StandingsService) {}

  ngOnInit(): void {
    this.standings$ = this.standingsService.getUflStandings();
  }

  getStandingsGroups(data: any): any[] {
    if (data?.children?.length) {
      return data.children;
    }
    if (data?.standings?.entries?.length) {
      return [data];
    }
    return [];
  }

  getStat(entry: any, statName: string): string {
    const stat = entry.stats?.find((s: any) => s.name === statName);
    return stat?.displayValue ?? '-';
  }

  getSortedEntries(division: any): any[] {
    const entries = division?.standings?.entries;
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
}
