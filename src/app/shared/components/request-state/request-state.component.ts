import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-request-state',
  standalone: true,
  templateUrl: './request-state.component.html',
  styleUrl: './request-state.component.scss',
})
export class RequestStateComponent {
  readonly loading = input(false);
  readonly error = input<string | null>(null);
  readonly empty = input(false);
  readonly loadingMessage = input('Loading…');
  readonly emptyMessage = input('No results found.');
  readonly showRetry = input(false);
  readonly retry = output<void>();
}
