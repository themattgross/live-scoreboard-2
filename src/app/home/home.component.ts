import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EMPTY, forkJoin, Observable, of, timer } from 'rxjs';
import { catchError, expand, map, switchMap } from 'rxjs/operators';
import { FavoritesService, FavoriteTeams, LeagueKey } from '../favorites.service';
import { ScoresService } from '../scores.service';
import { StandingsService } from '../standings.service';

interface LeagueConfig {
  key: LeagueKey;
  label: string;
  sport: string;
  league: string;
}

interface LeagueScoreboard {
  key: LeagueKey;
  label: string;
  events: any[];
}

const LEAGUES: LeagueConfig[] = [
  { key: 'mlb', label: 'MLB', sport: 'baseball', league: 'mlb' },
  { key: 'mls', label: 'MLS', sport: 'soccer', league: 'usa.1' },
  { key: 'nfl', label: 'NFL', sport: 'football', league: 'nfl' },
  { key: 'nhl', label: 'NHL', sport: 'hockey', league: 'nhl' },
  { key: 'ufl', label: 'UFL', sport: 'football', league: 'ufl' }
];

@Component({
  selector: 'app-home',
  imports: [CommonModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent implements OnInit {
  leagues = LEAGUES;
  teamsByLeague = signal<Record<LeagueKey, any[]>>({
    mlb: [],
    mls: [],
    nfl: [],
    nhl: [],
    ufl: []
  });
  draftFavorites: FavoriteTeams = { mlb: [], mls: [], nfl: [], nhl: [], ufl: [] };
  activeModalLeague: LeagueKey = 'mlb';
  scoreboards$!: Observable<LeagueScoreboard[]>;
  hasAnyFavorites$!: Observable<boolean>;

  constructor(
    private favoritesService: FavoritesService,
    private scoresService: ScoresService,
    private standingsService: StandingsService
  ) { }

  ngOnInit(): void {
    this.hasAnyFavorites$ = this.favoritesService.favorites$.pipe(
      map(favs => Object.values(favs).some(ids => ids.length > 0))
    );

    this.scoreboards$ = this.favoritesService.favorites$.pipe(
      switchMap(favorites =>
        this.fetchFavoriteScoreboards(favorites).pipe(
          expand(boards => {
            const hasLiveGame = boards.some(b =>
              b.events.some(e => e.status?.type?.state === 'in')
            );
            return hasLiveGame
              ? timer(60 * 1000).pipe(switchMap(() => this.fetchFavoriteScoreboards(favorites)))
              : EMPTY;
          })
        )
      )
    );

    this.loadAllTeams();
  }

  openSettings(): void {
    const current = this.favoritesService.getFavorites();
    this.draftFavorites = {
      mlb: [...current.mlb],
      mls: [...current.mls],
      nfl: [...current.nfl],
      nhl: [...current.nhl],
      ufl: [...current.ufl]
    };
    if (this.teamsByLeague().mlb.length === 0) {
      this.loadAllTeams();
    }
  }

  isTeamSelected(league: LeagueKey, teamId: string): boolean {
    return this.draftFavorites[league].includes(String(teamId));
  }

  toggleTeam(league: LeagueKey, teamId: string): void {
    const id = String(teamId);
    const list = this.draftFavorites[league];
    const index = list.indexOf(id);
    if (index >= 0) {
      list.splice(index, 1);
    } else {
      list.push(id);
    }
  }

  saveSettings(): void {
    this.favoritesService.saveFavorites(this.draftFavorites);
  }

  getOrderedCompetitors(event: any): any[] {
    const competitors = event?.competitions?.[0]?.competitors;
    if (!Array.isArray(competitors)) return [];
    return [...competitors].sort((a, b) =>
      a.homeAway === 'home' ? 1 : b.homeAway === 'home' ? -1 : 0
    );
  }

  private fetchFavoriteScoreboards(favorites: FavoriteTeams): Observable<LeagueScoreboard[]> {
    const requests = LEAGUES.map(cfg => {
      const favIds = favorites[cfg.key];
      if (!favIds.length) {
        return of({ key: cfg.key, label: cfg.label, events: [] });
      }
      return this.fetchLeagueScoreboard(cfg.key).pipe(
        map(data => ({
          key: cfg.key,
          label: cfg.label,
          events: (data?.events ?? []).filter((event: any) =>
            event.competitions?.[0]?.competitors?.some((c: any) =>
              favIds.includes(String(c.team?.id))
            )
          )
        })),
        catchError(() => of({ key: cfg.key, label: cfg.label, events: [] }))
      );
    });
    return forkJoin(requests);
  }

  private fetchLeagueScoreboard(key: LeagueKey): Observable<any> {
    switch (key) {
      case 'mlb':
        return this.scoresService.getMlb();
      case 'mls':
        return this.scoresService.getMls();
      case 'nfl':
        return this.scoresService.getNfl();
      case 'nhl':
        return this.scoresService.getNhl();
      case 'ufl':
        return this.scoresService.getUfl();
    }
  }

  private loadAllTeams(): void {
    this.standingsService.getMlbDivision().pipe(catchError(() => of(null))).subscribe(data => {
      this.setTeamsFromStandings('mlb', data);
    });
    this.standingsService.getMlsTable().pipe(catchError(() => of(null))).subscribe(data => {
      this.setTeamsFromStandings('mls', data);
    });
    this.standingsService.getNflStandings().pipe(catchError(() => of(null))).subscribe(data => {
      this.setTeamsFromStandings('nfl', data);
    });
    this.standingsService.getNhlStandings().pipe(catchError(() => of(null))).subscribe(data => {
      this.setTeamsFromStandings('nhl', data);
    });
    this.standingsService.getUflStandings().pipe(catchError(() => of(null))).subscribe(data => {
      this.setTeamsFromStandings('ufl', data);
    });
  }

  private setTeamsFromStandings(key: LeagueKey, data: any): void {
    const teamMap = new Map<string, any>();
    const collect = (node: any) => {
      for (const entry of node?.standings?.entries ?? []) {
        if (entry.team?.id && !teamMap.has(String(entry.team.id))) {
          teamMap.set(String(entry.team.id), entry.team);
        }
      }
      for (const child of node?.children ?? []) {
        collect(child);
      }
    };
    collect(data);
    const sorted = Array.from(teamMap.values()).sort((a, b) =>
      (a.displayName ?? '').localeCompare(b.displayName ?? '')
    );
    this.teamsByLeague.update(current => ({ ...current, [key]: sorted }));
  }
}
