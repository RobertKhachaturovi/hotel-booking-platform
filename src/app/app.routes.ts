import { Routes } from '@angular/router';
import { AppShellComponent } from './layout/shell/app-shell.component';

export const routes: Routes = [
  {
    path: '',
    component: AppShellComponent,
    children: [
      {
        path: '',
        loadComponent: () => import('./features/home/home.page').then((m) => m.HomePage),
        title: 'VERDANT — Home',
      },
      {
        path: 'hotels',
        loadComponent: () =>
          import('./features/hotels/hotel-list/hotel-list.page').then((m) => m.HotelListPage),
        title: 'VERDANT — Hotels',
      },
      {
        path: 'hotels/:id',
        loadComponent: () =>
          import('./features/hotels/hotel-detail/hotel-detail.page').then(
            (m) => m.HotelDetailPage,
          ),
        title: 'VERDANT — Hotel Details',
      },
      {
        path: 'rooms',
        loadComponent: () => import('./features/rooms/rooms.page').then((m) => m.RoomsPage),
        title: 'VERDANT — Rooms',
      },
      {
        path: 'booking',
        loadComponent: () =>
          import('./features/booking/booking.page').then((m) => m.BookingPage),
        title: 'VERDANT — My Bookings',
      },
      {
        path: 'not-found',
        loadComponent: () =>
          import('./features/not-found/not-found.page').then((m) => m.NotFoundPage),
        title: 'VERDANT — Not Found',
      },
      {
        path: '**',
        redirectTo: 'not-found',
      },
    ],
  },
];
