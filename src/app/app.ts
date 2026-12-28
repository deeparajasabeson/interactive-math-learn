import { Component } from '@angular/core';
import { Galton } from './labs/galton';
import { Pythagoras } from './labs/pythagoras';
import { UnitCircle } from './labs/unit-circle';

@Component({
  selector: 'app-root',
  imports: [Pythagoras, UnitCircle, Galton],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly labs = [
    { id: 'pythagoras', icon: '△', topic: 'Geometry', title: 'Pythagoras, proved by sliding' },
    { id: 'unit-circle', icon: '∿', topic: 'Trigonometry', title: 'From circles to waves' },
    { id: 'galton', icon: '⣶', topic: 'Probability', title: 'The Galton board' },
  ];
}
