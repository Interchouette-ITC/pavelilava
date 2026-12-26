import { Component, inject } from '@angular/core';
import { SeoService } from './core/seo.service';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'pi-root',
  standalone: true,
  imports: [RouterOutlet],
  template: '<router-outlet />',
})
export class AppComponent {
  constructor() {
    inject(SeoService).start();
  }
}
