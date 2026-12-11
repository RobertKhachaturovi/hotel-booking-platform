import { HotelDto } from '../../core/models/api/hotel.model';

export interface HomeStoryBeat {
  title: string;
  body: string;
  gold?: string;
  align: 'start' | 'end';
}

export const HOME_STORY_BEATS: HomeStoryBeat[] = [
  {
    title: 'გრანდიოზული ტაძარი',
    body: '40 სართულიანი ზურმუხტისფერი შუშის კოშკი, სადაც ყოველი ფანჯარა ხედია ქალაქზე.',
    gold: '★★★★★ 5-ვარსკვლავიანი',
    align: 'start',
  },
  {
    title: 'პენტჰაუსები და სუიტები',
    body: 'ფართო ოთახები, პირადი ტერასები და სახურავის აუზი ღამის განათებით.',
    gold: '$180 / ღამე-დან',
    align: 'end',
  },
  {
    title: 'ბაღები და ლობი',
    body: 'მწვანე ტერასები, ოქროსფერი შესასვლელი და ყოველი დეტალი სიმშვიდისთვის.',
    align: 'start',
  },
];

export type HomeJourneyBlock =
  | { kind: 'hero' }
  | { kind: 'story'; beat: HomeStoryBeat }
  | { kind: 'hotel'; hotel: HotelDto; index: number }
  | { kind: 'hotels-strip'; hotels: HotelDto[] }
  | { kind: 'hotels-loading' }
  | { kind: 'hotels-error' }
  | { kind: 'book' }
  | { kind: 'footer' };

export function buildHomeJourney(
  hotels: HotelDto[],
  loading: boolean,
  error: boolean,
  compact: boolean,
): HomeJourneyBlock[] {
  const blocks: HomeJourneyBlock[] = [{ kind: 'hero' }];

  if (loading) {
    for (const beat of HOME_STORY_BEATS) {
      blocks.push({ kind: 'story', beat });
    }
    blocks.push({ kind: 'hotels-loading' });
    return [...blocks, { kind: 'book' }, { kind: 'footer' }];
  }

  if (compact) {
    for (const beat of HOME_STORY_BEATS) {
      blocks.push({ kind: 'story', beat });
    }
    if (error) {
      blocks.push({ kind: 'hotels-error' });
    } else if (hotels.length > 0) {
      blocks.push({ kind: 'hotels-strip', hotels });
    }
    return [...blocks, { kind: 'book' }, { kind: 'footer' }];
  }

  let hotelIndex = 0;
  for (const beat of HOME_STORY_BEATS) {
    blocks.push({ kind: 'story', beat });
    if (error && hotelIndex === 0) {
      blocks.push({ kind: 'hotels-error' });
    } else if (hotelIndex < hotels.length) {
      blocks.push({ kind: 'hotel', hotel: hotels[hotelIndex], index: hotelIndex });
      hotelIndex++;
    }
  }

  while (hotelIndex < hotels.length) {
    blocks.push({ kind: 'hotel', hotel: hotels[hotelIndex], index: hotelIndex });
    hotelIndex++;
  }

  blocks.push({ kind: 'book' }, { kind: 'footer' });
  return blocks;
}

export function hotelStageAlign(index: number): 'start' | 'end' {
  return index % 2 === 0 ? 'end' : 'start';
}

export function journeyTrackKey(block: HomeJourneyBlock, i: number): string {
  switch (block.kind) {
    case 'hero':
      return 'hero';
    case 'story':
      return `story-${block.beat.title}`;
    case 'hotel':
      return `hotel-${block.hotel.id}`;
    case 'hotels-strip':
      return 'hotels-strip';
    case 'hotels-loading':
      return 'hotels-loading';
    case 'hotels-error':
      return 'hotels-error';
    case 'book':
      return 'book';
    case 'footer':
      return 'footer';
    default:
      return `block-${i}`;
  }
}
