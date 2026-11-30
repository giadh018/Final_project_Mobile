import type { Activity, Category } from '../data/activities';

type LocalizedText = { en?: string; fi?: string; sv?: string };

type ApiEvent = {
  id: string;
  name?: LocalizedText;
  description?: LocalizedText;
  short_description?: LocalizedText;
  start_time?: string;
  end_time?: string;
  location?: {
    name?: LocalizedText;
    street_address?: LocalizedText;
    address_locality?: LocalizedText;
    position?: { coordinates?: number[] };
  };
  keywords?: { name?: LocalizedText }[];
  offers?: { is_free?: boolean; price?: LocalizedText }[];
};

function getText(value?: LocalizedText) {
  return value?.en || value?.fi || value?.sv || '';
}

function getCategory(event: ApiEvent): Category {
  const keywords = (event.keywords ?? []).map((keyword) => getText(keyword.name)).join(' ');
  const text = `${getText(event.name)} ${keywords}`.toLowerCase();

  if (/sport|badminton|football|yoga|liikunta|urheilu/.test(text)) return 'Sports';
  if (/nature|outdoor|luonto|retki/.test(text)) return 'Nature';
  if (/food|cooking|baking|ruoka|leivonta/.test(text)) return 'Food';
  if (/craft|handicraft|käsityö|askartelu/.test(text)) return 'Crafts';
  if (/art|museum|music|theatre|taide|museo|musiikki|teatteri/.test(text)) return 'Art';
  if (/adventure|seikkailu/.test(text)) return 'Adventure';
  return 'Other';
}

function convertEvent(event: ApiEvent): Activity {
  const start = Date.parse(event.start_time ?? '');
  const end = Date.parse(event.end_time ?? '');
  const time = new Date(start).toLocaleString('en-GB', { timeZone: 'Europe/Helsinki', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  const description = getText(event.description || event.short_description)
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();

  const offers = event.offers ?? [];
  const allFree = offers.length > 0 && offers.every((offer) => offer.is_free === true);
  const statedPrice = offers.map((offer) => getText(offer.price)).find((price) => price.trim().length > 0);
  const coordinates = event.location?.position?.coordinates;
  const longitude = coordinates?.[0];
  const latitude = coordinates?.[1];
  const validCoordinates =
    typeof latitude === 'number' && typeof longitude === 'number' &&
    Number.isFinite(latitude) && Number.isFinite(longitude) &&
    Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180;

  let duration = 'See event details';

  if (Number.isFinite(end) && end > start) {
    const minutes = Math.round((end - start) / 60000);

    if (minutes < 60) {
      duration = `${minutes} min`;
    } else if (minutes <= 1440) {
      duration = `${Math.round((minutes / 60) * 10) / 10} hours`;
    } else {
      duration = 'Multiple days';
    }
  }

  return {
    id: event.id,
    title: getText(event.name),
    category: getCategory(event),
    time,
    location: getText(event.location?.name) || getText(event.location?.street_address) || 'Location not provided',
    duration,
    price: allFree ? 'Free' : statedPrice || 'See organiser',
    description: description || 'No description provided.',
    startsAt: event.start_time,
    endsAt: Number.isFinite(end) ? event.end_time : undefined,
    latitude: validCoordinates ? latitude : undefined,
    longitude: validCoordinates ? longitude : undefined,
  };
}

export async function getEvents(search: string, page: number, signal: AbortSignal) {
  const params = new URLSearchParams({
    start: 'now',
    include: 'location,keywords',
    sort: 'end_time,start_time',
    page_size: '20',
    page: String(page),
    division: 'helsinki',
    event_status: 'EventScheduled,EventRescheduled',
  });

  if (search.trim()) params.set('text', search.trim());

  const response = await fetch(`https://api.hel.fi/linkedevents/v1/event/?${params}`, { signal });
  if (!response.ok) throw new Error('Could not load Helsinki events.');

  const result: { data?: ApiEvent[]; meta?: { next?: string | null } } = await response.json();
  if (!Array.isArray(result.data)) throw new Error('The event service returned invalid data.');

  const events = result.data
    .filter((event) => event.id && getText(event.name) && Number.isFinite(Date.parse(event.start_time ?? '')))
    .map(convertEvent);

  // Demo activity for testing reminders.
  if (events.length > 0) {
    events[0] = {
      ...events[0],
      id: 'frendi-reminder-test',
      title: 'Reminder test activity',
      startsAt: new Date(Date.now() + 11 * 60 * 1000).toISOString(),
      endsAt: new Date(Date.now() + 71 * 60 * 1000).toISOString(),
      time: 'Test activity — starts in 11 minutes',
    };
  }

  return { events, hasMore: Boolean(result.meta?.next) };
}