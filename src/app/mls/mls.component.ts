import { Component } from '@angular/core';

import { RouterOutlet, RouterLink } from '@angular/router';
import { MlsScoresComponent } from './mls-scores/mls-scores.component';

@Component({
    selector: 'app-mls',
    imports: [RouterOutlet, RouterLink, MlsScoresComponent],
    templateUrl: './mls.component.html',
    styleUrls: ['./mls.component.scss']
})
export class MlsComponent {

}
