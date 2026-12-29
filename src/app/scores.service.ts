import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ScoresService {

  private scoreboardApiUrl = 'https://site.api.espn.com/apis/site/v2/sports';

  constructor(private http: HttpClient) { }

  getMlb(dateStr?: string): Observable<any> {
    const sport = "baseball";
    const league = "mlb";

    return this.getData(sport, league, dateStr); // Call getData with sport and league values
  }

  getUfl(): Observable<any> {
    const sport = "football";
    const league = "ufl";

    return this.getData(sport, league); // Call getData with sport and league values
  }

  getMls(dateStr?: string): Observable<any> {
    const sport = "soccer";
    const league = "usa.1";

    return this.getData(sport, league, dateStr); // Call getData with sport and league values
  }

  getNfl(week?: number | null): Observable<any> {
    let apiUrl = `${this.scoreboardApiUrl}/football/nfl/scoreboard`;
    if (week) {
      apiUrl += `?week=${week}`;
    }

    return this.http.get<any>(apiUrl);
  }

  getNhl(dateStr?: string): Observable<any> {
    const sport = "hockey";
    const league = "nhl";

    return this.getData(sport, league, dateStr);
  }

  getTeams(sport: string, league: string): Observable<any> {
    return this.http.get<any>(`${this.scoreboardApiUrl}/${sport}/${league}/teams?limit=100`);
  }

  private getData(sport: string, league: string, dateStr?: string): Observable<any> { // Replace 'any' with a specific interface if known
    let apiUrl = `${this.scoreboardApiUrl}/${sport}/${league}/scoreboard`;
    if (dateStr) {
      apiUrl += `?dates=${dateStr}`;
    }

    return this.http.get<any>(apiUrl);
  }
}