import { Routes } from '@angular/router';
import { HomeComponent } from './home/home.component';
import { MlbComponent } from './mlb/mlb.component';
import { MlbScoresComponent } from './mlb/mlb-scores/mlb-scores.component';
import { MlbStandingsComponent } from './mlb/mlb-standings/mlb-standings.component';
import { UflComponent } from './ufl/ufl.component';
import { UflStandingsComponent } from './ufl/ufl-standings/ufl-standings.component';
import { MlsComponent } from './mls/mls.component';
import { MlsScoresComponent } from './mls/mls-scores/mls-scores.component';
import { MlsTableComponent } from './mls/mls-table/mls-table.component';
import { NflComponent } from './nfl/nfl.component';
import { NflScoresComponent } from './nfl/nfl-scores/nfl-scores.component';
import { NflStandingsComponent } from './nfl/nfl-standings/nfl-standings.component';
import { NhlComponent } from './nhl/nhl.component';
import { NhlScoresComponent } from './nhl/nhl-scores/nhl-scores.component';
import { NhlStandingsComponent } from './nhl/nhl-standings/nhl-standings.component';

export const routes: Routes = [
    { path: '', component: HomeComponent },
    {
        path: 'mlb',
        component: MlbComponent,
        children: [
            { path: '', component: MlbScoresComponent },
            { path: 'standings', component: MlbStandingsComponent }
          ]
    },
    { path: 'ufl', component: UflComponent },
    { path: 'ufl/standings', component: UflStandingsComponent },
    {
        path: 'mls',
        component: MlsComponent,
        children: [
            { path: '', component: MlsScoresComponent },
            { path: 'table', component: MlsTableComponent }
          ]
    },
    {
        path: 'nfl',
        component: NflComponent,
        children: [
            { path: '', component: NflScoresComponent },
            { path: 'standings', component: NflStandingsComponent }
          ]
    },
    {
        path: 'nhl',
        component: NhlComponent,
        children: [
            { path: '', component: NhlScoresComponent },
            { path: 'standings', component: NhlStandingsComponent }
          ]
    },
];
