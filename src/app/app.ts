import { Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeartbeatService } from './services/heartbeat.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('fiscal');
  readonly apiHealth = inject(HeartbeatService).status;
}
