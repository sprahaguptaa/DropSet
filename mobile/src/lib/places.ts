// Places a traveler can search from: the metros DropSet covers, their airports, and a few areas
// visitors stay in. City-center and airport reference coordinates (OpenStreetMap).
// Swap for Google Places Autocomplete once we have an API key (store only place_id long term);
// ROADMAP Phase 1 moves this list into a `places` table so adding a city needs no app update.

export type Place = { id: string; label: string; detail: string; lat: number; lng: number; kind: 'city' | 'airport' | 'campus' };

export const PLACES: Place[] = [
  // Phoenix area
  { id: 'phoenix', label: 'Phoenix', detail: 'City in Arizona', lat: 33.4484, lng: -112.0741, kind: 'city' },
  { id: 'tempe', label: 'Tempe', detail: 'City in Arizona', lat: 33.4255, lng: -111.94, kind: 'city' },
  { id: 'scottsdale', label: 'Scottsdale', detail: 'City in Arizona', lat: 33.4942, lng: -111.926, kind: 'city' },
  { id: 'phx', label: 'Phoenix Sky Harbor (PHX)', detail: 'Airport', lat: 33.4328, lng: -112.0068, kind: 'airport' },
  { id: 'asu', label: 'Arizona State University', detail: 'Tempe campus', lat: 33.4213, lng: -111.9332, kind: 'campus' },
  { id: 'mesa', label: 'Mesa', detail: 'City in Arizona', lat: 33.4151, lng: -111.8315, kind: 'city' },
  { id: 'chandler', label: 'Chandler', detail: 'City in Arizona', lat: 33.3062, lng: -111.8412, kind: 'city' },
  { id: 'gilbert', label: 'Gilbert', detail: 'Town in Arizona', lat: 33.3528, lng: -111.789, kind: 'city' },
  { id: 'glendale', label: 'Glendale', detail: 'City in Arizona', lat: 33.5387, lng: -112.186, kind: 'city' },
  { id: 'peoria', label: 'Peoria', detail: 'City in Arizona', lat: 33.5806, lng: -112.2373, kind: 'city' },

  // Los Angeles
  { id: 'los-angeles', label: 'Los Angeles', detail: 'City in California', lat: 34.0522, lng: -118.2437, kind: 'city' },
  { id: 'santa-monica', label: 'Santa Monica', detail: 'City in California', lat: 34.0195, lng: -118.4912, kind: 'city' },
  { id: 'hollywood', label: 'Hollywood', detail: 'Los Angeles, California', lat: 34.0928, lng: -118.3287, kind: 'city' },
  { id: 'pasadena', label: 'Pasadena', detail: 'City in California', lat: 34.1478, lng: -118.1445, kind: 'city' },
  { id: 'lax', label: 'Los Angeles Intl (LAX)', detail: 'Airport', lat: 33.9416, lng: -118.4085, kind: 'airport' },

  // San Francisco
  { id: 'san-francisco', label: 'San Francisco', detail: 'City in California', lat: 37.7749, lng: -122.4194, kind: 'city' },
  { id: 'oakland', label: 'Oakland', detail: 'City in California', lat: 37.8044, lng: -122.2712, kind: 'city' },
  { id: 'sfo', label: 'San Francisco Intl (SFO)', detail: 'Airport', lat: 37.6213, lng: -122.379, kind: 'airport' },

  // New York
  { id: 'new-york', label: 'New York City', detail: 'Midtown Manhattan, New York', lat: 40.7549, lng: -73.984, kind: 'city' },
  { id: 'brooklyn', label: 'Brooklyn', detail: 'New York City', lat: 40.6782, lng: -73.9442, kind: 'city' },
  { id: 'queens', label: 'Queens', detail: 'New York City', lat: 40.7282, lng: -73.7949, kind: 'city' },
  { id: 'jfk', label: 'New York JFK', detail: 'Airport', lat: 40.6413, lng: -73.7781, kind: 'airport' },
  { id: 'lga', label: 'LaGuardia (LGA)', detail: 'Airport, New York', lat: 40.7769, lng: -73.874, kind: 'airport' },

  // Austin
  { id: 'austin', label: 'Austin', detail: 'City in Texas', lat: 30.2672, lng: -97.7431, kind: 'city' },
  { id: 'aus', label: 'Austin-Bergstrom (AUS)', detail: 'Airport', lat: 30.1975, lng: -97.6664, kind: 'airport' },

  // Houston
  { id: 'houston', label: 'Houston', detail: 'City in Texas', lat: 29.7604, lng: -95.3698, kind: 'city' },
  { id: 'iah', label: 'Houston Bush (IAH)', detail: 'Airport', lat: 29.9902, lng: -95.3368, kind: 'airport' },
  { id: 'hou', label: 'Houston Hobby (HOU)', detail: 'Airport', lat: 29.6454, lng: -95.2789, kind: 'airport' },

  // Miami
  { id: 'miami', label: 'Miami', detail: 'City in Florida', lat: 25.7617, lng: -80.1918, kind: 'city' },
  { id: 'miami-beach', label: 'Miami Beach', detail: 'City in Florida', lat: 25.7907, lng: -80.13, kind: 'city' },
  { id: 'mia', label: 'Miami Intl (MIA)', detail: 'Airport', lat: 25.7959, lng: -80.287, kind: 'airport' },
];

export const DEFAULT_PLACE = PLACES[0];

// The metros DropSet covers, in the order shown before someone types (Search) and as quick picks (Explore).
export const POPULAR = ['phoenix', 'los-angeles', 'new-york', 'miami', 'san-francisco', 'austin', 'houston'].map(
  (id) => PLACES.find((p) => p.id === id)!,
);

// Matches the label, the detail ("Airport", "Texas") or an airport code ("lax").
export function findPlaces(query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return PLACES;
  return PLACES.filter((p) => p.label.toLowerCase().includes(q) || p.detail.toLowerCase().includes(q) || p.id === q);
}
