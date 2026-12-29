import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject } from 'rxjs';

export type LeagueKey = 'mlb' | 'mls' | 'nfl' | 'nhl' | 'ufl';

export type FavoriteTeams = Record<LeagueKey, string[]>;

const STORAGE_KEY = 'live_scoreboard_favorite_teams';

const DEFAULT_FAVORITES: FavoriteTeams = {
  mlb: [],
  mls: [],
  nfl: [],
  nhl: [],
  ufl: []
};

@Injectable({
  providedIn: 'root'
})
export class FavoritesService {
  private isBrowser: boolean;
  private favoritesSubject: BehaviorSubject<FavoriteTeams>;
  favorites$;

  constructor(@Inject(PLATFORM_ID) platformId: object) {
    this.isBrowser = isPlatformBrowser(platformId);
    this.favoritesSubject = new BehaviorSubject<FavoriteTeams>(this.loadFavorites());
    this.favorites$ = this.favoritesSubject.asObservable();
  }

  getFavorites(): FavoriteTeams {
    return this.favoritesSubject.value;
  }

  sortEventsByFavorites(events: any[] | undefined, league: LeagueKey): any[] {
    if (!Array.isArray(events)) return [];
    const favIds = this.favoritesSubject.value[league] ?? [];
    if (!favIds.length) return events;
    const isFav = (event: any) =>
      event?.competitions?.[0]?.competitors?.some((c: any) =>
        favIds.includes(String(c.team?.id))
      ) ?? false;
    return [...events].sort((a, b) => Number(isFav(b)) - Number(isFav(a)));
  }

  saveFavorites(favorites: FavoriteTeams): void {
    const normalized: FavoriteTeams = {
      mlb: [...(favorites.mlb || [])],
      mls: [...(favorites.mls || [])],
      nfl: [...(favorites.nfl || [])],
      nhl: [...(favorites.nhl || [])],
      ufl: [...(favorites.ufl || [])]
    };
    if (this.isBrowser) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    }
    this.favoritesSubject.next(normalized);
  }

  private loadFavorites(): FavoriteTeams {
    if (!this.isBrowser) {
      return { ...DEFAULT_FAVORITES };
    }
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULT_FAVORITES };
      const parsed = JSON.parse(raw);
      return {
        mlb: Array.isArray(parsed.mlb) ? parsed.mlb : [],
        mls: Array.isArray(parsed.mls) ? parsed.mls : [],
        nfl: Array.isArray(parsed.nfl) ? parsed.nfl : [],
        nhl: Array.isArray(parsed.nhl) ? parsed.nhl : [],
        ufl: Array.isArray(parsed.ufl) ? parsed.ufl : []
      };
    } catch {
      return { ...DEFAULT_FAVORITES };
    }
  }
}
