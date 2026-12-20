import { Component, signal } from '@angular/core';

import { Classificacao } from './components/classificacao/classificacao';

@Component({
  imports: [Classificacao],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('brasileirao-app');
}
