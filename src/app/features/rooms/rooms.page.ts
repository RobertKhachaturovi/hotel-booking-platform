import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';

/** Legacy `/rooms` URL → home Experience section (hotel rooms use `GET /api/Hotels/GetHotel/{id}`). */
@Component({
  selector: 'app-rooms-page',
  standalone: true,
  templateUrl: './rooms.page.html',
  styleUrl: './rooms.page.scss',
})
export class RoomsPage implements OnInit {
  private readonly router = inject(Router);

  ngOnInit(): void {
    void this.router.navigate(['/'], { fragment: 'rooms', replaceUrl: true });
  }
}
