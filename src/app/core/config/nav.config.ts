export interface VerdantNavLink {
  label: 'Destinations' | 'Experience' | 'Hotels' | 'My Bookings';
  path: string;
  fragment?: string;
}

/** MagicPath navbar labels and routes (Angular paths). */
export const VERDANT_NAV_LINKS: VerdantNavLink[] = [
  { label: 'Destinations', path: '/', fragment: 'cities' },
  { label: 'Experience', path: '/', fragment: 'rooms' },
  { label: 'Hotels', path: '/hotels' },
  { label: 'My Bookings', path: '/booking' },
];

/** Default property for “Book Now” (first hotel in Step Projects API). */
export const DEFAULT_HOTEL_ID = 1;
